import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { defaultContent } from '../data/defaultContent';
import { FONT_PAIRS } from '../data/palettes';
import { hexToRgbTriple } from '../utils/color';
import {
  currentSite,
  isConnected,
  loadBackendConfig,
  persistBackendConfig,
  type BackendConfig } from
'../utils/backend';
import {
  isNoSite,
  isSuspended,
  fetchRemoteContent,
  pushRemoteContent,
  submitContact,
  submitSubscriber,
  type ContactEnquiry } from
'../utils/api';
import { createCustomSection, isCustomSectionId } from '../data/sections';
import { ContentContext, type ContentContextValue, type SyncStatus } from './content-context';
import type {
  BuiltInSectionId,
  CustomSection,
  SectionId,
  Sections,
  SiteContent,
  Theme } from
'../types/content';

/**
 * The offline cache is per site: on localhost every client shares one origin, and a
 * cached copy of another client's site must never flash up first.
 */
function storageKey(): string {
  const site = currentSite() || (typeof window === 'undefined' ? '' : window.location.hostname);
  return `giriraj.site.content.v1:${site}`;
}

/**
 * Merge each saved section over its default *individually*. Replacing the whole
 * `sections` object would mean any field added to a built-in section after the
 * content was last saved comes back `undefined` — which is how a shipped section
 * silently loses a feature. Custom sections have no default and pass through.
 */
function mergeSections(saved: Partial<Sections> | undefined): Sections {
  const merged = { ...defaultContent.sections } as Sections;
  for (const [id, section] of Object.entries(saved ?? {})) {
    if (!section || typeof section !== 'object') continue;
    const base = defaultContent.sections[id];
    merged[id] = base ? { ...base, ...section } : section;
  }
  return merged;
}

function normalize(parsed: Partial<SiteContent> | null | undefined): SiteContent {
  if (!parsed || typeof parsed !== 'object') return defaultContent;

  // Every section that exists after the merge — built-ins plus any the admin added.
  const known = new Set([
  ...Object.keys(defaultContent.sections),
  ...Object.keys(parsed.sections ?? {})]
  );
  const order = (parsed.order ?? []).filter((id) => known.has(String(id)));
  // Sections that exist but are missing from the order (a new built-in after an
  // upgrade, or a custom section saved without one) are appended rather than lost —
  // built-ins in their default sequence, then anything the admin created.
  const missing = [
  ...defaultContent.order.filter((id) => !order.includes(id)),
  ...[...known].filter((id) => !order.includes(id) && !defaultContent.order.includes(id))];


  return {
    ...defaultContent,
    ...parsed,
    order: [...order, ...missing],
    theme: {
      ...defaultContent.theme,
      ...parsed.theme,
      colors: { ...defaultContent.theme.colors, ...parsed.theme?.colors }
    },
    seo: { ...defaultContent.seo, ...parsed.seo },
    brand: { ...defaultContent.brand, ...parsed.brand },
    // Merged, not replaced: content saved before a field existed (e.g. footer.social)
    // must still come back with that field rather than undefined.
    footer: { ...defaultContent.footer, ...parsed.footer },
    sections: mergeSections(parsed.sections)
  };
}

/** The cached copy of this site, or null when this browser has never loaded it. */
function loadLocalContent(): SiteContent | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(storageKey());
    return raw ? normalize(JSON.parse(raw) as SiteContent) : null;
  } catch {
    return null;
  }
}

