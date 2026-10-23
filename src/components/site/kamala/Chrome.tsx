import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Facebook, Instagram, Linkedin, Mail, Twitter, Youtube } from 'lucide-react';
import { EASE, Lotus, TONES, sized, useCatalogue, whatsappHref } from './kit';

const INTRO_KEY = 'kamala.intro.seen';

/** The lotus draws itself in gold, the name rises, then the doors open. Once per visit. */
export function Intro({ name, logo }: {name: string;logo?: string;}) {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(() => {
    try {
      return !reduce && !window.sessionStorage.getItem(INTRO_KEY);
    } catch {
      return false;
    }
  });
  useEffect(() => {
    if (!show) return;
    try {
      window.sessionStorage.setItem(INTRO_KEY, '1');
    } catch {
      /* private mode: the intro simply plays again next time */}
    const t = window.setTimeout(() => setShow(false), logo ? 2700 : 2300);
    return () => window.clearTimeout(t);
  }, [show]);

  return (
    <AnimatePresence>
      {show &&
      <motion.div key="intro" className="fixed inset-0 z-[90] flex items-center justify-center" exit={{ pointerEvents: 'none' }}>
          <motion.div className="absolute inset-x-0 top-0 h-1/2 bg-[var(--k-wine)]" exit={{ y: '-100%' }} transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }} />
          <motion.div className="absolute inset-x-0 bottom-0 h-1/2 bg-[var(--k-wine)]" exit={{ y: '100%' }} transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }} />
          <motion.div className="relative flex flex-col items-center text-[var(--k-gold-hi)]" exit={{ opacity: 0, scale: 1.08 }} transition={{ duration: 0.5 }}>
            {logo ? <LogoGrow src={logo} /> : <Lotus draw className="w-28 sm:w-36" strokeWidth={1} />}
            <motion.p
            initial={{ opacity: 0, y: 18, letterSpacing: '0.6em' }}
            animate={{ opacity: 1, y: 0, letterSpacing: '0.34em' }}
            transition={{ delay: 0.8, duration: 1.1, ease: EASE }}
            className="k-eyebrow mt-8 text-center text-[12px] text-[var(--k-ivory)]">

              {name}
            </motion.p>
          </motion.div>
        </motion.div>
      }
    </AnimatePresence>);

}

/** The store's own emblem, filled with gold from the base up, then a light passes over it. */
function LogoGrow({ src }: {src: string;}) {
  const mask = {
    WebkitMaskImage: `url(${src})`,
    maskImage: `url(${src})`,
    WebkitMaskSize: 'contain',
    maskSize: 'contain',
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
    WebkitMaskPosition: 'center',
    maskPosition: 'center'
  } as const;
  return (
    <div className="relative h-36 w-32 sm:h-44 sm:w-40">
      <div aria-hidden className="absolute -inset-10 rounded-full bg-[radial-gradient(closest-side,rgb(241_213_149/0.22),transparent)]" />
      {/* the outline of the emblem, faint, so the gold appears to fill it */}
      <motion.div aria-hidden className="absolute inset-0 bg-[var(--k-gold)]" style={mask} initial={{ opacity: 0 }} animate={{ opacity: 0.18 }} transition={{ duration: 0.5 }} />
      <motion.div
        aria-hidden
        className="absolute inset-0"
        style={{ ...mask, backgroundImage: 'linear-gradient(100deg, #9c7533 0%, #e9c983 30%, #fff4d2 46%, #c9a35b 60%, #8a6427 100%)', backgroundSize: '260% 100%' }}
        initial={{ clipPath: 'inset(100% 0 0 0)', scale: 0.86, backgroundPosition: '100% 0' }}
        animate={{ clipPath: 'inset(0% 0 0 0)', scale: 1, backgroundPosition: '0% 0' }}
        transition={{ duration: 1.5, delay: 0.25, ease: [0.65, 0, 0.35, 1], backgroundPosition: { duration: 1.4, delay: 1.5, ease: 'easeInOut' } }} />

    </div>);

}

