import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity } from
'framer-motion';
import { EASE, Eyebrow, Lotus, ProductCard, Reveal, RiseText, TONES, sized, useCatalogue, whatsappHref } from './kit';

/* ---------------------------------------------------------------- hero */

/**
 * Jewel first, then the bride: the signature piece sits in a gold arch; scrolling opens
 * the arch to the whole screen and the piece gives way to the woman wearing it.
 */
function HeroStory() {
  const { content, products, collections } = useCatalogue();
  const slide = content.sections.hero.slides[0];
  const signature = products.filter((p) => p.badge);
  // The arch is tall: a collection cover (shot in portrait) fills it better than a square product photo.
  const jewel = collections[0] ? { id: collections[0].id, name: collections[0].title, image: collections[0].image } : signature[0] ?? products[0];
  const sideA = signature[1] ?? products[1];
  const sideB = signature[2] ?? products[2];
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const check = () => setNarrow(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const open = useTransform(p, [0.04, 0.55], [0, 1], { clamp: true });
  const sideInset = narrow ? 12 : 33;
  const top = useTransform(open, [0, 1], [narrow ? 20 : 16, 0]);
  const side = useTransform(open, [0, 1], [sideInset, 0]);
  const bottom = useTransform(open, [0, 1], [narrow ? 22 : 9, 0]);
  const radius = useTransform(open, [0, 1], [narrow ? 200 : 360, 0]);
  const clip = useMotionTemplate`inset(${top}% ${side}% ${bottom}% ${side}% round ${radius}px ${radius}px 0px 0px)`;
  const jewelOpacity = useTransform(p, [0.26, 0.46], [1, 0]);
  const jewelScale = useTransform(p, [0, 0.46], [1, 1.12]);
  const modelOpacity = useTransform(p, [0.26, 0.46], [0, 1]);
  const modelScale = useTransform(p, [0.26, 1], [1.25, 1]);
  const titleOpacity = useTransform(p, [0, 0.22], [1, 0]);
  const titleY = useTransform(p, [0, 0.22], [0, -90]);
  const sidesY = useTransform(p, [0, 0.3], [0, -220]);
  const sidesOpacity = useTransform(p, [0.05, 0.25], [1, 0]);
  const outroOpacity = useTransform(p, [0.62, 0.8], [0, 1]);
  const outroY = useTransform(p, [0.62, 0.8], [60, 0]);
  const ringRotate = useTransform(p, [0, 1], [0, 140]);
  const shade = useTransform(p, [0.5, 0.8], [0, 1]);

  const words = (slide?.title || content.brand.tagline || content.brand.name).split(' ');

  return (
    <section ref={ref} className={reduce ? 'relative' : 'relative h-[280vh]'} aria-label="Introduction">
      <div className="sticky top-0 h-[100svh] overflow-hidden" style={{ background: 'radial-gradient(120% 90% at 50% 40%, #12554c 0%, #0b2f2b 38%, #2a0816 78%, #1a0510 100%)' }}>
        {/* slow-turning gold lotus rings behind the arch */}
        <motion.div style={{ rotate: ringRotate }} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" aria-hidden>
          <div className="h-[130vmin] w-[130vmin] rounded-full border border-[color-mix(in_srgb,var(--k-gold)_20%,transparent)]" />
          <div className="absolute inset-[9%] rounded-full border border-dashed border-[color-mix(in_srgb,var(--k-gold)_25%,transparent)]" />
          {Array.from({ length: 8 }).map((_, i) =>
          <div key={i} className="absolute inset-0" style={{ transform: `rotate(${i * 45}deg)` }}>
              <Lotus className="absolute left-1/2 top-0 w-10 -translate-x-1/2 text-[color-mix(in_srgb,var(--k-gold)_60%,transparent)]" strokeWidth={2} />
            </div>
          )}
        </motion.div>

        {/* the frame that opens */}
        <motion.div className="absolute inset-0" style={reduce ? undefined : { clipPath: clip }}>
          {slide?.image &&
          <motion.img src={sized(slide.image, 2000)} alt={slide.title} style={{ opacity: reduce ? 1 : modelOpacity, scale: reduce ? 1 : modelScale }} className="absolute inset-0 h-full w-full object-cover" />
          }
          {jewel && !reduce &&
          <motion.div style={{ opacity: jewelOpacity, scale: jewelScale }} className="absolute inset-0">
              <motion.img
              src={sized(jewel.image, 1400)}
              alt={jewel.name}
              initial={{ scale: 1.3, filter: 'blur(12px)' }}
              animate={{ scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: 2.2, delay: 0.2, ease: EASE }}
              className="h-full w-full object-cover" />
            </motion.div>
          }
          <motion.div style={{ opacity: shade }} className="absolute inset-0 bg-gradient-to-t from-[#1a0510]/85 via-[#1a0510]/20 to-transparent" />
        </motion.div>

        {/* side jewels that drift away as you scroll */}
        {!narrow && !reduce && [sideA, sideB].map((piece, i) => piece &&
        <motion.div
          key={piece.id}
          style={{ y: sidesY, opacity: sidesOpacity }}
          initial={{ opacity: 0, x: i ? 60 : -60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1.4, delay: 0.9 + i * 0.15, ease: EASE }}
          className={`absolute top-[34%] w-[13vw] max-w-[220px] ${i ? 'right-[8%]' : 'left-[8%]'}`}>

            <div className="k-arch-sm aspect-[3/4] overflow-hidden border border-[color-mix(in_srgb,var(--k-gold)_50%,transparent)] p-1.5">
              <img src={sized(piece.image, 500)} alt={piece.name} className="k-arch-sm h-full w-full object-cover" />
            </div>
            <p className="k-eyebrow mt-3 text-center text-[9px] text-[var(--k-gold-hi)]">{piece.name}</p>
          </motion.div>
        )}

        {/* opening title */}
        <motion.div style={reduce ? undefined : { opacity: titleOpacity, y: titleY }} className="pointer-events-none absolute inset-x-0 bottom-[6%] px-5 text-center text-[var(--k-ivory)] md:bottom-[3%]">
          {slide?.eyebrow &&
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2, duration: 1 }} className="k-eyebrow mb-4 text-[var(--k-gold-hi)]">
              {slide.eyebrow}
            </motion.p>
          }
          <h1 className="k-display text-[clamp(2.5rem,7.4vw,7.6rem)] drop-shadow-[0_10px_40px_rgb(0_0_0/0.45)]" aria-label={words.join(' ')}>
            {words.map((w, i) =>
            <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.1em] align-bottom">
                <motion.span
                className={`inline-block ${i === words.length - 1 ? 'k-italic k-gold-text pr-2' : ''}`}
                initial={{ y: '110%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 1.2, delay: 0.5 + i * 0.08, ease: EASE }}>

                  {w}
                </motion.span>
                {i < words.length - 1 && ' '}
              </span>
            )}
          </h1>
        </motion.div>

        {/* after the arch opens */}
        <motion.div style={reduce ? undefined : { opacity: outroOpacity, y: outroY }} className="absolute inset-x-0 bottom-0 px-5 pb-14 text-[var(--k-ivory)] sm:px-8 sm:pb-20">
          <div className="mx-auto flex max-w-7xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <p className="k-italic text-3xl text-[var(--k-gold-hi)] sm:text-4xl">{content.brand.tagline}</p>
              {slide?.subtitle && <p className="mt-4 text-sm leading-relaxed text-white/75 sm:text-base">{slide.subtitle}</p>}
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/collections" className="k-btn k-btn-gold">Explore collections</Link>
              <Link to="/contact" className="k-btn k-btn-line text-[var(--k-ivory)]">Book a visit</Link>
            </div>
          </div>
        </motion.div>

        {!reduce &&
        <motion.div style={{ opacity: titleOpacity }} className="absolute bottom-6 left-6 hidden items-center gap-3 text-[var(--k-ivory)] opacity-70 md:flex" aria-hidden>
            <span className="k-eyebrow text-[9px]">Scroll</span>
            <span className="relative h-10 w-px overflow-hidden bg-white/20">
              <motion.span className="absolute inset-x-0 top-0 h-1/2 bg-[var(--k-gold-hi)]" animate={{ y: ['-100%', '200%'] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }} />
            </span>
          </motion.div>
        }
      </div>
    </section>);

}

