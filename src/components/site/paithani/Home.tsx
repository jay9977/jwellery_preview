import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Award, ChevronLeft, ChevronRight, Gem, Headset, Pause, Play, RefreshCw, ShieldCheck, Truck } from 'lucide-react';
import type { IconKey } from '../../../types/content';
import { GajMark, Heading, ProductRow, Reveal, WRAP, sized, useCatalogue } from './kit';
import { Schemes } from './Schemes';

const SLIDE_MS = 6500;
const inside = (href: string | undefined, or: string) => href?.startsWith('/') ? href : or;

/* ---------------------------------------------------------------- banners */

/** Reads the empty right side of a banner, so its words are always dark on light or light on dark. */
function useTone(src: string): {color: string;light: boolean;} {
  const [tone, setTone] = useState({ color: '#f5e9dd', light: true });
  useEffect(() => {
    let gone = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (gone) return;
      try {
        const c = document.createElement('canvas');
        c.width = c.height = 1;
        const g = c.getContext('2d');
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        g?.drawImage(img, w * 0.66, h * 0.2, w * 0.28, h * 0.5, 0, 0, 1, 1);
        const [r, gr, b] = g?.getImageData(0, 0, 1, 1).data ?? [0, 0, 0];
        setTone({ color: `rgb(${r} ${gr} ${b})`, light: r * 0.3 + gr * 0.59 + b * 0.11 > 142 });
      } catch {
        /* pixels not readable: the default, dark words on ivory, still works */}
    };
    img.src = src;
    return () => {
      gone = true;
    };
  }, [src]);
  return tone;
}

