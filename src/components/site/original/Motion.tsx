import { useEffect, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';

/*
 * Giriraj's own motion language — gold and diamonds, nothing shared with other templates:
 * a gold thread that is drawn down the page as you read, headings that come into focus
 * with a sheen, photos unveiled on the diagonal, magnetic buttons, a turning diamond
 * cursor with a trail of light, and ornamental dividers between sections.
 */

const GOLD = '#d8b46a';

/** Watches the page and lets the CSS below play each reveal once. */
export function GirirajMotion() {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const root = document.querySelector('[data-giriraj]');
    if (!root) return;
    const seen = new WeakSet<Element>();
    const targets = new Map<Element, HTMLElement[]>();
    const io = new IntersectionObserver(
      (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          // a clipped photo never reads as visible itself, so its frame is watched instead
          for (const el of targets.get(e.target) ?? [e.target as HTMLElement]) el.dataset.gjIn = '';
          io.unobserve(e.target);
        }
      }),
      { rootMargin: '0px 0px -12% 0px' }
    );
    const scan = () => {
      root.querySelectorAll('main section h2, main section img').forEach((el) => {
        if (seen.has(el) || el.closest('#hero, [aria-label="Signature pieces"]')) return;
        seen.add(el);
        (el as HTMLElement).dataset.gj = el.tagName === 'H2' ? 'h' : 'img';
        const watch = el.tagName === 'H2' ? el : el.parentElement ?? el;
        targets.set(watch, [...(targets.get(watch) ?? []), el as HTMLElement]);
        io.observe(watch);
      });
    };
    scan();
    // pages and filters render new pieces after load
    const mo = new MutationObserver(scan);
    mo.observe(root, { childList: true, subtree: true });

    // magnetic buttons
    const pull = (e: PointerEvent) => {
      const btn = (e.target as HTMLElement).closest<HTMLElement>('.btn');
      if (!btn || e.pointerType !== 'mouse') return;
      const r = btn.getBoundingClientRect();
      btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    };
    const release = (e: PointerEvent) => {
      const btn = (e.target as HTMLElement).closest<HTMLElement>('.btn');
      if (btn) btn.style.transform = '';
    };
    root.addEventListener('pointermove', pull as EventListener);
    root.addEventListener('pointerout', release as EventListener);
    return () => {
      io.disconnect();
      mo.disconnect();
      root.removeEventListener('pointermove', pull as EventListener);
      root.removeEventListener('pointerout', release as EventListener);
    };
  }, [reduce]);
  return <style>{CSS}</style>;
}

/** A gold thread down the left edge, drawn as the page is read, a diamond at its tip. */
export function GoldThread() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const top = useTransform(p, (x) => `${x * 100}%`);
  if (reduce) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed bottom-0 left-4 top-[124px] z-30 hidden w-4 xl:block 2xl:left-8">
      <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2" style={{ background: `${GOLD}22` }} />
      <motion.span className="absolute left-1/2 top-0 h-full w-px origin-top -translate-x-1/2" style={{ scaleY: p, background: `linear-gradient(${GOLD}00, ${GOLD})` }} />
      <motion.span
        className="absolute left-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45"
        style={{ top, background: GOLD, boxShadow: `0 0 12px 3px ${GOLD}aa` }} />

    </div>);

}
/** A thin rule with a diamond at its centre, between sections. */
export function Ornament({ dark }: {dark?: boolean;}) {
  return (
    <div aria-hidden className={`flex items-center justify-center gap-4 py-2 ${dark ? 'bg-[#1c0a24]' : 'bg-cream'}`}>
      <span className="gj-rule h-px w-24 sm:w-40" style={{ background: `linear-gradient(90deg, transparent, ${GOLD})` }} />
      <span className="gj-gem h-2.5 w-2.5 rotate-45" style={{ background: GOLD }} />
      <span className="gj-gem h-1.5 w-1.5 rotate-45 opacity-60" style={{ background: GOLD }} />
      <span className="gj-gem h-2.5 w-2.5 rotate-45" style={{ background: GOLD }} />
      <span className="gj-rule h-px w-24 sm:w-40" style={{ background: `linear-gradient(90deg, ${GOLD}, transparent)` }} />
    </div>);

}

/** Four little stars that glint on a piece when its card is hovered. */
export function Twinkles() {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 z-10">
      {[[22, 30, 0], [70, 22, 0.25], [58, 64, 0.5], [32, 72, 0.75]].map(([x, y, d], i) =>
      <svg key={i} viewBox="0 0 24 24" className="gj-star absolute h-5 w-5" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }}>
          <path d="M12 0 L14 10 L24 12 L14 14 L12 24 L10 14 L0 12 L10 10 Z" fill="#fff6dc" />
        </svg>
      )}
    </span>);

}