/* ---------------------------------------------------------------- marquee */

function NameBand() {
  const { collections } = useCatalogue();
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 300 });
  const skew = useTransform(velocity, [-2000, 0, 2000], [8, 0, -8], { clamp: true });
  const names = collections.map((c) => c.title);
  if (!names.length) return null;
  return (
    <div className="k-marquee-host overflow-hidden bg-[var(--k-ruby)] py-7 text-[var(--k-ivory)]">
      <motion.div style={{ skewX: skew }}>
        <div className="k-marquee" style={{ ['--k-marquee-speed' as string]: '45s' }}>
          {[...names, ...names, ...names, ...names].map((n, i) =>
          <span key={i} className="flex items-center">
              <span className={`k-display whitespace-nowrap px-8 text-[clamp(2.2rem,5vw,4.5rem)] ${i % 2 ? 'k-italic text-[var(--k-gold-hi)]' : ''}`}>{n}</span>
              <Lotus className="w-10 text-[var(--k-gold-hi)]" />
            </span>
          )}
        </div>
      </motion.div>
    </div>);

}

/* ---------------------------------------------------------------- statement */

/** The house in one paragraph; each word warms from faint to full as you read down. */
function Statement() {
  const { content } = useCatalogue();
  const text = content.footer.about || content.brand.tagline;
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  const words = text.split(' ');
  return (
    <section className="relative bg-[var(--k-ivory)] px-5 py-28 sm:px-8 sm:py-40">
      <Lotus className="mx-auto w-16 text-[var(--k-gold)]" />
      <p ref={ref} className="k-display mx-auto mt-10 max-w-5xl text-center text-[clamp(1.9rem,4.4vw,3.9rem)] leading-[1.12]">
        {words.map((w, i) => <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} italic={i % 7 === 3}>{w}</Word>)}
      </p>
      <Reveal className="mt-12 flex justify-center">
        <Link to="/heritage" className="k-btn k-btn-line on-light text-[var(--k-ruby)]">Our story</Link>
      </Reveal>
    </section>);

}
function Word({ children, progress, range, italic }: {children: string;progress: ReturnType<typeof useScroll>['scrollYProgress'];range: [number, number];italic: boolean;}) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <motion.span style={{ opacity }} className={`${italic ? 'k-italic text-[var(--k-ruby)]' : ''}`}>
      {children}{' '}
    </motion.span>);

}

