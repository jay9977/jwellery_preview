import { useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { useContent } from '../../../hooks/useContent';
import { trackLead } from '../../../utils/leads';
import type { CategoryItem, Product } from '../../../types/content';

export const EASE = [0.22, 1, 0.36, 1] as const;

/** Each collection wears its own colour, so the site is never one tone. */
export const TONES = [
{ bg: '#4a0d24', fg: '#fbf5ec', accent: '#e7c27d' }, // wine
{ bg: '#0f1a33', fg: '#f2f4fa', accent: '#e7c27d' }, // midnight navy
{ bg: '#6b4513', fg: '#fbf1de', accent: '#f3cf86' }, // turmeric bronze
{ bg: '#2b2f38', fg: '#f1f2f5', accent: '#dfe3ea' }, // platinum charcoal
{ bg: '#97295a', fg: '#fff4f7', accent: '#f6d38e' }, // ruby
{ bg: '#efc3cf', fg: '#3a0a1c', accent: '#97295a' } // lotus
];
export type Tone = (typeof TONES)[number];

/** A sized copy of an Unsplash photo; other URLs pass through untouched. */
export function sized(url: string, width: number): string {
  if (!url || !url.includes('images.unsplash.com')) return url;
  const w = Number(url.match(/[?&]w=(\d+)/)?.[1]);
  const h = Number(url.match(/[?&]h=(\d+)/)?.[1]);
  let out = w ? url.replace(/([?&])w=\d+/, `$1w=${width}`) : `${url}${url.includes('?') ? '&' : '?'}w=${width}`;
  // A cropped photo (w and h) keeps its shape, so its focal point stays where it was set.
  if (w && h) out = out.replace(/([?&])h=\d+/, `$1h=${Math.round(h * width / w)}`);
  return out;
}

/** The site's catalogue, grouped the way every page needs it. */
export function useCatalogue() {
  const { content } = useContent();
  return useMemo(() => {
    const collections = content.sections.categories?.items ?? [];
    const products = content.sections.featured?.items ?? [];
    const toneOf = (id?: string): Tone => {
      const i = collections.findIndex((c) => c.id === id);
      return TONES[(i < 0 ? 0 : i) % TONES.length];
    };
    const inCollection = (id: string) => products.filter((p) => p.category === id);
    const collectionOf = (p: Product): CategoryItem | undefined => collections.find((c) => c.id === p.category);
    return { content, collections, products, toneOf, inCollection, collectionOf };
  }, [content]);
}

/** wa.me link with a prefilled message, or '' when the store has no WhatsApp number. */
export function whatsappHref(number: string, text: string): string {
  const digits = number.replace(/\D/g, '');
  if (!digits) return '';
  const full = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${full}?text=${encodeURIComponent(text)}`;
}

/** The lotus Laxmi sits on — drawn as strokes so it can be traced in. */
export function Lotus({ className = '', draw = false, delay = 0, strokeWidth = 1.2 }: {className?: string;draw?: boolean;delay?: number;strokeWidth?: number;}) {
  const paths = [
  'M50 8 C63 27 63 47 50 62 C37 47 37 27 50 8 Z',
  'M50 62 C41 50 31 40 21 27 C36 31 46 43 50 62 Z',
  'M50 62 C59 50 69 40 79 27 C64 31 54 43 50 62 Z',
  'M50 65 C33 61 17 53 6 40 C23 40 40 48 50 65 Z',
  'M50 65 C67 61 83 53 94 40 C77 40 60 48 50 65 Z',
  'M22 70 Q50 79 78 70',
  'M32 76 Q50 82 68 76'];

  return (
    <svg viewBox="0 0 100 84" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      {paths.map((d, i) =>
      <motion.path
        key={d}
        d={d}
        initial={draw ? { pathLength: 0, opacity: 0 } : false}
        animate={draw ? { pathLength: 1, opacity: 1 } : undefined}
        transition={{ duration: 1.1, delay: delay + i * 0.09, ease: EASE }} />

      )}
    </svg>);

}

/** Fades and lifts content in the first time it scrolls into view. */
export function Reveal({ children, delay = 0, y = 34, className = '', as = 'div' }: {children: React.ReactNode;delay?: number;y?: number;className?: string;as?: 'div' | 'li' | 'section';}) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 1, delay, ease: EASE }}>

      {children}
    </Tag>);

}

/** A headline whose words rise out of a mask, one after another. */
export function RiseText({ text, className = '', delay = 0, as = 'h2' }: {text: string;className?: string;delay?: number;as?: 'h1' | 'h2' | 'p';}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reduce = useReducedMotion();
  const Tag = as;
  const words = text.split(' ');
  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {words.map((w, i) =>
      <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <motion.span
          className="inline-block"
          initial={reduce ? false : { y: '110%' }}
          animate={inView ? { y: '0%' } : undefined}
          transition={{ duration: 1.05, delay: delay + i * 0.06, ease: EASE }}>

            {w}
          </motion.span>
          {i < words.length - 1 && ' '}
        </span>
      )}
    </Tag>);

}

/** Eyebrow with a short gold rule, used above every section title. */
export function Eyebrow({ children, className = '' }: {children: React.ReactNode;className?: string;}) {
  return (
    <p className={`k-eyebrow flex items-center gap-3 ${className}`}>
      <span aria-hidden className="h-px w-8 bg-current opacity-60" />
      {children}
    </p>);

}

/** One piece in a grid: photo on silk, light sweep on hover, enquire straight from the card. */
export function ProductCard({ product, index = 0 }: {product: Product;index?: number;}) {
  const { collectionOf, toneOf } = useCatalogue();
  const collection = collectionOf(product);
  const tone = toneOf(product.category);
  return (
    <Reveal delay={(index % 4) * 0.08} className="group">
      <Link to={`/piece/${product.id}`} data-cursor="view" className="block" onClick={() => trackLead('quick-view', product.name, { interest: product.name })}>
        <div className="k-shine relative aspect-[4/5] overflow-hidden rounded-t-[160px] bg-[var(--k-silk)]">
          <img
            src={sized(product.image, 700)}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-[1.4s] [transition-timing-function:var(--k-ease)] group-hover:scale-[1.07]" />

          <span aria-hidden className="absolute inset-0 rounded-t-[160px] ring-1 ring-inset ring-[color-mix(in_srgb,var(--k-gold)_0%,transparent)] transition-[box-shadow] duration-700 group-hover:ring-[color-mix(in_srgb,var(--k-gold)_70%,transparent)]" />
          {product.badge &&
          <span className="absolute left-4 top-[22%] rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em]" style={{ background: tone.bg, color: tone.accent }}>
              {product.badge}
            </span>
          }
        </div>
        <div className="mt-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            {collection && <p className="k-eyebrow text-[10px]" style={{ color: tone.bg === '#efc3cf' ? '#97295a' : tone.bg }}>{collection.title}</p>}
            <h3 className="k-display mt-2 text-[1.1rem] leading-tight sm:text-[1.3rem]">{product.name}</h3>
            <p className="mt-1.5 text-sm text-[color-mix(in_srgb,var(--k-ink)_60%,transparent)]">{product.metal}</p>
          </div>
          <span aria-hidden className="mt-1 hidden h-10 w-10 shrink-0 sm:grid place-items-center rounded-full border border-[color-mix(in_srgb,var(--k-ink)_15%,transparent)] transition-all duration-500 group-hover:border-[var(--k-ruby)] group-hover:bg-[var(--k-ruby)] group-hover:text-white">
            <svg viewBox="0 0 24 24" className="h-4 w-4 -rotate-45 transition-transform duration-500 group-hover:rotate-0" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </span>
        </div>
        <p className="mt-2 text-sm font-medium text-[var(--k-ruby)]">{product.price || 'Price on request'}</p>
      </Link>
    </Reveal>);

}

/** The dark title band at the top of every inner page. */
export function PageHero({ eyebrow, title, intro, tone = TONES[0], image }: {eyebrow: string;title: string;intro?: string;tone?: Tone;image?: string;}) {
  return (
    <section className="relative overflow-hidden pb-16 pt-32 sm:pb-20 sm:pt-40" style={{ background: tone.bg, color: tone.fg }}>
      {image &&
      <motion.img
        src={sized(image, 1800)}
        alt=""
        aria-hidden
        initial={{ scale: 1.15, opacity: 0 }}
        animate={{ scale: 1, opacity: 0.28 }}
        transition={{ duration: 1.8, ease: EASE }}
        className="absolute inset-0 h-full w-full object-cover mix-blend-luminosity" />

      }
      <div aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${tone.bg}cc, ${tone.bg})` }} />
      <Lotus className="pointer-events-none absolute -right-16 top-10 w-[26rem] opacity-[0.12] sm:right-10" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <Eyebrow className="opacity-80">{eyebrow}</Eyebrow>
        <RiseText as="h1" text={title} className="k-display mt-6 max-w-4xl k-h1" />
        {intro && <Reveal delay={0.3}><p className="mt-7 max-w-xl text-base leading-relaxed opacity-75">{intro}</p></Reveal>}
      </div>
    </section>);

}
