import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useContent } from '../../../hooks/useContent';
import type { Product } from '../../../types/content';
import { PLUM } from './Atelier';

/*
 * The "wow" moments of the original design (Giriraj): a logo intro, gold dust over the
 * hero, a pinned showcase of the signature pieces, and
 * a gold cursor. Same logo, palette and type as the rest of the site.
 */

const EASE = [0.22, 1, 0.36, 1] as const;
const GOLD = '#d8b46a';
const GOLD_HI = '#f4dc9c';
const INTRO_KEY = 'giriraj.intro.seen';

/** Purple curtains, a gold light sweeps across the logo, then they part. Once per visit. */
export function LogoIntro() {
  const { content } = useContent();
  const reduce = useReducedMotion();
  const logo = content.brand.logo || content.brand.headerLogo;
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
      /* private mode: it plays again next visit */}
    const t = window.setTimeout(() => setShow(false), 2400);
    return () => window.clearTimeout(t);
  }, [show]);

  return (
    <AnimatePresence>
      {show &&
      <motion.div key="intro" className="fixed inset-0 z-[100] flex items-center justify-center" exit={{ pointerEvents: 'none' }}>
          <motion.div className="absolute inset-y-0 left-0 w-1/2" style={{ background: PLUM }} exit={{ x: '-100%' }} transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }} />
          <motion.div className="absolute inset-y-0 right-0 w-1/2" style={{ background: PLUM }} exit={{ x: '100%' }} transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }} />
          <motion.div className="relative flex flex-col items-center" exit={{ opacity: 0, scale: 1.15, filter: 'blur(8px)' }} transition={{ duration: 0.6 }}>
            <div aria-hidden className="absolute -inset-24 rounded-full" style={{ background: `radial-gradient(closest-side, ${GOLD}40, transparent)` }} />
            {logo ?
          <motion.div
            className="relative overflow-hidden rounded-sm bg-white p-3 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.6)]"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1.1, ease: EASE }}>

                <img src={logo} alt={content.brand.name} className="h-24 w-auto sm:h-32" />
                <motion.span
              aria-hidden
              className="absolute inset-y-0 w-1/3 -skew-x-12"
              style={{ background: 'linear-gradient(90deg, transparent, rgb(255 236 180 / 0.9), transparent)' }}
              initial={{ left: '-40%' }}
              animate={{ left: '140%' }}
              transition={{ duration: 1.1, delay: 0.9, ease: 'easeInOut' }} />

              </motion.div> :

          <p className="display text-5xl text-cream">{content.brand.name}</p>
          }
            <motion.span className="mt-8 block h-px" style={{ background: GOLD }} initial={{ width: 0 }} animate={{ width: 140 }} transition={{ duration: 1, delay: 0.7, ease: EASE }} />
            <motion.p className="eyebrow mt-4" style={{ color: GOLD_HI }} initial={{ opacity: 0, letterSpacing: '0.6em' }} animate={{ opacity: 1, letterSpacing: '0.32em' }} transition={{ duration: 1.1, delay: 0.9, ease: EASE }}>
              {content.brand.tagline || 'Fine jewellery'}
            </motion.p>
          </motion.div>
        </motion.div>
      }
    </AnimatePresence>);

}

/** Slow-drifting specks of gold over the hero photograph. */
export function GoldDust({ count = 26 }: {count?: number;}) {
  const reduce = useReducedMotion();
  const [dots] = useState(() =>
  Array.from({ length: count }, () => ({
    x: Math.random() * 100,
    y: 40 + Math.random() * 60,
    s: 2 + Math.random() * 4,
    d: 7 + Math.random() * 9,
    delay: Math.random() * 8
  }))
  );
  if (reduce) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {dots.map((p, i) =>
      <motion.span
        key={i}
        className="absolute rounded-full"
        style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.s, height: p.s, background: GOLD_HI, boxShadow: `0 0 ${p.s * 3}px ${GOLD}` }}
        animate={{ y: [0, -260 - p.s * 30], opacity: [0, 0.9, 0], scale: [0.6, 1, 0.4] }}
        transition={{ duration: p.d, delay: p.delay, repeat: Infinity, ease: 'easeOut' }} />

      )}
    </div>);

}

/**
 * Pinned: as the page scrolls, each signature piece in turn grows out of a turning gold
 * ring, with its name, number and metal. The photos sit on the same plum as the stage.
 */