/* ---------------------------------------------------------------- collections */

/** Pinned on large screens: scrolling down slides a coloured card for each collection across. */
function CollectionsRail() {
  const { collections, toneOf, inCollection } = useCatalogue();
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const reduce = useReducedMotion();
  useLayoutEffect(() => {
    const measure = () => {
      const el = track.current;
      if (!el) return;
      setDistance(window.innerWidth >= 1024 ? Math.max(0, el.scrollWidth - window.innerWidth) : 0);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [collections.length]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);
  const pinned = distance > 0 && !reduce;

  return (
    <section ref={ref} style={pinned ? { height: `calc(100vh + ${distance}px)` } : undefined} className="relative bg-[var(--k-ink)]">
      <div className={pinned ? 'sticky top-0 flex h-screen items-center overflow-hidden' : 'py-20'}>
        <motion.div ref={track} style={pinned ? { x } : undefined} className={`flex gap-6 px-5 sm:px-8 ${pinned ? '' : 'k-no-scrollbar snap-x snap-mandatory overflow-x-auto'}`}>
          <div className="flex w-[78vw] shrink-0 snap-start flex-col justify-center pr-6 text-[var(--k-ivory)] sm:w-[46vw] lg:w-[34vw]">
            <Eyebrow className="text-[var(--k-gold-hi)]">The collections</Eyebrow>
            <RiseText text="Every piece, a world of its own" className="k-display mt-6 text-[clamp(2.6rem,5vw,4.8rem)]" />
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-white/60">From the bridal trousseau to the gold you wear every day — each collection has its own colour, its own craft.</p>
            <Link to="/collections" className="k-btn k-btn-gold mt-9 self-start">See all pieces</Link>
          </div>
          {collections.map((c, i) => {
            const tone = toneOf(c.id);
            return (
              <Link
                key={c.id}
                to={`/collections/${c.id}`}
                data-cursor="view"
                className="group relative flex h-[72vh] max-h-[640px] w-[78vw] shrink-0 snap-start flex-col overflow-hidden rounded-[28px] p-6 sm:w-[46vw] lg:w-[30vw]"
                style={{ background: tone.bg, color: tone.fg }}>

                <div className="flex items-start justify-between">
                  <span className="k-display text-5xl opacity-30">{String(i + 1).padStart(2, '0')}</span>
                  <span className="k-eyebrow text-[10px] opacity-70">{inCollection(c.id).length} pieces</span>
                </div>
                <div className="relative mx-auto mt-4 w-[78%] flex-1 overflow-hidden rounded-t-[999px] border p-2" style={{ borderColor: `${tone.accent}80` }}>
                  <img src={sized(c.image, 800)} alt={c.title} loading="lazy" className="h-full w-full rounded-t-[999px] object-cover transition-transform duration-[1.6s] [transition-timing-function:var(--k-ease)] group-hover:scale-110" />
                </div>
                <div className="mt-5">
                  <h3 className="k-display text-[2.2rem] leading-none">{c.title}</h3>
                  <p className="mt-2 line-clamp-2 text-sm opacity-70">{c.caption}</p>
                </div>
                <span className="absolute bottom-6 right-6 grid h-11 w-11 place-items-center rounded-full transition-transform duration-500 group-hover:rotate-45" style={{ background: tone.accent, color: tone.bg }} aria-hidden>
                  <svg viewBox="0 0 24 24" className="h-4 w-4 -rotate-45" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </span>
              </Link>);

          })}
          <div aria-hidden className="w-[6vw] shrink-0" />
        </motion.div>
      </div>
    </section>);

}

/* ---------------------------------------------------------------- signature pieces */

function SignaturePieces() {
  const { content, collections, products } = useCatalogue();
  const [tab, setTab] = useState('all');
  const featured = content.sections.featured;
  const shown = (tab === 'all' ? products.filter((p) => p.badge).concat(products.filter((p) => !p.badge)) : products.filter((p) => p.category === tab)).slice(0, 8);
  return (
    <section className="bg-[var(--k-ivory)] px-5 py-28 sm:px-8 sm:py-36">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Eyebrow className="text-[var(--k-ruby)]">{featured.eyebrow || 'Signature pieces'}</Eyebrow>
            <RiseText text={featured.title || 'Made to be remembered'} className="k-display mt-5 max-w-2xl text-[clamp(2.5rem,5.4vw,5rem)]" />
          </div>
          <div role="tablist" aria-label="Filter by collection" className="k-no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:flex-wrap lg:justify-end lg:px-0">
            {[{ id: 'all', title: 'All' }, ...collections].map((c) =>
            <button
              key={c.id}
              role="tab"
              aria-selected={tab === c.id}
              onClick={() => setTab(c.id)}
              className={`relative shrink-0 rounded-full px-5 py-2.5 text-xs font-semibold tracking-wide transition-colors duration-300 ${tab === c.id ? 'text-[var(--k-ivory)]' : 'text-[color-mix(in_srgb,var(--k-ink)_65%,transparent)] hover:text-[var(--k-ink)]'}`}>

                {tab === c.id && <motion.span layoutId="k-tab" className="absolute inset-0 -z-0 rounded-full bg-[var(--k-wine)]" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                <span className="relative">{c.title}</span>
              </button>
            )}
          </div>
        </div>
        <motion.div layout className="mt-16 grid grid-cols-2 gap-x-4 gap-y-14 sm:gap-x-6 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {shown.map((p, i) =>
            <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.5, ease: EASE }}>
                <ProductCard product={p} index={i} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
        <div className="mt-16 flex justify-center">
          <Link to={tab === 'all' ? '/collections' : `/collections/${tab}`} className="k-btn k-btn-ruby">View the full collection</Link>
        </div>
      </div>
    </section>);

}

/* ---------------------------------------------------------------- heritage */

function HeritageTeaser() {
  const { content } = useCatalogue();
  const ed = content.sections.editorial;
  const trust = content.sections.trust;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-12%', '12%']);
  if (!ed?.visible) return null;
  return (
    <section ref={ref} className="relative overflow-hidden bg-[var(--k-emerald)] px-5 py-28 text-[#f3efe4] sm:px-8 sm:py-36">
      <Lotus className="pointer-events-none absolute -left-24 bottom-0 w-[34rem] text-[var(--k-gold)] opacity-10" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">
        <div className="relative mx-auto w-full max-w-md">
          <div className="k-arch relative aspect-[3/4] overflow-hidden border border-[color-mix(in_srgb,var(--k-gold)_50%,transparent)] p-2">
            <div className="k-arch h-full w-full overflow-hidden">
              <motion.img src={sized(ed.image, 1100)} alt={ed.title} style={{ y, scale: 1.25 }} className="h-full w-full object-cover" />
            </div>
          </div>
          <Lotus className="absolute -bottom-8 left-1/2 w-20 -translate-x-1/2 bg-[var(--k-emerald)] px-2 text-[var(--k-gold-hi)]" />
        </div>
        <div>
          <Eyebrow className="text-[var(--k-gold-hi)]">{ed.eyebrow}</Eyebrow>
          <RiseText text={ed.title} className="k-display mt-6 text-[clamp(2.4rem,4.6vw,4.4rem)]" />
          <Reveal delay={0.2}><p className="mt-7 max-w-lg leading-relaxed text-white/70">{ed.body}</p></Reveal>
          {trust?.visible && trust.items.length > 0 &&
          <ul className="mt-12 grid grid-cols-2 gap-x-8 gap-y-7 border-t border-white/10 pt-10">
              {trust.items.slice(0, 4).map((t, i) =>
            <Reveal as="li" key={t.id} delay={0.1 * i}>
                  <p className="k-italic text-2xl text-[var(--k-gold-hi)]">{t.title}</p>
                  <p className="mt-1.5 text-sm text-white/60">{t.text}</p>
                </Reveal>
            )}
            </ul>
          }
          <Link to="/heritage" className="k-btn k-btn-gold mt-12">Discover the house</Link>
        </div>
      </div>
    </section>);

}

/* ---------------------------------------------------------------- bridal */

/** A giant word filled with the bridal photograph, sliding as you pass. */
function BridalEdit() {
  const { content, collections } = useCatalogue();
  const promo = content.sections.promo;
  const bridal = collections.find((c) => /bridal/i.test(c.title));
  // A bright, warm photograph reads through the letters; a dark one turns them black.
  const image = content.sections.hero.slides[1]?.image || content.sections.editorial?.image || promo?.image || '';
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const pos = useTransform(scrollYProgress, [0, 1], ['50% 20%', '50% 80%']);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1.25, 1]);
  return (
    <section ref={ref} className="relative overflow-hidden bg-[var(--k-wine)] px-5 py-28 text-center text-[var(--k-ivory)] sm:px-8 sm:py-36">
      <Eyebrow className="justify-center text-[var(--k-gold-hi)]">The bridal edit</Eyebrow>
      <motion.h2
        aria-label="Bridal"
        style={{ backgroundImage: `url(${sized(image, 1800)})`, backgroundPosition: pos, scale, backgroundSize: '120% auto', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}
        className="k-display mx-auto mt-6 select-none text-[clamp(5.5rem,24vw,22rem)] font-bold leading-[0.82] tracking-[-0.04em] [-webkit-text-stroke:1px_rgb(241_213_149/0.35)]">

        Bridal
      </motion.h2>
      <div className="mx-auto mt-10 max-w-xl">
        <RiseText as="p" text={bridal?.caption || 'For the day you will remember forever'} className="k-italic text-[clamp(1.6rem,3vw,2.4rem)] text-[var(--k-gold-hi)]" />
        {promo?.visible && promo.title &&
        <Reveal delay={0.2}>
            <p className="mx-auto mt-6 inline-flex items-center gap-3 rounded-full border border-[color-mix(in_srgb,var(--k-gold-hi)_40%,transparent)] px-5 py-2 text-xs text-white/80">
              <span className="k-eyebrow text-[9px] text-[var(--k-gold-hi)]">{promo.eyebrow || 'Offer'}</span>
              {promo.title}
            </p>
          </Reveal>
        }
        <Reveal delay={0.3}><Link to="/bridal" className="k-btn k-btn-gold mt-10">Enter the bridal edit</Link></Reveal>
      </div>
    </section>);

}