export function ContentProvider({ children }: {children: React.ReactNode;}) {
  const [cached] = useState(loadLocalContent);
  const [content, setContent] = useState<SiteContent>(cached ?? defaultContent);
  const [isDirty, setIsDirty] = useState(false);
  const [backend, setBackend] = useState<BackendConfig>(loadBackendConfig);
  /** False until this site's real content is on screen — the template must never pose as a client's site. */
  const [loaded, setLoaded] = useState(() => Boolean(cached) || !isConnected(loadBackendConfig()));
  /** The plan expired or the site was switched off by the platform. */
  const [suspended, setSuspended] = useState(false);
  /** No client site lives at this address: show the platform homepage instead. */
  const [noSite, setNoSite] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('offline');
  const [syncError, setSyncError] = useState('');
  const [lastSyncedAt, setLastSyncedAt] = useState('');
  const skipPublish = useRef(true);
  /** The saved version this editor is building on; sent with every save. */
  const version = useRef<number | undefined>(undefined);
  const publishTimer = useRef<number | null>(null);

  /* ---------- local cache (offline draft) ---------- */
  // Only a site that really loaded is cached; a cached default (Giriraj) would flash up
  // on addresses with no site, before the server says so.
  useEffect(() => {
    try {
      if (noSite || suspended) window.localStorage.removeItem(storageKey());
      else if (loaded) window.localStorage.setItem(storageKey(), JSON.stringify(content));
    } catch {

      /* storage unavailable — in-memory edits still work */}
  }, [content, loaded, noSite, suspended]);

  /* ---------- theme tokens ---------- */
  useEffect(() => {
    const root = document.documentElement;
    const { colors, fontId } = content.theme;
    root.style.setProperty('--c-cream', hexToRgbTriple(colors.cream));
    root.style.setProperty('--c-sand', hexToRgbTriple(colors.sand));
    root.style.setProperty('--c-ink', hexToRgbTriple(colors.ink));
    root.style.setProperty('--c-accent', hexToRgbTriple(colors.accent));
    root.style.setProperty('--c-accent-deep', hexToRgbTriple(colors.accentDeep));
    root.style.setProperty('--c-gold', hexToRgbTriple(colors.gold));
    const pair = FONT_PAIRS.find((f) => f.id === fontId) ?? FONT_PAIRS[0];
    root.style.setProperty('--font-display', pair.display);
    root.style.setProperty('--font-body', pair.body);
  }, [content.theme]);

  /* ---------- backend ---------- */
  const pull = useCallback(async () => {
    if (!isConnected(backend)) return;
    setSyncStatus('loading');
    setSyncError('');
    try {
      const remote = await fetchRemoteContent(backend);
      version.current = remote.version;
      skipPublish.current = true;
      setContent(normalize(remote.content));
      setIsDirty(false);
      setLastSyncedAt(new Date().toISOString());
      setSyncStatus('synced');
      setSuspended(false);
      setNoSite(false);
    } catch (error) {
      if (isSuspended(error)) setSuspended(true);
      if (isNoSite(error)) setNoSite(true);
      setSyncError(error instanceof Error ? error.message : 'Could not load content.');
      setSyncStatus('error');
    } finally {
      setLoaded(true);
    }
  }, [backend]);

  const publish = useCallback(async () => {
    if (!isConnected(backend)) return;
    setSyncStatus('saving');
    setSyncError('');
    try {
      version.current = (await pushRemoteContent(backend, content, version.current)) ?? version.current;
      setIsDirty(false);
      setLastSyncedAt(new Date().toISOString());
      setSyncStatus('synced');
    } catch (error) {
      setSyncError(error instanceof Error ? error.message : 'Could not save content.');
      setSyncStatus('error');
    }
  }, [backend, content]);

  const publishRef = useRef(publish);
  publishRef.current = publish;

  /* load from the server whenever the connection settings change */
  useEffect(() => {
    if (!isConnected(backend)) {
      setSyncStatus('offline');
      setSyncError('');
      return;
    }
    void pull();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backend.enabled, backend.baseUrl, backend.apiKey]);

  /* debounced auto-publish of edits */
  useEffect(() => {
    if (skipPublish.current) {
      skipPublish.current = false;
      return;
    }
    // Only an authenticated admin session can publish; visitors never do.
    if (!isConnected(backend) || !backend.autoPublish || !backend.apiKey) return;
    if (publishTimer.current) window.clearTimeout(publishTimer.current);
    publishTimer.current = window.setTimeout(() => {
      void publishRef.current();
    }, 1200);
    return () => {
      if (publishTimer.current) window.clearTimeout(publishTimer.current);
    };
  }, [content, backend]);

  const updateBackend = useCallback((patch: Partial<BackendConfig>) => {
    setBackend((prev) => {
      const next = { ...prev, ...patch };
      persistBackendConfig(next);
      return next;
    });
  }, []);

  const subscribeEmail = useCallback(
    async (email: string) => {
      // Never report success we cannot deliver: without a server there is nowhere
      // to store the address, so the form must say so instead of pretending.
      if (!isConnected(backend)) {
        throw new Error('Newsletter signup is unavailable right now. Please try again later.');
      }
      await submitSubscriber(backend, email);
    },
    [backend]
  );

  const sendEnquiry = useCallback(
    async (enquiry: ContactEnquiry) => {
      // Same rule as the newsletter: never show a success the message did not get.
      if (!isConnected(backend)) {
        throw new Error(
          'The contact form is unavailable right now. Please call or email us instead.'
        );
      }
      await submitContact(backend, enquiry);
    },
    [backend]
  );

  /* ---------- content mutations ---------- */
  const mutate = useCallback((updater: (prev: SiteContent) => SiteContent) => {
    setIsDirty(true);
    setContent(updater);
  }, []);

  const updateBrand = useCallback(
    (patch: Partial<SiteContent['brand']>) => mutate((prev) => ({ ...prev, brand: { ...prev.brand, ...patch } })),
    [mutate]
  );

  const updateSeo = useCallback(
    (patch: Partial<SiteContent['seo']>) => mutate((prev) => ({ ...prev, seo: { ...prev.seo, ...patch } })),
    [mutate]
  );

  const updateAnnouncement = useCallback(
    (patch: Partial<SiteContent['announcement']>) =>
    mutate((prev) => ({ ...prev, announcement: { ...prev.announcement, ...patch } })),
    [mutate]
  );

  const updateFooter = useCallback(
    (patch: Partial<SiteContent['footer']>) =>
    mutate((prev) => ({ ...prev, footer: { ...prev.footer, ...patch } })),
    [mutate]
  );

  const updateNav = useCallback(
    (nav: SiteContent['nav']) => mutate((prev) => ({ ...prev, nav })),
    [mutate]
  );

  const updateTheme = useCallback(
    (patch: Partial<Theme>) =>
    mutate((prev) => ({
      ...prev,
      theme: { ...prev.theme, ...patch, colors: { ...prev.theme.colors, ...patch.colors } }
    })),
    [mutate]
  );

  /**
   * Patch a section that must already exist. A section can vanish between render
   * and click — deleted here, or absent from content pulled from the server — and
   * patching a missing one would write a malformed section rather than fail loudly.
   */
  const patchSection = useCallback(
    (id: SectionId, patch: object) =>
    mutate((prev) => {
      const current = prev.sections[id];
      if (!current) return prev;
      return { ...prev, sections: { ...prev.sections, [id]: { ...current, ...patch } } };
    }),
    [mutate]
  );

  const updateSection = useCallback(
    <K extends BuiltInSectionId,>(id: K, patch: Partial<Sections[K]>) => patchSection(id, patch),
    [patchSection]
  );

  const updateCustomSection = useCallback(
    (id: SectionId, patch: Partial<CustomSection>) => patchSection(id, patch),
    [patchSection]
  );

  const renameSection = useCallback(
    (id: SectionId, label: string) => patchSection(id, { label: label.trim() }),
    [patchSection]
  );

  const addSection = useCallback(
    (label = 'New section') => {
      const { id, section } = createCustomSection(label);
      mutate((prev) => ({
        ...prev,
        order: [...prev.order, id],
        sections: { ...prev.sections, [id]: section }
      }));
      return id;
    },
    [mutate]
  );

  const removeSection = useCallback(
    (id: SectionId) => {
      // Built-in sections can be hidden but never deleted — their content would be
      // unrecoverable and the landing page expects them to exist.
      if (!isCustomSectionId(id)) return;
      mutate((prev) => {
        const sections = { ...prev.sections };
        delete sections[id as string];
        return { ...prev, order: prev.order.filter((o) => o !== id), sections };
      });
    },
    [mutate]
  );

  const toggleSection = useCallback(
    (id: SectionId) =>
    mutate((prev) => {
      const current = prev.sections[id];
      if (!current) return prev;
      return { ...prev, sections: { ...prev.sections, [id]: { ...current, visible: !current.visible } } };
    }),
    [mutate]
  );

  const moveSection = useCallback(
    (id: SectionId, direction: -1 | 1) =>
    mutate((prev) => {
      const order = [...prev.order];
      const from = order.indexOf(id);
      const to = from + direction;
      if (from < 0 || to < 0 || to >= order.length) return prev;
      order.splice(to, 0, order.splice(from, 1)[0]);
      return { ...prev, order };
    }),
    [mutate]
  );

  const replaceContent = useCallback(
    (next: SiteContent) => mutate(() => normalize(next)),
    [mutate]
  );

  // "Reset" discards unsaved edits by reloading the saved site. It never swaps in the
  // template: that autosaved straight over the client's real website.
  const resetAll = useCallback(() => {
    setIsDirty(false);
    if (isConnected(backend)) void pull();
    else setContent(loadLocalContent() ?? defaultContent);
  }, [backend, pull]);

  const value = useMemo<ContentContextValue>(
    () => ({
      content,
      loaded,
      suspended,
      noSite,
      isDirty,
      backend,
      syncStatus,
      syncError,
      lastSyncedAt,
      updateBackend,
      publish,
      pull,
      subscribeEmail,
      sendEnquiry,
      updateBrand,
      updateSeo,
      updateAnnouncement,
      updateFooter,
      updateNav,
      updateTheme,
      updateSection,
      updateCustomSection,
      toggleSection,
      moveSection,
      renameSection,
      addSection,
      removeSection,
      replaceContent,
      resetAll
    }),
    [
    content,
    loaded,
    suspended,
    noSite,
    isDirty,
    backend,
    syncStatus,
    syncError,
    lastSyncedAt,
    updateBackend,
    publish,
    pull,
    subscribeEmail,
    sendEnquiry,
    updateBrand,
    updateSeo,
    updateAnnouncement,
    updateFooter,
    updateNav,
    updateTheme,
    updateSection,
    updateCustomSection,
    toggleSection,
    moveSection,
    renameSection,
    addSection,
    removeSection,
    replaceContent,
    resetAll]

  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