export function JewelShowcase() {
  const { content } = useContent();
  const reduce = useReducedMotion();
  const pieces: Product[] = (content.sections.featured?.items ?? []).filter((p) => p.badge).slice(0, 4);
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => setActive(Math.min(pieces.length - 1, Math.max(0, Math.floor(v * pieces.length)))));
  const ring = useTransform(scrollYProgress, [0, 1], [0, 300]);
  const ringBack = useTransform(scrollYProgress, [0, 1], [0, -200]);
  const bar = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
  if (pieces.length < 2) return null;
  const piece = pieces[active];

  return (
    <section ref={ref} aria-label="Signature pieces" className="relative" style={{ height: reduce ? 'auto' : `${pieces.length * 85 + 40}vh`, background: PLUM }}>
      <div className={`${reduce ? '' : 'sticky top-0'} flex h-[100svh] items-center overflow-hidden`}>
        {/* light pooling behind the piece */}
        <div aria-hidden className="absolute left-1/2 top-1/2 h-[90vmin] w-[90vmin] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: `radial-gradient(closest-side, ${GOLD}33, transparent 70%)` }} />
        <div aria-hidden className="absolute left-1/2 top-1/2 h-[74vmin] w-[74vmin] -translate-x-1/2 -translate-y-1/2"><motion.div style={{ rotate: ring }} className="absolute inset-0">
          <span className="absolute inset-0 rounded-full border" style={{ borderColor: `${GOLD}55` }} />
          {Array.from({ length: 12 }).map((_, i) =>
          <span key={i} className="absolute inset-0" style={{ transform: `rotate(${i * 30}deg)` }}>
              <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45" style={{ background: GOLD }} />
            </span>
          )}
        </motion.div></div>
        <div aria-hidden className="absolute left-1/2 top-1/2 h-[90vmin] w-[90vmin] -translate-x-1/2 -translate-y-1/2"><motion.div style={{ rotate: ringBack, borderColor: `${GOLD}33` }} className="absolute inset-0 rounded-full border border-dashed" /></div>

        <div className="shell relative grid w-full items-center gap-8 lg:grid-cols-[1fr_auto_1fr]">
          <div className="order-2 text-center lg:order-1 lg:text-left">
            <p className="eyebrow" style={{ color: GOLD }}>Jewel of the house</p>
            <AnimatePresence mode="wait">
              <motion.div key={piece.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} transition={{ duration: 0.6, ease: EASE }}>
                <h2 className="display mt-5 text-[clamp(2.2rem,4.4vw,4rem)] leading-[1.05] text-cream">{piece.name}</h2>
                <p className="meta mt-4" style={{ color: GOLD_HI }}>{piece.metal}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="relative order-1 mx-auto aspect-[4/5] w-[min(62vw,44vh)] lg:order-2">
            <AnimatePresence mode="popLayout">
              <motion.img
                key={piece.id}
                src={piece.image}
                alt={piece.name}
                className="absolute inset-0 h-full w-full rounded-t-full object-cover"
                style={{ boxShadow: `0 0 0 1px ${GOLD}66, 0 60px 120px -40px rgb(0 0 0 / 0.8)` }}
                initial={{ opacity: 0, scale: 0.7, rotate: -6, filter: 'blur(10px)' }}
                animate={{ opacity: 1, scale: 1, rotate: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 1.15, filter: 'blur(10px)' }}
                transition={{ duration: 0.9, ease: EASE }} />

            </AnimatePresence>
          </div>

          <div className="order-3 hidden text-right lg:block">
            <p className="display text-[clamp(4rem,9vw,8rem)] leading-none" style={{ color: `${GOLD}55` }}>
              {String(active + 1).padStart(2, '0')}
            </p>
            <p className="meta mt-2 text-cream/50">of {String(pieces.length).padStart(2, '0')}</p>
            <a href={`/piece/${piece.id}`} className="btn mt-8 inline-flex border text-cream transition-colors hover:bg-cream hover:text-ink" style={{ borderColor: `${GOLD}88` }}>
              View this piece
            </a>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 h-px w-40 -translate-x-1/2 bg-cream/15">
          <motion.span className="block h-full" style={{ width: bar, background: GOLD }} />
        </div>
      </div>
    </section>);

}

/** A gold dot with a trailing ring that says "View" over photographs. Pointer devices only. */
export function GoldCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'' | 'view' | 'link'>('');
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    setOn(true);
    let x = -100,y = -100,rx = -100,ry = -100,raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const t = e.target as HTMLElement;
      setMode(t.closest('a img, a [style*="background"], [data-view]') ? 'view' : t.closest('a,button') ? 'link' : '');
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
  if (!on) return null;
  const size = mode === 'view' ? 84 : mode === 'link' ? 50 : 34;
  return (
    <>
      <div ref={dot} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[90] -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full" style={{ background: GOLD }} />
      <div
        ref={ring}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[90] grid place-items-center rounded-full border text-[10px] font-semibold uppercase tracking-[0.2em] transition-[width,height,margin,background-color] duration-300"
        style={{ width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2, borderColor: `${GOLD}aa`, background: mode === 'view' ? `${GOLD_HI}ee` : 'transparent', color: PLUM }}>

        {mode === 'view' ? 'View' : ''}
      </div>
    </>);

}
