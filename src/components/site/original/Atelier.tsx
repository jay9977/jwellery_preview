import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRightIcon, ArrowUpRightIcon } from 'lucide-react';
import type { CategoriesSection, FeaturedSection, HeroSection, Product } from '../../../types/content';
import { trackLead } from '../../../utils/leads';
import { useContent } from '../../../hooks/useContent';
import { hasCollections } from './Pages';
import { GoldDust } from './Wow';
import { Twinkles } from './Motion';

/*
 * The premium layer of the original design (Giriraj): same logo, palette and type,
 * but a cinematic hero, arched collections and a plum "jewel box" for the pieces —
 * the plum the photos are shot on, so card and photo read as one.
 */

const EASE = [0.22, 1, 0.36, 1] as const;
/** The jewel box: deep plum velvet, the colour every product photo sits on. */
export const PLUM = '#1c0a24';
const GOLD = '#d8b46a';

/** Full-screen photograph, the words straight on it, a slow push-in while it is shown. */
export function AtelierHero({ data }: {data: HeroSection;}) {
  const [index, setIndex] = useState(0);
  const slides = data.slides;
  const active = slides[Math.min(index, slides.length - 1)];
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);

  useEffect(() => {
    if (!data.autoplay || slides.length < 2) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % slides.length), 7000);
    return () => window.clearInterval(timer);
  }, [data.autoplay, slides.length]);
  if (!active) return null;

  return (
    <section ref={ref} id="hero" aria-label="Featured collection" className="relative h-[calc(100svh-120px)] min-h-[520px] w-full overflow-hidden bg-ink sm:min-h-[600px]">
      <motion.div style={{ y }} className="absolute inset-0">
        <AnimatePresence mode="sync">
          <motion.img
            key={active.id + active.image}
            src={active.image}
            alt={active.title}
            initial={{ opacity: 0, scale: 1.12 }}
            animate={{ opacity: 1, scale: 1.02 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 1.2 }, scale: { duration: 8, ease: 'linear' } }}
            // the model stands right of centre: keep her in frame on narrow screens
            className="absolute inset-0 h-full w-full object-cover object-[68%_center]" />

        </AnimatePresence>
      </motion.div>
      {/* reads over any photo: dark from the left and from the foot */}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/35 to-transparent" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent sm:from-ink/40" />
      <GoldDust />

      <div className="shell relative flex h-full items-end pb-16 sm:items-center sm:pb-0">
        <motion.div key={active.id} initial="hide" animate="show" className="max-w-[min(34rem,46vw)] text-cream max-sm:max-w-full">
          {active.eyebrow &&
          <motion.p variants={{ hide: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }} transition={{ duration: 0.7, ease: EASE }} className="eyebrow flex items-center gap-3" style={{ color: GOLD }}>
              <span aria-hidden className="h-px w-10" style={{ background: GOLD }} />
              {active.eyebrow}
            </motion.p>
          }
          <h1 className="display mt-6 text-[clamp(2.4rem,min(5.2vw,9vh),4.6rem)] leading-[1.05]">
            {active.title.split(' ').map((w, i) =>
            <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                <motion.span className="inline-block" variants={{ hide: { y: '110%' }, show: { y: '0%' } }} transition={{ duration: 1, delay: 0.15 + i * 0.07, ease: EASE }}>
                  {w}
                </motion.span>
                &nbsp;
              </span>
            )}
          </h1>
          <motion.p variants={{ hide: { opacity: 0 }, show: { opacity: 1 } }} transition={{ duration: 0.8, delay: 0.6 }} className="body-base mt-6 max-w-[28rem] text-cream/80">
            {active.subtitle}
          </motion.p>
          <motion.div variants={{ hide: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }} transition={{ duration: 0.7, delay: 0.8, ease: EASE }} className="mt-9 flex flex-wrap items-center gap-3">
            {active.primaryLabel &&
            <a href={active.primaryHref || '/collections'} className="btn btn-light group">
                {active.primaryLabel}
                <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </a>
            }
            {active.secondaryLabel &&
            <a href={active.secondaryHref || '/contact'} className="btn border border-cream/50 text-cream transition-colors hover:bg-cream hover:text-ink">
                {active.secondaryLabel}
              </a>
            }
          </motion.div>
        </motion.div>
      </div>

      {slides.length > 1 &&
      <div className="shell pointer-events-none absolute inset-x-0 bottom-7 flex justify-end">
          <div className="pointer-events-auto flex items-center gap-3">
            {slides.map((slide, i) =>
          <button
            key={slide.id}
            type="button"
            aria-label={`Show slide ${i + 1}`}
            aria-current={i === index}
            onClick={() => setIndex(i)}
            className="group relative h-[2px] w-12 overflow-hidden bg-cream/30">

                {i === index &&
            <motion.span key={index} className="absolute inset-y-0 left-0 w-full origin-left bg-cream" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: data.autoplay ? 7 : 0.4, ease: 'linear' }} />
            }
              </button>
          )}
          </div>
        </div>
      }
    </section>);

}