/* ---------------------------------------------------------------- gallery */

function Gallery() {
  const { content } = useCatalogue();
  const g = content.sections.gallery;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y1 = useTransform(scrollYProgress, [0, 1], [80, -80]);
  const y2 = useTransform(scrollYProgress, [0, 1], [-60, 120]);
  const y3 = useTransform(scrollYProgress, [0, 1], [140, -40]);
  if (!g?.visible || !g.items.length) return null;
  const cols = [0, 1, 2].map((c) => g.items.filter((_, i) => i % 3 === c));
  const insta = content.footer.social?.find((s) => s.platform === 'instagram' && s.url);
  return (
    <section ref={ref} className="overflow-hidden bg-[var(--k-blush)] px-5 py-28 sm:px-8 sm:py-36">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <Eyebrow className="justify-center text-[var(--k-ruby)]">{g.eyebrow}</Eyebrow>
          <RiseText text={g.title} className="k-display mx-auto mt-5 max-w-3xl text-[clamp(2.4rem,5vw,4.6rem)]" />
          {insta &&
          <a href={insta.url} target="_blank" rel="noreferrer" className="k-link mt-5 inline-block text-sm font-semibold text-[var(--k-ruby)]">
              {g.handle || 'Follow us on Instagram'}
            </a>
          }
        </div>
        <div className="mt-16 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
          {cols.map((items, c) =>
          <motion.div key={c} style={{ y: [y1, y2, y3][c] }} className={`space-y-4 sm:space-y-6 ${c === 2 ? 'hidden sm:block' : ''}`}>
              {items.map((it, i) =>
            <figure key={it.id} className="k-shine overflow-hidden rounded-[22px]">
                  <img src={sized(it.image, 700)} alt={it.caption} loading="lazy" className={`w-full object-cover transition-transform duration-[1.4s] hover:scale-105 ${(c + i) % 2 ? 'aspect-[4/5]' : 'aspect-[3/4]'}`} />
                </figure>
            )}
            </motion.div>
          )}
        </div>
      </div>
    </section>);

}

