import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EMBLEM, useCatalogue } from './kit';

const SEEN = 'paithani.opening.seen';
const OUT = [0.23, 1, 0.32, 1] as const;
const HOLD_MS = 2600;

/**
 * On ivory, the store's emblem is drawn as a single line, fills with coral, and the name rises
 * under it; then the screen lifts away in a curve. Once per visit; any tap, key or scroll skips it.
 */
export function Opening() {
  const { content } = useCatalogue();
  const { name } = content.brand;
  const [show, setShow] = useState(() => {
    try {
      return !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !window.sessionStorage.getItem(SEEN);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!show) return;
    try {
      window.sessionStorage.setItem(SEEN, '1');
    } catch {
      /* private mode: it plays again next time */}
    const done = () => setShow(false);
    const t = window.setTimeout(done, HOLD_MS);
    window.addEventListener('keydown', done);
    window.addEventListener('wheel', done, { passive: true });
    document.documentElement.style.overflow = 'hidden';
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', done);
      window.removeEventListener('wheel', done);
      document.documentElement.style.overflow = '';
    };
  }, [show]);

  // the lettering is the store's own logo file with the emblem cropped away
  const lettering = /gaj\s*-?\s*laxmi/i.test(name);

  return (
    <AnimatePresence>
      {show &&
      <motion.div
        key="opening"
        onPointerDown={() => setShow(false)}
        className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_45%,#fffaf3,#f8ebdd)]"
        initial={{ clipPath: 'ellipse(170% 170% at 50% 0%)' }}
        animate={{ clipPath: 'ellipse(170% 170% at 50% 0%)' }}
        exit={{ clipPath: 'ellipse(95% 0% at 50% 0%)', pointerEvents: 'none' }}
        transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}>

          <motion.div className="flex flex-col items-center" exit={{ opacity: 0, transform: 'translateY(-40px)' }} initial={{ transform: 'translateY(0px)' }} transition={{ duration: 0.45, ease: OUT }}>
            <svg viewBox="-2 -2 104 138.4" role="img" aria-label={name} className="w-[104px] overflow-visible sm:w-[132px]">
              <motion.path d={EMBLEM} fillRule="evenodd" stroke="var(--p-coral)" strokeWidth={0.7} fill="var(--p-coral)" initial={{ pathLength: 0, fillOpacity: 0 }} animate={{ pathLength: 1, fillOpacity: 1 }} transition={{ pathLength: { duration: 1.5, ease: [0.65, 0, 0.35, 1] }, fillOpacity: { duration: 0.6, delay: 1.15, ease: 'easeOut' } }} />
            </svg>
            <div className="mt-8 overflow-hidden">
              <motion.div initial={{ transform: 'translateY(105%)' }} animate={{ transform: 'translateY(0%)' }} transition={{ duration: 0.8, delay: 1.2, ease: OUT }}>
                {lettering ?
              <span className="relative block aspect-[332/80] w-[230px] overflow-hidden sm:w-[290px]"><img src="/gajlaxmi/logo-coral.svg" alt="" className="absolute bottom-0 right-0 w-[129.9%] max-w-none" /></span> :
              <span className="p-display block text-3xl text-[var(--p-deep)]">{name}</span>
              }
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      }
    </AnimatePresence>);

}
