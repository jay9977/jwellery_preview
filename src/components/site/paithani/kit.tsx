import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Heart, ShoppingBag } from 'lucide-react';
import { useCart } from '../../../hooks/useCart';
import { trackLead } from '../../../utils/leads';
import type { Product } from '../../../types/content';
import { Reveal, sized } from '../kamala/kit';

export { Reveal, sized, useCatalogue, whatsappHref } from '../kamala/kit';

/** The page measure, shared by every section. */
export const WRAP = 'mx-auto w-full max-w-[1320px] px-4 sm:px-8';

/** Gajlaxmi's emblem, traced from the store's own logo file. */
export const EMBLEM = 'M49.86 7.97C59.77 14.37 66.37 27.43 66.37 40.41C66.37 41.25 66.33 42.08 66.28 42.91C58.90 47.32 52.95 53.79 49.99 62.13C47.02 53.74 41.01 47.25 33.58 42.83C33.52 42.03 33.49 41.22 33.49 40.41C33.49 27.47 40.02 14.42 49.86 7.97ZM91.54 84.36C91.54 107.27 72.91 123.55 50.00 123.55C27.09 123.55 8.46 107.27 8.46 84.36L8.46 44.43C14.91 44.29 21.42 45.28 27.28 47.79C34.60 50.87 40.83 56.43 44.00 63.72C45.99 68.15 46.78 73.02 46.75 77.88C46.75 78.31 46.74 79.18 46.72 79.61C46.55 84.97 43.74 90.13 39.50 93.59C32.37 99.42 20.64 96.63 18.13 87.68C17.29 84.89 17.39 81.90 18.57 78.90C20.74 73.39 26.33 70.39 31.78 72.04C33.54 72.57 35.08 73.58 36.17 74.99C36.17 74.99 36.75 75.69 37.26 76.87C37.69 77.85 37.90 78.92 37.90 80.05C37.90 82.06 37.18 83.90 35.98 85.34C35.82 85.53 36.05 85.79 36.26 85.66C38.58 84.24 40.22 81.44 40.20 78.69C39.81 70.77 30.10 66.28 22.57 69.29C21.17 69.85 18.27 71.44 15.79 75.18C13.43 78.74 13.31 82.99 13.31 82.99C13.03 88.69 15.52 94.59 20.68 98.54C26.94 103.33 36.52 103.13 42.77 98.33C46.15 95.76 48.48 92.43 49.99 88.72C51.50 92.43 53.83 95.76 57.21 98.33C63.46 103.13 73.04 103.33 79.31 98.54C84.46 94.59 86.95 88.69 86.67 82.99C86.67 82.99 86.55 78.74 84.19 75.18C81.71 71.44 78.82 69.85 77.41 69.29C69.88 66.28 60.18 70.77 59.79 78.69C59.76 81.44 61.40 84.24 63.72 85.66C63.94 85.79 64.16 85.53 64.00 85.34C62.81 83.90 62.09 82.06 62.09 80.05C62.09 78.92 62.30 77.85 62.72 76.87C63.23 75.69 63.81 74.99 63.81 74.99C64.90 73.58 66.43 72.52 68.20 72.04C73.61 70.26 79.60 73.26 81.41 78.90C82.37 81.69 82.41 84.84 81.58 87.63C79.07 96.58 67.61 99.42 60.48 93.59C56.24 90.13 53.44 84.97 53.26 79.61C53.25 79.18 53.24 78.31 53.24 77.88C53.21 73.02 53.99 68.15 55.98 63.72C59.15 56.43 65.38 50.87 72.71 47.79C78.57 45.28 85.08 44.28 91.54 44.43L91.54 84.36ZM0.00 35.98L0.00 84.36C0.00 111.93 22.43 134.36 50.00 134.36C77.57 134.36 100.00 111.93 100.00 84.36L100.00 35.98L91.54 35.98C86.19 36.01 80.78 36.91 75.67 38.61C73.48 22.31 63.70 8.31 49.87 0.00C36.15 8.38 26.48 22.36 24.30 38.60C19.20 36.91 13.79 36.01 8.46 35.98L0.00 35.98Z';
export function GajMark({ className = '' }: {className?: string;}) {
  return <svg viewBox="0 0 100 134.4" fillRule="evenodd" fill="currentColor" aria-hidden className={className}><path d={EMBLEM} /></svg>;
}

/** Section title on the left, a way onward on the right. */
export function Heading({ title, to, label = 'View all' }: {title: string;to?: string;label?: string;}) {
  return (
    <div className="mb-6 flex items-center justify-between gap-4 sm:mb-8">
      <h2 className="p-display p-h2">{title}</h2>
      {to &&
      <Link to={to} className="group inline-flex min-h-[44px] shrink-0 items-center gap-1.5 text-[15px] font-semibold text-[var(--p-deep)]">
          {label}<ChevronRight aria-hidden className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
        </Link>
      }
    </div>);

}