/* ---------------------------------------------------------------- journal + visit */

function JournalTeaser() {
  const { content } = useCatalogue();
  const j = content.sections.journal;
  if (!j?.visible || !j.items.length) return null;
  return (
    <section className="bg-[var(--k-ivory)] px-5 py-28 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-end justify-between gap-6">
          <div>
            <Eyebrow className="text-[var(--k-ruby)]">{j.eyebrow}</Eyebrow>
            <RiseText text={j.title} className="k-display mt-5 text-[clamp(2.3rem,4.6vw,4.2rem)]" />
          </div>
          <Link to="/journal" className="k-link hidden shrink-0 text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--k-ruby)] sm:block">All stories →</Link>
        </div>
        <div className="mt-14 grid gap-10 md:grid-cols-3">
          {j.items.slice(0, 3).map((post, i) =>
          <Reveal key={post.id} delay={i * 0.1}>
              <Link to="/journal" className="group block" data-cursor="view">
                <div className="k-shine aspect-[4/3] overflow-hidden rounded-[22px]">
                  <img src={sized(post.image, 800)} alt={post.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.4s] group-hover:scale-105" />
                </div>
                <p className="k-eyebrow mt-5 text-[10px] text-[var(--k-ruby)]">{post.category} · {post.readTime}</p>
                <h3 className="k-display mt-3 text-2xl leading-snug">{post.title}</h3>
              </Link>
            </Reveal>
          )}
        </div>
      </div>
    </section>);

}