/** A turning gold diamond for a cursor, trailing small sparks. Pointer devices only. */
export function DiamondCursor() {
  const gem = useRef<HTMLDivElement>(null);
  const trail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let x = -100,y = -100,gx = -100,gy = -100,raf = 0,last = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const now = performance.now();
      if (now - last > 45 && trail.current) {
        last = now;
        const s = document.createElement('span');
        s.className = 'gj-spark';
        s.style.left = `${x}px`;
        s.style.top = `${y}px`;
        trail.current.appendChild(s);
        window.setTimeout(() => s.remove(), 700);
      }
      gem.current?.classList.toggle('gj-big', !!(e.target as HTMLElement).closest('a,button'));
    };
    const loop = () => {
      gx += (x - gx) * 0.22;
      gy += (y - gy) * 0.22;
      if (gem.current) gem.current.style.transform = `translate3d(${gx}px,${gy}px,0)`;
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
      <div ref={trail} aria-hidden className="pointer-events-none fixed inset-0 z-[89] hidden [@media(hover:hover)_and_(pointer:fine)]:block" />
      <div ref={gem} aria-hidden className="gj-cursor pointer-events-none fixed left-0 top-0 z-[90] hidden [@media(hover:hover)_and_(pointer:fine)]:block">
        <span />
      </div>
    </>);

}

const CSS = `
[data-giriraj] [data-gj=h] { opacity: 0; filter: blur(10px); letter-spacing: 0.06em; transition: opacity 1.1s cubic-bezier(.22,1,.36,1), filter 1.1s cubic-bezier(.22,1,.36,1), letter-spacing 1.4s cubic-bezier(.22,1,.36,1); }
[data-giriraj] [data-gj=h][data-gj-in] { opacity: 1; filter: blur(0); letter-spacing: normal;
  background: linear-gradient(100deg, currentColor 40%, ${GOLD} 50%, currentColor 60%) 0 0 / 300% 100% no-repeat; -webkit-background-clip: text; background-clip: text;
  animation: gj-sheen 2.2s 0.4s cubic-bezier(.22,1,.36,1) both; }
[data-giriraj] [data-gj=h][data-gj-in] { -webkit-text-fill-color: transparent; }
@keyframes gj-sheen { from { background-position: 100% 0; } to { background-position: 0% 0; } }
[data-giriraj] [data-gj=img] { clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); scale: 1.12; transition: clip-path 1.3s cubic-bezier(.76,0,.24,1), scale 1.8s cubic-bezier(.22,1,.36,1), transform .7s cubic-bezier(.22,1,.36,1); }
[data-giriraj] [data-gj=img][data-gj-in] { clip-path: polygon(0 0, 130% 0, 100% 100%, -30% 100%); scale: 1; }
[data-giriraj] .btn { transition: transform .35s cubic-bezier(.22,1,.36,1), background-color .3s, color .3s, border-color .3s; }
[data-giriraj] .gj-star { opacity: 0; transform: scale(0) rotate(0deg); }
[data-giriraj] .group:hover .gj-star { animation: gj-glint 1.6s ease-in-out infinite; }
@keyframes gj-glint { 0%,100% { opacity: 0; transform: scale(0) rotate(0deg); } 45% { opacity: 1; transform: scale(1) rotate(45deg); } 60% { opacity: .9; transform: scale(.7) rotate(90deg); } }
[data-giriraj] .gj-gem { animation: gj-pulse 3s ease-in-out infinite; }
@keyframes gj-pulse { 0%,100% { box-shadow: 0 0 0 0 ${GOLD}00; } 50% { box-shadow: 0 0 10px 2px ${GOLD}aa; } }
.gj-cursor { margin: -9px 0 0 -9px; }
.gj-cursor span { display: block; width: 18px; height: 18px; border: 1.5px solid ${GOLD}; transform: rotate(45deg); animation: gj-turn 6s linear infinite; transition: width .3s, height .3s, background-color .3s; }
.gj-cursor.gj-big span { width: 30px; height: 30px; margin: -6px; background: ${GOLD}33; }
@keyframes gj-turn { to { transform: rotate(405deg); } }
.gj-spark { position: fixed; width: 5px; height: 5px; margin: -2.5px; background: #fff3cf; transform: rotate(45deg); box-shadow: 0 0 6px ${GOLD}; animation: gj-fade .7s ease-out forwards; }
@keyframes gj-fade { to { opacity: 0; transform: rotate(45deg) translateY(14px) scale(.2); } }
@media (prefers-reduced-motion: reduce) { [data-giriraj] [data-gj] { opacity: 1; filter: none; clip-path: none; scale: 1; } }
`;
