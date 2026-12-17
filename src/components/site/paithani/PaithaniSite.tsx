import { useEffect, useRef } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { useCart } from '../../../hooks/useCart';
import { FloatingContact } from '../FloatingContact';
import { SeoHead } from '../SeoHead';
import { ErrorBoundary } from '../ErrorBoundary';
import { PrivacyPolicy } from '../PrivacyPolicy';
import { Bag, Footer, Header } from './Chrome';
import { HomePage } from './Home';
import { Opening } from './Opening';
import { AboutPage, BridalPage, CoinsPage, CollectionPage, CollectionsPage, ContactPage, GiftingPage, GoldPlanPage, JournalPage, NotFound, PiecePage, PromisesPage, RatesPage, SearchPage, WishlistPage } from './Pages';
import { useCatalogue } from './kit';
import './paithani.css';

const SAVED = 'paithani.wishlist';

/** The shared cart forgets on reload; a wishlist is only useful if it does not. */
function useSavedWishlist() {
  const { wishlist, toggleWishlist } = useCart();
  const ready = useRef(false);
  useEffect(() => {
    if (ready.current) return;
    ready.current = true;
    try {
      const ids: unknown = JSON.parse(window.localStorage.getItem(SAVED) ?? '[]');
      if (Array.isArray(ids)) ids.filter((id): id is string => typeof id === 'string' && !wishlist.includes(id)).forEach(toggleWishlist);
    } catch {
      /* private mode or damaged data: start with an empty wishlist */}
  }, [wishlist, toggleWishlist]);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    try {
      window.localStorage.setItem(SAVED, JSON.stringify(wishlist));
    } catch {
      /* private mode: kept for this visit only */}
  }, [wishlist]);
}

export default function PaithaniSite() {
  const { content } = useCatalogue();
  const { pathname } = useLocation();
  const { colors } = content.theme;
  useSavedWishlist();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  return (
    <div className="paithani min-h-screen" style={{ ['--p-coral' as string]: colors.accent, ['--p-dark' as string]: colors.accentDeep, ['--p-ink' as string]: colors.ink }}>
      <SeoHead seo={pathname.replace(/\/$/, '') === '/privacy' ? { ...content.seo, title: `Privacy Policy · ${content.brand.name.trim()}` } : content.seo} siteName={content.brand.name} />
      <ErrorBoundary label="Opening" fallback={null}><Opening /></ErrorBoundary>
      <ErrorBoundary label="Header" fallback={null}><Header /></ErrorBoundary>
      <main>
        <ErrorBoundary key={pathname} label="Page">
          <Routes>
            <Route index element={<HomePage />} />
            <Route path="collections" element={<CollectionsPage />} />
            <Route path="collections/:id" element={<CollectionPage />} />
            <Route path="piece/:id" element={<PiecePage />} />
            <Route path="search" element={<SearchPage />} />
            <Route path="wishlist" element={<WishlistPage />} />
            <Route path="bridal" element={<BridalPage />} />
            <Route path="gifting" element={<GiftingPage />} />
            <Route path="gold-plan" element={<GoldPlanPage />} />
            <Route path="coins" element={<CoinsPage />} />
            <Route path="rates" element={<RatesPage />} />
            <Route path="promises" element={<PromisesPage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="journal" element={<JournalPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="privacy" element={<PrivacyPolicy skin="original" />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </ErrorBoundary>
      </main>
      <ErrorBoundary label="Footer" fallback={null}><Footer /></ErrorBoundary>
      <Bag />
      <ErrorBoundary label="Floating contact" fallback={null}><FloatingContact /></ErrorBoundary>
    </div>);

}