/** Collections in tall arches with a gold hairline that draws in on hover. */
export function ArchCollections({ data }: {data: CategoriesSection;}) {
  const { content } = useContent();
  const pages = hasCollections(content.sections.featured?.items ?? []);
  return (
    <section id="categories" className="section-y w-full bg-cream">
      <div className="shell">
        <Heading eyebrow={data.eyebrow} title={data.title} subtitle={data.subtitle} />
        <div className={`mt-14 grid grid-cols-2 gap-x-5 gap-y-10 sm:gap-x-7 ${data.items.length === 5 ? 'sm:grid-cols-3 lg:grid-cols-5' : 'lg:grid-cols-4'}`}>
          {data.items.map((item, i) =>
          <motion.a
            key={item.id}
            href={pages ? `/collections/${item.id}` : '#featured'}
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.8, delay: i * 0.08, ease: EASE }}
            className="group block text-center">

              <div className="relative mx-auto aspect-[4/5.4] overflow-hidden rounded-t-full" style={{ background: PLUM }}>
                <img src={item.image} alt={item.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-[1.07]" />
                <span aria-hidden className="pointer-events-none absolute inset-2 rounded-t-full border opacity-0 transition-opacity duration-700 group-hover:opacity-100" style={{ borderColor: `${GOLD}aa` }} />
              </div>
              <h3 className="display display-4 mt-5 text-ink transition-colors group-hover:text-emerald">{item.title}</h3>
              <p className="meta mt-1.5 text-ink/45">{item.caption}</p>
              <span aria-hidden className="mx-auto mt-3 block h-px w-0 transition-all duration-500 group-hover:w-12" style={{ background: GOLD }} />
            </motion.a>
          )}
        </div>
      </div>
    </section>);

}