/** Jewellery on the left of each photo, the words on its right. On phones the words move below. */
function Banners() {
  const { content } = useCatalogue();
  const slides = content.sections.hero.slides.filter((s) => s.image);
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);
  const [hover, setHover] = useState(false);
  const now = slides[i % Math.max(1, slides.length)];
  const tone = useTone(now ? sized(now.image, 2400) : '');
  const many = slides.length > 1;
  useEffect(() => {
    if (!many || held || hover || reduce) return;
    const t = window.setTimeout(() => setI((v) => (v + 1) % slides.length), SLIDE_MS);
    return () => window.clearTimeout(t);
  }, [many, held, hover, reduce, i, slides.length]);
  useEffect(() => {
    slides.forEach((s) => {
      new Image().src = sized(s.image, 2400);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once is enough to warm the cache
  }, []);
  if (!now) return null;
  const step = (d: number) => setI((v) => (v + d + slides.length) % slides.length);
  const arrow = 'absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white text-[var(--p-deep)] shadow-[0_4px_16px_rgb(90_10_20/0.18)] lg:grid';

  return (
    <section aria-label="Highlights">
      <div>
        <div className="relative overflow-hidden" style={{ background: tone.color, color: tone.light ? 'var(--p-ink)' : '#fff' }} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
          <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[2.75/1] sm:max-h-[max(380px,calc(100svh-190px))] sm:w-full">
            <AnimatePresence initial={false}>
              <motion.img key={now.id} src={sized(now.image, 2400)} alt="" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.7 }} className="absolute inset-0 h-full w-full object-cover object-[11%_center] sm:object-left" />
            </AnimatePresence>
          </div>
          <div className="px-5 pb-6 pt-5 text-center sm:absolute sm:inset-y-0 sm:right-0 sm:flex sm:w-[43%] sm:flex-col sm:items-start sm:justify-center sm:p-0 sm:pr-[7%] sm:text-left">
            <motion.div key={now.id} initial={reduce ? false : { opacity: 0, transform: 'translateY(14px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }} transition={{ duration: 0.5, delay: 0.15, ease: [0.23, 1, 0.32, 1] }}>
              <h2 className="p-display text-[clamp(1.75rem,3.5vw,3.3rem)] !leading-[1.08]">{now.title}</h2>
              <p className="mx-auto mt-3 max-w-[26rem] text-balance text-[15px] leading-relaxed sm:mx-0 lg:text-[17px]">{now.subtitle}</p>
              <Link to={inside(now.primaryHref, '/collections')} className={`p-btn mt-5 lg:mt-7 ${tone.light ? 'p-btn-solid' : 'p-btn-white'}`}>{now.primaryLabel || 'Shop now'}</Link>
            </motion.div>
          </div>
          {many &&
          <>
              <button type="button" aria-label="Previous banner" onClick={() => step(-1)} className={`${arrow} left-4`}><ChevronLeft className="h-5 w-5" /></button>
              <button type="button" aria-label="Next banner" onClick={() => step(1)} className={`${arrow} right-4`}><ChevronRight className="h-5 w-5" /></button>
            </>
          }
        </div>
        {many &&
        <div className="mt-1 flex items-center justify-center">
            {slides.map((s, n) => <button key={s.id} type="button" aria-label={`Banner ${n + 1} of ${slides.length}`} aria-current={n === i} onClick={() => setI(n)} className="grid h-11 place-items-center px-1"><span className={`block h-2 rounded-full transition-[width,background-color] duration-300 ${n === i ? 'w-8 bg-[var(--p-deep)]' : 'w-2 bg-[#e3c9ca]'}`} /></button>)}
            {!reduce && <button type="button" aria-label={held ? 'Play banners' : 'Pause banners'} onClick={() => setHeld((v) => !v)} className="grid h-11 w-11 place-items-center text-[var(--p-deep)]">{held ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}</button>}
          </div>
        }
      </div>
    </section>);

}

/* ---------------------------------------------------------------- categories */

/** A jharokha: the scalloped window of an Indian palace front, in a 100 x 134 box. */
const WINDOW = 'M0 128 V48 A14 14 0 0 1 10 27 A15 15 0 0 1 28 11 C38 10 46 7 50 0 C54 7 62 10 72 11 A15 15 0 0 1 90 27 A14 14 0 0 1 100 48 V128 Q100 134 94 134 H6 Q0 134 0 128 Z';

/** Each category is a window onto someone wearing it, with one real piece set in a medallion on the sill. */
function Categories() {
  const { content, collections: every, inCollection } = useCatalogue();
  // one row of windows; the rest are in the menu and under View all
  const collections = every.slice(0, 7);
  return (
    <section className="pb-16 pt-8 sm:pb-24 sm:pt-10">
      <div className={WRAP}>
        <Heading title={content.sections.categories.title} to="/collections" />
        <ul className="p-no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-5 overflow-x-auto px-4 pb-2 pt-3 sm:mx-0 sm:gap-7 sm:px-1 lg:grid lg:overflow-visible xl:gap-9" style={{ gridTemplateColumns: `repeat(${collections.length}, minmax(0, 1fr))` }}>
          {collections.map((c) => {
            const piece = inCollection(c.id)[0];
            return (
              <li key={c.id} className="w-[38vw] shrink-0 snap-start sm:w-[160px] lg:w-auto">
                <Link to={`/collections/${c.id}`} className="group block text-center">
                  <span className="relative block">
                    <svg viewBox="-5 -6 110 145" aria-hidden className="block w-full overflow-visible">
                      <defs><clipPath id={`p-win-${c.id}`}><path d={WINDOW} /></clipPath></defs>
                      <g clipPath={`url(#p-win-${c.id})`}>
                        <rect width="100" height="134" fill="var(--p-tint)" />
                        <image href={sized(c.image, 700)} width="100" height="134" preserveAspectRatio="xMidYMid slice" className="p-zoom [transform-box:fill-box] [transform-origin:50%_50%]" />
                      </g>
                      {/* the window frame: faint at rest, drawn round in coral when pointed at */}
                      <g transform="translate(-4 -5.4) scale(1.08)" fill="none">
                        <path d={WINDOW} stroke="#eec3b4" strokeWidth={0.7} />
                        <path d={WINDOW} pathLength={1} stroke="var(--p-coral)" strokeWidth={1.1} className="p-frame" />
                      </g>
                    </svg>
                    {piece &&
                    <span className="p-medal absolute bottom-0 left-1/2 block aspect-square w-[46%] overflow-hidden rounded-full border-[3px] border-white bg-white shadow-[0_6px_18px_rgb(90_10_20/0.20),0_0_0_1px_#eec3b4]">
                        <img src={sized(piece.image, 300)} alt="" className="h-full w-full scale-[1.18] object-cover" />
                      </span>
                    }
                  </span>
                  <span className="p-display mt-[26%] block text-[1.1rem] transition-colors duration-200 group-hover:text-[var(--p-deep)] sm:text-[1.2rem]">{c.title}</span>
                </Link>
              </li>);

          })}
        </ul>
      </div>
    </section>);

}

/* ---------------------------------------------------------------- new arrivals */

/** Pieces with a badge, such as "New", set in the admin. */
function NewArrivals() {
  const { products } = useCatalogue();
  const fresh = products.filter((p) => p.badge).slice(0, 12);
  if (!fresh.length) return null;
  return (
    <section className="bg-[var(--p-tint)] py-14 sm:py-20">
      <div className={WRAP}><Heading title="New arrivals" to="/collections?sort=new" /><ProductRow products={fresh} label="New arrivals" /></div>
    </section>);

}

/* ---------------------------------------------------------------- bride */

function Bride() {
  const { content } = useCatalogue();
  const p = content.sections.promo;
  if (!p?.visible || !p.image) return null;
  return (
    <section className="py-14 sm:py-20">
      <div className={WRAP}>
        <div className="p-on-coral relative overflow-hidden rounded-[14px] bg-[#1d1512] text-white">
          <img src={sized(p.image, 2000)} alt="" loading="lazy" className="aspect-[5/4] w-full object-cover object-[50%_15%] sm:aspect-[1.72/1] sm:w-[64%]" />
          <div aria-hidden className="absolute inset-y-0 left-[38%] hidden w-[27%] bg-gradient-to-r from-transparent to-[#1d1512] sm:block" />
          <div className="p-6 sm:absolute sm:inset-y-0 sm:right-0 sm:flex sm:w-[37%] sm:flex-col sm:items-start sm:justify-center sm:p-0 sm:pr-10">
            <h2 className="p-display text-[clamp(1.7rem,3vw,2.8rem)]">{p.title}</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-white/90 lg:text-[17px]">{p.body}</p>
            <Link to={inside(p.ctaHref, '/bridal')} className="p-btn p-btn-white mt-6">{p.ctaLabel || 'See bridal jewellery'}</Link>
          </div>
        </div>
      </div>
    </section>);

}

/* ---------------------------------------------------------------- coins */

function CoinBanner() {
  return (
    <section className="relative overflow-hidden bg-[#fbdfdf]">
      <img src="/gajlaxmi/store/banner-coins.webp" alt="Gold coins carrying the Gajlaxmi emblem" loading="lazy" className="aspect-[4/3] w-full object-cover object-[16%_center] sm:aspect-[3.1/1] sm:object-center" />
      <div className="px-5 pb-8 pt-5 text-center sm:absolute sm:inset-y-0 sm:right-0 sm:flex sm:w-[43%] sm:flex-col sm:items-start sm:justify-center sm:p-0 sm:pr-[7%] sm:text-left">
        <h2 className="p-display text-[clamp(1.7rem,3.2vw,3rem)]">Give gold they can keep</h2>
        <p className="mt-3 text-[15px] leading-relaxed lg:text-[17px]">Coins and bars for Dhanteras, weddings and a new baby.</p>
        <Link to="/coins" className="p-btn p-btn-solid mt-6">Ask about coins</Link>
      </div>
    </section>);

}

/* ---------------------------------------------------------------- promises */

const ICONS: Record<IconKey, typeof Gem> = { gem: Gem, truck: Truck, shield: ShieldCheck, refresh: RefreshCw, award: Award, headset: Headset };

/** The store's promises, from the "Why shop with us" section in the admin: a full band on the front page, cards on their own page. */
export function Promises({ titled = true }: {titled?: boolean;}) {
  const { content } = useCatalogue();
  const t = content.sections.trust;
  if (!t?.visible || !t.items.length) return null;
  if (!titled) {
    return (
      <section className="pt-12 sm:pt-16">
        <ul className={`${WRAP} grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3`}>
          {t.items.map((x) => {
            const Icon = ICONS[x.icon] ?? Gem;
            return (
              <li key={x.id} className="rounded-[14px] border border-[var(--p-line)] p-7">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-[#fde4e4] text-[var(--p-deep)]"><Icon aria-hidden className="h-7 w-7" strokeWidth={1.3} /></span>
                <h2 className="p-display mt-5 text-[1.35rem]">{x.title}</h2>
                <p className="mt-2 text-[15.5px] leading-relaxed">{x.text}</p>
              </li>);

          })}
        </ul>
      </section>);

  }
  return (
    <section className="bg-[var(--p-tint)] py-16 sm:py-20">
      <div className={WRAP}>
        <div className="text-center">
          <GajMark className="mx-auto w-11 text-[var(--p-coral)]" />
          <h2 className="p-display p-h2 mt-5">{t.title}</h2>
        </div>
        <ul className="mt-10 flex flex-wrap justify-center gap-y-10 lg:mt-12 lg:flex-nowrap lg:divide-x lg:divide-[var(--p-line)]">
          {t.items.slice(0, 6).map((x) => {
            const Icon = ICONS[x.icon] ?? Gem;
            return (
              <li key={x.id} className="group w-1/2 px-3 text-center md:w-1/3 lg:w-auto lg:flex-1 lg:px-6">
                <span className="mx-auto grid h-[84px] w-[84px] place-items-center rounded-full border border-[#eec3b4] bg-white text-[var(--p-deep)] transition-colors duration-300 group-hover:border-[var(--p-deep)] group-hover:bg-[var(--p-deep)] group-hover:text-white"><Icon aria-hidden className="h-9 w-9" strokeWidth={1.1} /></span>
                <h3 className="p-display mt-5 text-[1.2rem]">{x.title}</h3>
                <p className="mx-auto mt-2 max-w-[15rem] text-[14.5px] leading-relaxed">{x.text}</p>
              </li>);

          })}
        </ul>
        <p className="mt-10 text-center"><Link to="/promises" className="p-btn p-btn-line">Read our promises</Link></p>
      </div>
    </section>);

}

/* ---------------------------------------------------------------- story, guides */

function Story() {
  const { content } = useCatalogue();
  const e = content.sections.editorial;
  if (!e?.visible) return null;
  return (
    <section className="py-14 sm:py-20">
      <div className={`${WRAP} grid items-center gap-8 md:grid-cols-2 md:gap-16`}>
        <Reveal y={16}><img src={sized(e.image, 1100)} alt="" loading="lazy" className="aspect-[5/4] w-full rounded-[14px] object-cover object-[50%_25%]" /></Reveal>
        <div>
          <h2 className="p-display p-h2">{e.title}</h2>
          <p className="mt-4 max-w-[34rem] text-[16px] leading-[1.8]">{e.body}</p>
          <Link to="/about" className="p-btn p-btn-line mt-7">Read our story</Link>
        </div>
      </div>
    </section>);

}

function Guides() {
  const { content } = useCatalogue();
  const j = content.sections.journal;
  if (!j?.visible || !j.items.length) return null;
  return (
    <section className="py-14 sm:py-20">
      <div className={WRAP}>
        <Heading title={j.title} to="/journal" />
        <div className="grid gap-5 md:grid-cols-3">
          {j.items.slice(0, 3).map((post) =>
          <Link key={post.id} to="/journal" className="group overflow-hidden rounded-[12px] border border-[var(--p-line)]">
              <span className="block aspect-[16/10] overflow-hidden"><img src={sized(post.image, 800)} alt="" loading="lazy" className="p-zoom h-full w-full object-cover object-[50%_30%]" /></span>
              <span className="block p-5"><span className="block text-[17px] font-bold leading-snug">{post.title}</span><span className="mt-2 line-clamp-2 block text-[15px] leading-relaxed">{post.excerpt}</span></span>
            </Link>
          )}
        </div>
      </div>
    </section>);

}

export function HomePage() {
  const { content } = useCatalogue();
  return (
    <>
      <h1 className="sr-only">{content.brand.name}: {content.brand.tagline}</h1>
      <Banners />
      <Categories />
      <NewArrivals />
      <Bride />
      <CoinBanner />
      <Story />
      <Schemes />
      <Guides />
      <Promises />
    </>);

}