export function VisitBand() {
  const { content } = useCatalogue();
  const c = content.sections.contact;
  const wa = whatsappHref(c?.whatsapp || content.brand.phone, `Hello ${content.brand.name}, I would like to book a visit.`);
  return (
    <section className="relative overflow-hidden px-5 py-28 text-center sm:px-8 sm:py-36" style={{ background: `linear-gradient(135deg, ${TONES[4].bg}, ${TONES[0].bg} 60%, #2a0816)` }}>
      <div aria-hidden className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #f1d595 1px, transparent 0)', backgroundSize: '26px 26px' }} />
      <Lotus className="relative mx-auto w-20 text-[var(--k-gold-hi)]" draw />
      <RiseText text="Come and see them in person" className="k-display relative mx-auto mt-8 max-w-4xl text-[clamp(2.5rem,6vw,5.6rem)] text-[var(--k-ivory)]" />
      {c?.address && <Reveal delay={0.2}><p className="relative mx-auto mt-7 max-w-lg text-sm leading-relaxed text-white/70">{c.address}</p></Reveal>}
      <Reveal delay={0.3} className="relative mt-11 flex flex-wrap justify-center gap-3">
        <Link to="/contact" className="k-btn k-btn-gold">Book a private viewing</Link>
        {wa && <a href={wa} target="_blank" rel="noreferrer" className="k-btn k-btn-line text-[var(--k-ivory)]">WhatsApp us</a>}
      </Reveal>
    </section>);

}

export function HomePage() {
  return (
    <>
      <HeroStory />
      <NameBand />
      <Statement />
      <CollectionsRail />
      <SignaturePieces />
      <HeritageTeaser />
      <BridalEdit />
      <Gallery />
      <JournalTeaser />
      <VisitBand />
    </>);

}
