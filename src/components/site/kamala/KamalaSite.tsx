import { useEffect, useRef } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CartDrawer } from '../CartDrawer';
import { FloatingContact } from '../FloatingContact';
import { SeoHead } from '../SeoHead';
import { ErrorBoundary } from '../ErrorBoundary';
import { Cursor, Footer, Header, Intro } from './Chrome';
import { HomePage } from './Home';
import { BridalPage, CollectionPage, CollectionsPage, ContactPage, HeritagePage, JournalPage, NotFound, PiecePage } from './Pages';
import { Lotus, useCatalogue } from './kit';
import './kamala.css';

/** A wine curtain with the lotus sweeps over the page between routes. */
function Curtain() {
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[75] flex items-center justify-center bg-[var(--k-wine)]"
      initial={{ clipPath: 'inset(0 0 0 0)' }}
      animate={{ clipPath: 'inset(0 0 100% 0)' }}
      transition={{ duration: 0.9, delay: 0.15, ease: [0.76, 0, 0.24, 1] }}>

      <Lotus className="w-16 text-[var(--k-gold-hi)]" />
    </motion.div>);

}

export default function KamalaSite() {
  const { content } = useCatalogue();
  const location = useLocation();
  const reduce = useReducedMotion();
  const first = useRef(true);
  const { colors } = content.theme;

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  return (
    <div
      className="kamala min-h-screen"
      style={{
        ['--k-cream' as string]: colors.cream,
        ['--k-ink' as string]: colors.ink,
        ['--k-ruby' as string]: colors.accent,
        ['--k-wine' as string]: colors.accentDeep,
        ['--k-gold' as string]: colors.gold,
        ['--k-silk' as string]: colors.sand
      }}>

      <SeoHead seo={content.seo} siteName={content.brand.name} />
      <Intro name={content.brand.name} logo={content.brand.logo} />
      <Cursor />
      <div aria-hidden className="k-grain" />
      <ErrorBoundary label="Header" fallback={null}>
        <Header />
      </ErrorBoundary>
      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.25 } }}>

          {!first.current && !reduce && <Curtain />}
          <ErrorBoundary label="Page">
            <Routes location={location}>
              <Route index element={<HomePage />} />
              <Route path="collections" element={<CollectionsPage />} />
              <Route path="collections/:id" element={<CollectionPage />} />
              <Route path="piece/:id" element={<PiecePage />} />
              <Route path="bridal" element={<BridalPage />} />
              <Route path="heritage" element={<HeritagePage />} />
              <Route path="journal" element={<JournalPage />} />
              <Route path="contact" element={<ContactPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </ErrorBoundary>
        </motion.main>
      </AnimatePresence>
      <ErrorBoundary label="Footer" fallback={null}>
        <Footer />
      </ErrorBoundary>
      <ErrorBoundary label="Cart drawer" fallback={null}>
        <CartDrawer />
      </ErrorBoundary>
      <ErrorBoundary label="Floating contact" fallback={null}>
        <FloatingContact />
      </ErrorBoundary>
    </div>);

}