/** A row that slides by whole pages with arrows, and by touch on phones. */
export function Slider({ children, label }: {children: React.ReactNode;label: string;}) {
  const box = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    read();
    el.addEventListener('scroll', read, { passive: true });
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', read);
      ro.disconnect();
    };
  }, []);
  const go = (d: number) => box.current?.scrollBy({ left: d * box.current.clientWidth * 0.9, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const arrow = 'absolute top-[38%] z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-[var(--p-line)] bg-white text-[var(--p-deep)] shadow-[0_4px_16px_rgb(90_10_20/0.14)] transition-opacity duration-200 disabled:pointer-events-none disabled:opacity-0 lg:grid';
  return (
    <div className="relative">
      <button type="button" aria-label="Back" disabled={edge.start} onClick={() => go(-1)} className={`${arrow} -left-5`}><ChevronLeft className="h-5 w-5" /></button>
      <div ref={box} tabIndex={0} role="group" aria-label={label} className="p-no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 sm:mx-0 sm:scroll-px-0 sm:gap-5 sm:px-0">{children}</div>
      <button type="button" aria-label="More" disabled={edge.end} onClick={() => go(1)} className={`${arrow} -right-5`}><ChevronRight className="h-5 w-5" /></button>
    </div>);

}

export function HeartButton({ product, className = '' }: {product: Product;className?: string;}) {
  const { wishlist, toggleWishlist } = useCart();
  const on = wishlist.includes(product.id);
  return (
    <button type="button" aria-pressed={on} aria-label={on ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`} onClick={() => toggleWishlist(product.id)} className={`p-heart grid h-11 w-11 place-items-center text-[var(--p-deep)] ${className}`}>
      <span className="grid h-9 w-9 place-items-center rounded-full bg-white/90"><Heart className="h-[19px] w-[19px]" strokeWidth={1.7} fill={on ? 'currentColor' : 'none'} /></span>
    </button>);

}

/** One piece in a grid or row: photo, ribbon, heart, name, price, and straight into the bag. */
export function ProductCard({ product }: {product: Product;}) {
  const { addItem } = useCart();
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[10px] border border-[var(--p-line)] bg-white transition-shadow duration-200 hover:shadow-[0_8px_28px_rgb(90_10_20/0.10)]">
      <Link to={`/piece/${product.id}`} className="block" onClick={() => trackLead('quick-view', product.name, { interest: product.name })}>
        <div className="aspect-square overflow-hidden bg-[#fdf6f6]">
          <img src={sized(product.image, 700)} alt="" loading="lazy" className="p-card-photo h-full w-full object-cover" />
        </div>
        <h3 className="line-clamp-2 min-h-[2.9em] px-3 pt-3 text-[14px] leading-[1.45] sm:px-4 sm:text-[15px]">{product.name}</h3>
      </Link>
      {product.badge && <span className="p-ribbon absolute left-0 top-3 bg-[var(--p-deep)] py-1 pl-3 pr-5 text-[12px] font-semibold text-white">{product.badge}</span>}
      <HeartButton product={product} className="absolute right-0.5 top-0.5" />
      <div className="mt-auto flex items-center justify-between gap-2 pb-2 pl-3 pr-1 sm:pl-4 sm:pr-1.5">
        <p className="whitespace-nowrap text-[13px] font-semibold text-[var(--p-deep)] sm:text-[15px]">{product.price || 'Price on request'}{product.compareAt && <s className="ml-2 text-[13px] font-normal text-[var(--p-ink)] opacity-65">{product.compareAt}</s>}</p>
        <button type="button" aria-label={`Add ${product.name} to bag`} onClick={() => addItem(product)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[var(--p-ink)] transition-colors duration-200 hover:bg-[var(--p-tint)] hover:text-[var(--p-deep)]"><ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.6} /></button>
      </div>
    </article>);

}

export function ProductRow({ products, label }: {products: Product[];label: string;}) {
  return (
    <Slider label={label}>
      {products.map((p) => <div key={p.id} className="w-[44vw] shrink-0 snap-start sm:w-[calc((100%-2*1.25rem)/3)] lg:w-[calc((100%-3*1.25rem)/4)] xl:w-[calc((100%-4*1.25rem)/5)]"><ProductCard product={p} /></div>)}
    </Slider>);

}

export function Grid({ products }: {products: Product[];}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
      {products.map((p, i) => <Reveal key={p.id} y={14} delay={i % 4 * 0.04}><ProductCard product={p} /></Reveal>)}
    </div>);

}

/** "22K gold: 11,710" lines from the admin panel, as rows. Empty until the store fills them in. */
export function readRates(text: string | undefined): [string, string][] {
  return (text ?? '').split('\n').map((l) => l.split(':')).filter((r) => r.length >= 2 && r[1].trim()).map(([k, ...v]) => [k.trim(), v.join(':').trim()]);
}