/** A gold dot with a trailing ring that says "View" over photographs. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'' | 'view' | 'link'>('');
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let x = -100,y = -100,rx = -100,ry = -100,raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const t = e.target as HTMLElement;
      setMode(t.closest('[data-cursor="view"]') ? 'view' : t.closest('a,button') ? 'link' : '');
    };
    const loop = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px,${y}px,0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener('pointermove', move);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <>
      <div ref={dot} aria-hidden className="k-cursor-dot" />
      <div ref={ring} aria-hidden className={`k-cursor-ring ${mode ? `is-${mode}` : ''}`}>
        {mode === 'view' ? 'View' : ''}
      </div>
    </>);

}

const SOCIAL_ICONS: Record<string, typeof Instagram> = { instagram: Instagram, facebook: Facebook, youtube: Youtube, twitter: Twitter, linkedin: Linkedin, email: Mail };

const PAGES = [
{ to: '/bridal', label: 'Bridal' },
{ to: '/heritage', label: 'Heritage' },
{ to: '/journal', label: 'Journal' },
{ to: '/contact', label: 'Visit us' }];


/** Wine glass bar: mega menu for collections on desktop, a full-screen menu on phones. */
export function Header() {
  const { content, collections, toneOf } = useCatalogue();
  const { brand, sections } = content;
  const phone = sections.contact?.phone || brand.phone;
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);
  const [hovered, setHovered] = useState(0);
  const [menu, setMenu] = useState(false);
  const closeTimer = useRef<number>();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    setMega(false);
    setMenu(false);
  }, [location.pathname]);
  useEffect(() => {
    document.documentElement.style.overflow = menu ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [menu]);

  const openMega = () => {
    window.clearTimeout(closeTimer.current);
    setMega(true);
  };
  const closeMega = () => {
    closeTimer.current = window.setTimeout(() => setMega(false), 160);
  };
  const announcement = content.announcement;
  const preview = collections[hovered];
  const wa = whatsappHref(sections.contact?.whatsapp || brand.phone, `Hello ${brand.name}, I would like to know more about your jewellery.`);

  const navLink = 'k-link py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-[color-mix(in_srgb,var(--k-ivory)_85%,transparent)] transition-colors hover:text-[var(--k-gold-hi)]';

  return (
    <>
      <header className={`fixed inset-x-0 top-0 ${menu ? 'z-[65]' : 'z-50'}`} onMouseLeave={closeMega}>
        {announcement?.visible && announcement.message &&
        <div className={`overflow-hidden bg-[var(--k-gold)] text-[var(--k-wine)] transition-[height] duration-500 ${scrolled ? 'h-0' : 'h-7'}`}>
            <div className="k-marquee-host flex h-7 items-center">
              <div className="k-marquee" style={{ ['--k-marquee-speed' as string]: '30s' }}>
                {Array.from({ length: 8 }).map((_, i) =>
              <span key={i} className="k-eyebrow flex items-center gap-6 whitespace-nowrap px-6 text-[10px]">
                    {announcement.message}
                    <span aria-hidden>✦</span>
                  </span>
              )}
              </div>
            </div>
          </div>
        }
        <div
          className={`relative transition-[background-color,backdrop-filter,box-shadow] duration-500 ${
          scrolled || mega ? 'bg-[#110b0f]/85 shadow-[0_20px_50px_-30px_rgb(0_0_0/0.6)] backdrop-blur-xl' : 'bg-gradient-to-b from-black/55 to-transparent'}`
          }>

          <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-5 sm:px-8">
            <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
              <button
                type="button"
                aria-expanded={mega}
                aria-controls="k-mega"
                onMouseEnter={openMega}
                onFocus={openMega}
                onClick={() => setMega((v) => !v)}
                className={`${navLink} flex items-center gap-1.5`}>

                Collections
                <svg viewBox="0 0 12 12" className={`h-2.5 w-2.5 transition-transform duration-300 ${mega ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 4l4 4 4-4" /></svg>
              </button>
              {PAGES.slice(0, 2).map((p) =>
              <NavLink key={p.to} to={p.to} className={navLink} onMouseEnter={closeMega}>{p.label}</NavLink>
              )}
            </nav>
            <button
              type="button"
              aria-label={menu ? 'Close menu' : 'Open menu'}
              aria-expanded={menu}
              onClick={() => setMenu((v) => !v)}
              className="relative z-[70] grid h-11 w-11 place-items-center rounded-full text-[var(--k-ivory)] lg:hidden">

              <span className={`absolute h-px w-6 bg-current transition-transform duration-500 ${menu ? 'rotate-45' : '-translate-y-1.5'}`} />
              <span className={`absolute h-px w-6 bg-current transition-transform duration-500 ${menu ? '-rotate-45' : 'translate-y-1.5'}`} />
            </button>

            <Link to="/" aria-label={`${brand.name} home`} className="relative z-[70] justify-self-center">
              {brand.headerLogo ?
              <img src={brand.headerLogo} alt={brand.name} className={`w-auto transition-[height] duration-500 ${scrolled ? 'h-9' : 'h-10 sm:h-11'}`} /> :
              <span className="k-display text-2xl text-[var(--k-ivory)] sm:text-3xl">{brand.name}</span>
              }
            </Link>

            <div className="flex items-center justify-end gap-7">
              <nav aria-label="More" className="hidden items-center gap-8 lg:flex">
                {PAGES.slice(2).map((p) =>
                <NavLink key={p.to} to={p.to} className={navLink} onMouseEnter={closeMega}>{p.label}</NavLink>
                )}
              </nav>
              {/* a call button keeps the bar balanced on phones, where the nav is folded away */}
              {phone &&
              <a
                href={`tel:${phone.replace(/\s/g, '')}`}
                aria-label={`Call ${brand.name}`}
                className="grid h-11 w-11 place-items-center rounded-full text-[var(--k-ivory)] transition-colors hover:text-[var(--k-gold-hi)] lg:hidden">

                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>
                </a>
              }
            </div>
          </div>

          {/* mega menu */}
          <AnimatePresence>
            {mega &&
            <motion.div
              id="k-mega"
              onMouseEnter={openMega}
              initial={{ clipPath: 'inset(0 0 100% 0)' }}
              animate={{ clipPath: 'inset(0 0 0% 0)' }}
              exit={{ clipPath: 'inset(0 0 100% 0)' }}
              transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
              className="absolute inset-x-0 top-full hidden bg-[var(--k-ivory)] text-[var(--k-ink)] shadow-[0_40px_80px_-40px_rgb(0_0_0/0.5)] lg:block">

                <div className="mx-auto grid max-w-7xl grid-cols-[1.1fr_1fr_0.9fr] gap-12 px-8 py-12">
                  <div>
                    <p className="k-eyebrow text-[var(--k-ruby)]">The collections</p>
                    <ul className="mt-6 space-y-1">
                      {collections.map((c, i) =>
                    <li key={c.id}>
                          <Link
                        to={`/collections/${c.id}`}
                        onMouseEnter={() => setHovered(i)}
                        onFocus={() => setHovered(i)}
                        className="group flex items-center gap-4 py-1.5">

                            <span className="h-2.5 w-2.5 rounded-full transition-transform duration-500 group-hover:scale-150" style={{ background: toneOf(c.id).bg }} />
                            <span className={`k-display text-[1.6rem] leading-none transition-[color,transform] duration-500 group-hover:translate-x-2 ${hovered === i ? 'text-[var(--k-ruby)]' : ''}`}>{c.title}</span>
                          </Link>
                        </li>
                    )}
                    </ul>
                    <Link to="/collections" className="k-link mt-8 inline-block text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--k-ruby)]">View every piece →</Link>
                  </div>
                  <div className="relative aspect-[4/5] overflow-hidden rounded-t-[220px]" style={{ background: preview ? toneOf(preview.id).bg : TONES[0].bg }}>
                    <AnimatePresence mode="popLayout">
                      {preview &&
                    <motion.img
                      key={preview.id}
                      src={sized(preview.image, 800)}
                      alt=""
                      initial={{ opacity: 0, scale: 1.12 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.8, ease: EASE }}
                      className="absolute inset-0 h-full w-full object-cover" />

                    }
                    </AnimatePresence>
                  </div>
                  <div className="flex flex-col justify-end">
                    {preview &&
                  <motion.div key={preview.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
                        <p className="k-italic text-2xl text-[var(--k-ruby)]">{preview.title}</p>
                        <p className="mt-3 text-sm leading-relaxed text-[color-mix(in_srgb,var(--k-ink)_65%,transparent)]">{preview.caption}</p>
                      </motion.div>
                  }
                    <Lotus className="mt-10 w-24 text-[var(--k-gold)]" />
                  </div>
                </div>
              </motion.div>
            }
          </AnimatePresence>
        </div>
      </header>

      {/* phone menu */}
      <AnimatePresence>
        {menu &&
        <motion.div
          initial={{ clipPath: 'circle(0% at 10% 4%)' }}
          animate={{ clipPath: 'circle(150% at 10% 4%)' }}
          exit={{ clipPath: 'circle(0% at 10% 4%)' }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-[var(--k-wine)] px-6 pb-10 pt-28 text-[var(--k-ivory)] lg:hidden">

            <Lotus className="pointer-events-none absolute -bottom-10 -right-16 w-80 text-[var(--k-gold)] opacity-15" />
            <p className="k-eyebrow text-[var(--k-gold-hi)]">Collections</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2">
              {collections.map((c, i) =>
            <motion.li key={c.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.05, duration: 0.6, ease: EASE }}>
                  <Link to={`/collections/${c.id}`} className="flex items-center gap-2 py-1 text-[15px]">
                    <span className="h-2 w-2 shrink-0 rounded-full ring-1 ring-white/40" style={{ background: toneOf(c.id).bg }} />
                    {c.title}
                  </Link>
                </motion.li>
            )}
            </ul>
            <nav className="mt-10 flex flex-col border-t border-white/10">
              {[{ to: '/', label: 'Home' }, { to: '/collections', label: 'All pieces' }, ...PAGES].map((p, i) =>
            <motion.div key={p.to} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.06, duration: 0.7, ease: EASE }}>
                  <Link to={p.to} className="k-display flex items-baseline gap-4 border-b border-white/10 py-3 text-[clamp(2rem,9vw,2.8rem)]">
                    <span className="font-sans text-[10px] tracking-widest text-[var(--k-gold-hi)]">0{i + 1}</span>
                    {p.label}
                  </Link>
                </motion.div>
            )}
            </nav>
            {wa &&
          <a href={wa} target="_blank" rel="noreferrer" className="k-btn k-btn-gold mt-10 self-start">
                Chat on WhatsApp
              </a>
          }
          </motion.div>
        }
      </AnimatePresence>
    </>);

}

/** Silk footer: the store, the collections, and a wordmark that catches the light. */
export function Footer() {
  const { content, collections } = useCatalogue();
  const { brand, footer, sections } = content;
  const contact = sections.contact;
  const social = (footer.social ?? []).filter((s) => s.url);
  return (
    <footer className="relative overflow-hidden bg-[var(--k-silk)] pt-24 text-[var(--k-ink)]">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
        <div>
          {brand.footerLogo ?
          <img src={brand.footerLogo} alt={brand.name} className="h-24 w-auto" /> :
          <p className="k-display text-3xl">{brand.name}</p>
          }
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-[color-mix(in_srgb,var(--k-ink)_65%,transparent)]">{footer.about}</p>
        </div>
        <div>
          <p className="k-eyebrow text-[var(--k-ruby)]">Collections</p>
          <ul className="mt-5 space-y-2.5 text-sm">
            {collections.map((c) => <li key={c.id}><Link to={`/collections/${c.id}`} className="k-link">{c.title}</Link></li>)}
          </ul>
        </div>
        <div>
          <p className="k-eyebrow text-[var(--k-ruby)]">The house</p>
          <ul className="mt-5 space-y-2.5 text-sm">
            {[['/bridal', 'Bridal'], ['/heritage', 'Heritage'], ['/journal', 'Journal'], ['/contact', 'Book a visit'], ['/privacy', 'Privacy Policy']].map(([to, label]) =>
            <li key={to}><Link to={to} className="k-link">{label}</Link></li>
            )}
          </ul>
        </div>
        <div className="space-y-4 text-sm">
          <p className="k-eyebrow text-[var(--k-ruby)]">Visit</p>
          {contact?.address && <p className="leading-relaxed text-[color-mix(in_srgb,var(--k-ink)_75%,transparent)]">{contact.address}</p>}
          {(contact?.phone || brand.phone) && <a href={`tel:${(contact?.phone || brand.phone).replace(/\s/g, '')}`} className="k-link block">{contact?.phone || brand.phone}</a>}
          {contact?.email && <a href={`mailto:${contact.email}`} className="k-link block break-all">{contact.email}</a>}
          {social.length > 0 &&
          <div className="flex gap-3 pt-2">
              {social.map((s) =>
            <a key={s.id} href={s.url} target="_blank" rel="noreferrer" aria-label={s.label} className="grid h-10 w-10 place-items-center rounded-full border border-[color-mix(in_srgb,var(--k-ink)_15%,transparent)] text-[11px] font-semibold uppercase transition-colors hover:border-[var(--k-ruby)] hover:bg-[var(--k-ruby)] hover:text-white">
                  {(() => {
                const Icon = SOCIAL_ICONS[s.platform];
                return Icon ? <Icon className="h-4 w-4" strokeWidth={1.6} /> : s.label.slice(0, 2);
              })()}
                </a>
            )}
            </div>
          }
        </div>
      </div>
      <div className="pointer-events-none relative mt-20 select-none px-3 text-center" aria-hidden>
        <p className="k-display k-gold-text whitespace-nowrap k-wordmark leading-[0.85]">{/* "Shri Laxmi Jewellers & Son" → "Shri Laxmi": the wordmark keeps to the name itself */}
          {brand.name.replace(/\s*jewellers?\b.*$/i, '').trim() || brand.name}</p>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-2 border-t border-[color-mix(in_srgb,var(--k-ink)_10%,transparent)] px-5 py-6 text-xs text-[color-mix(in_srgb,var(--k-ink)_50%,transparent)] sm:flex-row sm:justify-between sm:px-8">
        <p>{footer.copyright} · <Link to="/privacy" className="k-link">Privacy Policy</Link></p>
        <p>{(sections.trust?.items ?? []).slice(0, 2).map((t) => t.title).join(' · ')}</p>
      </div>
    </footer>);

}