/** A piece on plum: the photo and the card are the same velvet, the words in ivory. */
export function JewelCard({ product, index, href, onOpen, light }: {product: Product;index: number;href: string;onOpen?: () => void;light?: boolean;}) {
  const tile = useRef<HTMLDivElement>(null);
  // a gentle 3D lean toward the pointer, and a band of light that follows it
  const tilt = (e: React.PointerEvent) => {
    const el = tile.current;
    if (!el || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5,y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) scale(1.02)`;
    el.style.setProperty('--sx', `${(x + 0.5) * 100}%`);
  };
  const reset = () => {
    if (tile.current) tile.current.style.transform = '';
  };
  return (
    <motion.a
      href={href}
      onClick={(e) => {
        trackLead('quick-view', product.name, { interest: product.name });
        if (onOpen) {
          e.preventDefault();
          onOpen();
        }
      }}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay: index % 4 * 0.07, ease: EASE }}
      className="group block">

      <div
        ref={tile}
        onPointerMove={tilt}
        onPointerLeave={reset}
        className="relative aspect-[4/5] overflow-hidden shadow-[0_30px_60px_-35px_rgb(28_10_36/0.65)] transition-[transform,box-shadow] duration-500 ease-out [transform-style:preserve-3d] group-hover:shadow-[0_40px_80px_-30px_rgb(28_10_36/0.8)]"
        style={{ background: PLUM }}>
        <span aria-hidden className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100" style={{ background: 'radial-gradient(circle at var(--sx, 50%) 30%, rgb(255 236 180 / 0.28), transparent 45%)' }} />
        <Twinkles />
        <img src={product.image} alt={product.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-[1.06]" />
        <span aria-hidden className="pointer-events-none absolute inset-3 border opacity-0 transition-opacity duration-700 group-hover:opacity-100" style={{ borderColor: `${GOLD}99` }} />
        {product.badge &&
        <span className="meta absolute left-4 top-4 z-20 border px-2.5 py-1 text-[9px] backdrop-blur-sm" style={{ borderColor: `${GOLD}aa`, color: GOLD, background: `${PLUM}cc` }}>
            {product.badge}
          </span>
        }
        <span className="meta absolute inset-x-0 bottom-0 translate-y-full py-3.5 text-center text-[10px] text-cream transition-transform duration-500 group-hover:translate-y-0" style={{ background: `linear-gradient(transparent, ${PLUM})` }}>
          View piece
        </span>
      </div>
      <div className="pt-5 text-center">
        <h3 className={`display display-4 transition-colors ${light ? 'text-ink group-hover:text-emerald' : 'text-cream'}`}>{product.name}</h3>
        <p className={`meta mt-1.5 ${light ? 'text-ink/45' : 'text-cream/50'}`}>{product.metal}</p>
        <span aria-hidden className="mx-auto mt-3 block h-px w-0 transition-all duration-500 group-hover:w-10" style={{ background: GOLD }} />
      </div>
    </motion.a>);

}

/** Signature pieces in the jewel box. */
export function JewelBox({ data }: {data: FeaturedSection;}) {
  const pages = hasCollections(data.items);
  const shown = pages ? [...data.items.filter((p) => p.badge), ...data.items.filter((p) => !p.badge)].slice(0, 8) : data.items;
  return (
    <section id="featured" className="section-y w-full" style={{ background: PLUM }}>
      <div className="shell">
        <Heading eyebrow={data.eyebrow} title={data.title} subtitle={data.subtitle} light />
        <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
          {shown.map((p, i) => <JewelCard key={p.id} product={p} index={i} href={pages ? `/piece/${p.id}` : '#contact'} />)}
        </div>
        {pages && data.items.length > shown.length &&
        <div className="mt-14 flex justify-center">
            <a href="/collections" className="btn group border text-cream transition-colors hover:bg-cream hover:text-ink" style={{ borderColor: `${GOLD}88` }}>
              View all {data.items.length} pieces
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </a>
          </div>
        }
      </div>
    </section>);

}

function Heading({ eyebrow, title, subtitle, light }: {eyebrow?: string;title: string;subtitle?: string;light?: boolean;}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      {eyebrow &&
      <p className="eyebrow flex items-center justify-center gap-3" style={{ color: light ? GOLD : undefined }}>
          <span aria-hidden className="h-px w-8" style={{ background: GOLD }} />
          <span className={light ? '' : 'text-gold'}>{eyebrow}</span>
          <span aria-hidden className="h-px w-8" style={{ background: GOLD }} />
        </p>
      }
      <h2 className={`display display-2 mt-4 ${light ? 'text-cream' : 'text-ink'}`}>{title}</h2>
      {subtitle && <p className={`body-base mt-4 ${light ? 'text-cream/60' : 'text-ink/60'}`}>{subtitle}</p>}
    </div>);

}
