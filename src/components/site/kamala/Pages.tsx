import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { useCart } from '../../../hooks/useCart';
import { trackLead } from '../../../utils/leads';
import { Contact } from '../Contact';
import { EASE, Eyebrow, Lotus, PageHero, ProductCard, Reveal, RiseText, TONES, sized, useCatalogue, whatsappHref } from './kit';
import { VisitBand } from './Home';

/* ---------------------------------------------------------------- all pieces */

export function CollectionsPage() {
  const { collections, products, toneOf } = useCatalogue();
  const [filter, setFilter] = useState('all');
  const shown = filter === 'all' ? products : products.filter((p) => p.category === filter);
  return (
    <>
      <PageHero eyebrow="The collections" title="Every piece in the house" intro={`${products.length} pieces across ${collections.length} collections — each one can be seen in store or on a video call.`} tone={TONES[0]} image={collections[0]?.image} />
      {/* collection tiles */}
      <section className="bg-[var(--k-ivory)] px-5 pt-20 sm:px-8">
        <div className="k-no-scrollbar mx-auto flex max-w-7xl gap-4 overflow-x-auto pb-2 lg:grid lg:grid-cols-6 lg:overflow-visible">
          {collections.map((c, i) => {
            const tone = toneOf(c.id);
            return (
              <Reveal key={c.id} delay={i * 0.06} className="w-40 shrink-0 lg:w-auto">
                <Link to={`/collections/${c.id}`} className="group block text-center" data-cursor="view">
                  <div className="k-arch-sm relative aspect-[3/4] overflow-hidden p-1.5" style={{ background: tone.bg }}>
                    <img src={sized(c.image, 500)} alt={c.title} loading="lazy" className="k-arch-sm h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-110" />
                  </div>
                  <p className="k-display mt-3 text-lg leading-tight">{c.title}</p>
                </Link>
              </Reveal>);

          })}
        </div>
      </section>
      <section className="bg-[var(--k-ivory)] px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="sticky top-20 z-20 -mx-5 mb-12 flex items-center gap-2 overflow-x-auto bg-[color-mix(in_srgb,var(--k-ivory)_90%,transparent)] px-5 py-4 backdrop-blur k-no-scrollbar sm:mx-0 sm:px-0">
            {[{ id: 'all', title: 'All' }, ...collections].map((c) =>
            <button
              key={c.id}
              type="button"
              aria-pressed={filter === c.id}
              onClick={() => setFilter(c.id)}
              className={`shrink-0 rounded-full border px-5 py-2.5 text-xs font-semibold transition-colors duration-300 ${filter === c.id ? 'border-[var(--k-wine)] bg-[var(--k-wine)] text-[var(--k-ivory)]' : 'border-[color-mix(in_srgb,var(--k-ink)_15%,transparent)] hover:border-[color-mix(in_srgb,var(--k-ink)_40%,transparent)]'}`}>

                {c.title}
              </button>
            )}
            <span className="ml-auto shrink-0 pl-4 text-xs text-[color-mix(in_srgb,var(--k-ink)_50%,transparent)]">{shown.length} pieces</span>
          </div>
          <motion.div layout className="grid grid-cols-2 gap-x-4 gap-y-14 sm:gap-x-6 lg:grid-cols-4">
            <AnimatePresence mode="popLayout">
              {shown.map((p, i) =>
              <motion.div key={p.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
                  <ProductCard product={p} index={i} />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>
      <VisitBand />
    </>);

}

/* ---------------------------------------------------------------- one collection */

export function CollectionPage() {
  const { id = '' } = useParams();
  const { collections, inCollection, toneOf } = useCatalogue();
  const index = collections.findIndex((c) => c.id === id);
  const c = collections[index];
  if (!c) return <NotFound />;
  const tone = toneOf(c.id);
  const pieces = inCollection(c.id);
  const next = collections[(index + 1) % collections.length];
  return (
    <>
      <section className="relative overflow-hidden pt-20" style={{ background: tone.bg, color: tone.fg }}>
        <div className="mx-auto grid max-w-7xl items-end gap-10 px-5 pb-16 pt-16 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:pb-0">
          <div className="pb-6 lg:pb-24">
            <Link to="/collections" className="k-eyebrow text-[10px] opacity-70 hover:opacity-100">← All collections</Link>
            <p className="k-display mt-10 text-6xl opacity-25">{String(index + 1).padStart(2, '0')}</p>
            <RiseText as="h1" text={c.title} className="k-display mt-2 text-[clamp(3.2rem,9vw,8rem)]" />
            <Reveal delay={0.25}><p className="k-italic mt-6 max-w-md text-2xl" style={{ color: tone.accent }}>{c.caption}</p></Reveal>
            <Reveal delay={0.35}><p className="mt-6 text-sm opacity-60">{pieces.length} pieces · Price on request · Visit or video call</p></Reveal>
          </div>
          <motion.div
            initial={{ clipPath: 'inset(100% 0 0 0 round 999px 999px 0 0)' }}
            animate={{ clipPath: 'inset(0% 0 0 0 round 999px 999px 0 0)' }}
            transition={{ duration: 1.4, ease: [0.76, 0, 0.24, 1] }}
            className="mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-t-[999px] border-x border-t p-2"
            style={{ borderColor: `${tone.accent}80` }}>

            <img src={sized(c.image, 1000)} alt={c.title} className="h-full w-full rounded-t-[999px] object-cover" />
          </motion.div>
        </div>
      </section>
      <section className="bg-[var(--k-ivory)] px-5 py-24 sm:px-8">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-14 sm:gap-x-6 lg:grid-cols-3">
          {pieces.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
        {pieces.length === 0 && <p className="text-center text-[color-mix(in_srgb,var(--k-ink)_60%,transparent)]">New pieces are being added to this collection.</p>}
      </section>
      {next && next.id !== c.id &&
      <Link to={`/collections/${next.id}`} data-cursor="view" className="group relative block overflow-hidden px-5 py-24 text-center sm:px-8" style={{ background: toneOf(next.id).bg, color: toneOf(next.id).fg }}>
          <p className="k-eyebrow opacity-70">Next collection</p>
          <p className="k-display mt-5 text-[clamp(3rem,8vw,7rem)] transition-transform duration-700 group-hover:scale-105">{next.title}</p>
        </Link>
      }
    </>);

}

/* ---------------------------------------------------------------- one piece */

/** Follows the pointer and magnifies that part of the photo. */
function ZoomImage({ src, alt }: {src: string;alt: string;}) {
  const [zoom, setZoom] = useState<{x: number;y: number;} | null>(null);
  return (
    <div
      className="k-arch relative aspect-[4/5] cursor-zoom-in overflow-hidden bg-[var(--k-silk)]"
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return;
        const r = e.currentTarget.getBoundingClientRect();
        setZoom({ x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100 });
      }}
      onPointerLeave={() => setZoom(null)}>

      <motion.img
        src={sized(src, 1600)}
        alt={alt}
        initial={{ opacity: 0, scale: 1.08 }}
        animate={{ opacity: 1, scale: zoom ? 1.9 : 1 }}
        transition={{ duration: zoom ? 0.35 : 0.9, ease: EASE }}
        style={{ transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : '50% 50%' }}
        className="h-full w-full object-cover" />

    </div>);

}

export function PiecePage() {
  const { id = '' } = useParams();
  const { content, products, collectionOf, toneOf, inCollection } = useCatalogue();
  const cart = useCart();
  const p = products.find((x) => x.id === id);
  const specs = useMemo(() => (p?.specs ?? '').split('\n').map((l) => l.split(':')).filter((r) => r.length >= 2).map(([k, ...v]) => [k.trim(), v.join(':').trim()]), [p?.specs]);
  if (!p) return <NotFound />;
  const collection = collectionOf(p);
  const tone = toneOf(p.category);
  const related = (p.category ? inCollection(p.category) : products).filter((x) => x.id !== p.id).slice(0, 4);
  const number = content.sections.contact?.whatsapp || content.brand.phone;
  const wa = whatsappHref(number, `Hello ${content.brand.name}, I am interested in the ${p.name} (${p.metal}). Please share the price and availability.`);
  const badges = (content.sections.featured.trustBadges || '').split(/[\n,]/).map((s) => s.trim()).filter(Boolean);

  return (
    <>
      <section className="bg-[var(--k-ivory)] px-5 pb-24 pt-32 sm:px-8 sm:pt-36">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
          <Reveal y={20}>
            <ZoomImage src={p.image} alt={p.name} />
          </Reveal>
          <div className="lg:sticky lg:top-28 lg:self-start">
            <nav aria-label="Breadcrumb" className="text-xs text-[color-mix(in_srgb,var(--k-ink)_50%,transparent)]">
              <Link to="/collections" className="k-link">Collections</Link>
              {collection && <> / <Link to={`/collections/${collection.id}`} className="k-link">{collection.title}</Link></>}
            </nav>
            {p.badge && <span className="mt-6 inline-block rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em]" style={{ background: tone.bg, color: tone.accent }}>{p.badge}</span>}
            <RiseText as="h1" text={p.name} className="k-display mt-5 text-[clamp(2.6rem,5vw,4.4rem)]" />
            <p className="mt-3 text-[color-mix(in_srgb,var(--k-ink)_65%,transparent)]">{p.metal}</p>
            <p className="k-italic mt-6 text-3xl text-[var(--k-ruby)]">{p.price || 'Price on request'}</p>
            {p.compareAt && <p className="text-sm text-[color-mix(in_srgb,var(--k-ink)_45%,transparent)] line-through">{p.compareAt}</p>}

            {specs.length > 0 &&
            <dl className="mt-9 divide-y divide-[color-mix(in_srgb,var(--k-ink)_10%,transparent)] border-y border-[color-mix(in_srgb,var(--k-ink)_10%,transparent)]">
                {specs.map(([k, v]) =>
              <div key={k} className="flex justify-between gap-6 py-3.5 text-sm">
                    <dt className="text-[color-mix(in_srgb,var(--k-ink)_55%,transparent)]">{k}</dt>
                    <dd className="text-right font-medium">{v}</dd>
                  </div>
              )}
              </dl>
            }

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              {wa &&
              <a href={wa} target="_blank" rel="noreferrer" onClick={() => trackLead('enquiry', p.name, { interest: p.name })} className="k-btn k-btn-ruby justify-center">
                  Enquire on WhatsApp
                </a>
              }
              <button type="button" onClick={() => {cart.addItem(p);trackLead('enquiry', `Added ${p.name} to enquiry list`, { interest: p.name });}} className="k-btn k-btn-line on-light justify-center text-[var(--k-wine)]">
                Add to enquiry list
              </button>
            </div>
            <Link to="/contact" className="k-link mt-6 inline-block text-sm font-semibold text-[var(--k-ruby)]">Book a private viewing →</Link>

            {badges.length > 0 &&
            <ul className="mt-10 grid grid-cols-2 gap-3 text-xs text-[color-mix(in_srgb,var(--k-ink)_65%,transparent)]">
                {badges.map((b) =>
              <li key={b} className="flex items-center gap-2"><Lotus className="w-5 shrink-0 text-[var(--k-gold)]" strokeWidth={3} />{b}</li>
              )}
              </ul>
            }
          </div>
        </div>
      </section>
      {related.length > 0 &&
      <section className="bg-[var(--k-silk)] px-5 py-24 sm:px-8">
          <div className="mx-auto max-w-7xl">
            <Eyebrow className="text-[var(--k-ruby)]">You may also love</Eyebrow>
            <RiseText text={collection ? `More from ${collection.title}` : 'More pieces'} className="k-display mt-5 text-[clamp(2.2rem,4vw,3.6rem)]" />
            <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-14 sm:gap-x-6 lg:grid-cols-4">
              {related.map((r, i) => <ProductCard key={r.id} product={r} index={i} />)}
            </div>
          </div>
        </section>
      }
    </>);

}

/* ---------------------------------------------------------------- bridal */

export function BridalPage() {
  const { content, collections, products, inCollection } = useCatalogue();
  const slides = content.sections.hero.slides;
  const promo = content.sections.promo;
  const bridalCollection = collections.find((c) => /bridal/i.test(c.title)) ?? collections[0];
  const bridalId = bridalCollection?.id;
  const bridal = bridalId ? inCollection(bridalId) : [];
  const more = products.filter((p) => p.badge && p.category !== bridalId).slice(0, 4);
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '25%']);
  const image = slides[1]?.image || slides[0]?.image || promo?.image;
  return (
    <>
      <section ref={ref} className="relative h-[100svh] min-h-[560px] overflow-hidden bg-[var(--k-wine)] text-[var(--k-ivory)]">
        {image && <motion.img src={sized(image, 2000)} alt="" aria-hidden style={{ y, scale: 1.15 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.6 }} className="absolute inset-0 h-full w-full object-cover" />}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#2a0816] via-[#2a0816]/40 to-[#2a0816]/30" />
        <div className="relative flex h-full flex-col items-center justify-end px-5 pb-20 text-center">
          <Lotus draw className="w-16 text-[var(--k-gold-hi)]" />
          <p className="k-eyebrow mt-6 text-[var(--k-gold-hi)]">The bridal edit</p>
          <RiseText as="h1" text={bridalCollection?.caption || 'For the day you will remember forever'} className="k-display mt-5 max-w-5xl text-[clamp(2.6rem,6.5vw,6.2rem)]" />
        </div>
      </section>
      <section className="bg-[var(--k-ivory)] px-5 py-24 sm:px-8 sm:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <Eyebrow className="text-[var(--k-ruby)]">The trousseau</Eyebrow>
              <RiseText text="Sets made for the mandap" className="k-display mt-5 text-[clamp(2.4rem,4.6vw,4.2rem)]" />
              <p className="mt-6 max-w-sm leading-relaxed text-[color-mix(in_srgb,var(--k-ink)_65%,transparent)]">Come with your family, your outfit and your ideas. We will sit with you, show you every piece, and make changes to suit you.</p>
              <Link to="/contact" className="k-btn k-btn-ruby mt-10">Book a bridal appointment</Link>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-14 sm:gap-x-6">
              {bridal.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        </div>
      </section>
      {more.length > 0 &&
      <section className="bg-[var(--k-blush)] px-5 py-24 sm:px-8">
          <div className="mx-auto max-w-7xl">
            <Eyebrow className="text-[var(--k-ruby)]">To complete the look</Eyebrow>
            <RiseText text="Pieces brides pair with their set" className="k-display mt-5 text-[clamp(2.2rem,4vw,3.6rem)]" />
            <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-14 sm:gap-x-6 lg:grid-cols-4">
              {more.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        </section>
      }
      <VisitBand />
    </>);

}

/* ---------------------------------------------------------------- heritage */

export function HeritagePage() {
  const { content } = useCatalogue();
  const ed = content.sections.editorial;
  const trust = content.sections.trust;
  const faq = content.sections.faq;
  const [open, setOpen] = useState<string | null>(faq?.items[0]?.id ?? null);
  return (
    <>
      <PageHero eyebrow={ed?.eyebrow || 'Our story'} title={ed?.title || content.brand.name} intro={content.footer.about} tone={TONES[1]} image={ed?.image} />
      <section className="bg-[var(--k-ivory)] px-5 py-24 sm:px-8 sm:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">
          <Reveal>
            <div className="k-arch mx-auto aspect-[3/4] w-full max-w-md overflow-hidden border border-[var(--k-gold)] p-2">
              <img src={sized(ed?.image ?? '', 1000)} alt="" className="k-arch h-full w-full object-cover" />
            </div>
          </Reveal>
          <div>
            <p className="k-italic text-3xl text-[var(--k-ruby)]">{content.brand.tagline}</p>
            <Reveal delay={0.1}><p className="mt-7 text-lg leading-relaxed text-[color-mix(in_srgb,var(--k-ink)_75%,transparent)]">{ed?.body}</p></Reveal>
          </div>
        </div>
      </section>
      {trust?.visible && trust.items.length > 0 &&
      <section className="bg-[var(--k-wine)] px-5 py-24 text-[var(--k-ivory)] sm:px-8 sm:py-32">
          <div className="mx-auto max-w-7xl">
            <RiseText text={trust.title} className="k-display max-w-3xl text-[clamp(2.4rem,4.6vw,4.2rem)]" />
            <div className="mt-16 grid gap-px overflow-hidden rounded-[24px] bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
              {trust.items.map((t, i) =>
            <Reveal key={t.id} delay={i * 0.08} className="bg-[var(--k-wine)] p-8">
                  <span className="k-display text-5xl text-[color-mix(in_srgb,var(--k-gold-hi)_40%,transparent)]">{String(i + 1).padStart(2, '0')}</span>
                  <p className="k-display mt-6 text-2xl">{t.title}</p>
                  <p className="mt-3 text-sm leading-relaxed text-white/60">{t.text}</p>
                </Reveal>
            )}
            </div>
          </div>
        </section>
      }
      {faq?.visible && faq.items.length > 0 &&
      <section className="bg-[var(--k-ivory)] px-5 py-24 sm:px-8 sm:py-32">
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <Eyebrow className="text-[var(--k-ruby)]">{faq.eyebrow}</Eyebrow>
              <RiseText text={faq.title} className="k-display mt-5 text-[clamp(2.2rem,4vw,3.6rem)]" />
            </div>
            <ul className="divide-y divide-[color-mix(in_srgb,var(--k-ink)_10%,transparent)] border-y border-[color-mix(in_srgb,var(--k-ink)_10%,transparent)]">
              {faq.items.map((q) =>
            <li key={q.id}>
                  <button type="button" aria-expanded={open === q.id} onClick={() => setOpen(open === q.id ? null : q.id)} className="flex w-full items-center justify-between gap-6 py-6 text-left">
                    <span className="k-display text-xl sm:text-2xl">{q.question}</span>
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[color-mix(in_srgb,var(--k-ink)_15%,transparent)] transition-transform duration-500 ${open === q.id ? 'rotate-45 border-[var(--k-ruby)] bg-[var(--k-ruby)] text-white' : ''}`} aria-hidden>+</span>
                  </button>
                  <AnimatePresence initial={false}>
                    {open === q.id &&
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease: EASE }} className="overflow-hidden">
                        <p className="pb-6 pr-12 leading-relaxed text-[color-mix(in_srgb,var(--k-ink)_65%,transparent)]">{q.answer}</p>
                      </motion.div>
                }
                  </AnimatePresence>
                </li>
            )}
            </ul>
          </div>
        </section>
      }
      <VisitBand />
    </>);

}

/* ---------------------------------------------------------------- journal */

export function JournalPage() {
  const { content } = useCatalogue();
  const j = content.sections.journal;
  const [lead, ...rest] = j?.items ?? [];
  return (
    <>
      <PageHero eyebrow={j?.eyebrow || 'Journal'} title={j?.title || 'Stories from the house'} intro={j?.subtitle} tone={TONES[3]} image={lead?.image} />
      <section className="bg-[var(--k-ivory)] px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-7xl">
          {lead &&
          <Reveal>
              <article className="grid items-center gap-10 lg:grid-cols-2">
                <div className="k-shine aspect-[4/3] overflow-hidden rounded-[28px]"><img src={sized(lead.image, 1200)} alt={lead.title} className="h-full w-full object-cover" /></div>
                <div>
                  <p className="k-eyebrow text-[10px] text-[var(--k-ruby)]">{lead.category} · {lead.date} · {lead.readTime}</p>
                  <h2 className="k-display mt-5 text-[clamp(2.2rem,4vw,3.6rem)]">{lead.title}</h2>
                  <p className="mt-5 leading-relaxed text-[color-mix(in_srgb,var(--k-ink)_65%,transparent)]">{lead.excerpt}</p>
                </div>
              </article>
            </Reveal>
          }
          <div className="mt-20 grid gap-12 md:grid-cols-2">
            {rest.map((post, i) =>
            <Reveal key={post.id} delay={i * 0.1}>
                <article>
                  <div className="k-shine aspect-[16/10] overflow-hidden rounded-[22px]"><img src={sized(post.image, 900)} alt={post.title} loading="lazy" className="h-full w-full object-cover" /></div>
                  <p className="k-eyebrow mt-6 text-[10px] text-[var(--k-ruby)]">{post.category} · {post.readTime}</p>
                  <h3 className="k-display mt-3 text-3xl">{post.title}</h3>
                  <p className="mt-3 leading-relaxed text-[color-mix(in_srgb,var(--k-ink)_65%,transparent)]">{post.excerpt}</p>
                </article>
              </Reveal>
            )}
          </div>
        </div>
      </section>
      <VisitBand />
    </>);

}

/* ---------------------------------------------------------------- contact */

export function ContactPage() {
  const { content } = useCatalogue();
  const c = content.sections.contact;
  const map = c?.mapEmbedUrl || (c?.address ? `https://www.google.com/maps?q=${encodeURIComponent(c.address)}&output=embed` : '');
  return (
    <>
      <PageHero eyebrow="Visit the house" title="We would love to meet you" intro={c?.subtitle} tone={TONES[4]} />
      {/* The shared contact block keeps every enquiry flowing into the leads desk. */}
      {c && <div className="kamala-contact"><Contact data={{ ...c, mapEmbedUrl: '' }} /></div>}
      {map &&
      <section className="bg-[var(--k-ivory)] px-5 pb-24 sm:px-8">
          <div className="mx-auto max-w-7xl overflow-hidden rounded-[28px] border border-[color-mix(in_srgb,var(--k-ink)_10%,transparent)]">
            <iframe title={`Map to ${content.brand.name}`} src={map} loading="lazy" className="h-[420px] w-full grayscale-[0.3]" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        </section>
      }
    </>);

}

export function NotFound() {
  const navigate = useNavigate();
  return (
    <section className="flex min-h-[80vh] flex-col items-center justify-center bg-[var(--k-ivory)] px-5 pt-24 text-center">
      <Lotus draw className="w-20 text-[var(--k-gold)]" />
      <h1 className="k-display mt-8 text-5xl">This page has moved</h1>
      <p className="mt-4 text-[color-mix(in_srgb,var(--k-ink)_60%,transparent)]">The piece or page you were looking for is not here any more.</p>
      <div className="mt-10 flex gap-3">
        <button type="button" onClick={() => navigate(-1)} className="k-btn k-btn-line on-light text-[var(--k-wine)]">Go back</button>
        <Link to="/collections" className="k-btn k-btn-ruby">See the collections</Link>
      </div>
    </section>);

}
