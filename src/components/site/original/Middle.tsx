import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AwardIcon, GemIcon, HeadphonesIcon, RefreshCwIcon, ShieldCheckIcon, TruckIcon } from 'lucide-react';
import type { IconKey, PromoSection, TestimonialsSection, TrustSection } from '../../../types/content';
import { PLUM } from './Atelier';

/* The middle of the original design (Giriraj): the offer, the promises and the voices. */

const EASE = [0.22, 1, 0.36, 1] as const;
const GOLD = '#d8b46a';
const ICONS: Record<IconKey, typeof GemIcon> = { gem: GemIcon, truck: TruckIcon, shield: ShieldCheckIcon, refresh: RefreshCwIcon, award: AwardIcon, headset: HeadphonesIcon };

/** Full-bleed photograph, a hollow gold figure, and the code on a ticket that copies itself. */
export function AtelierPromo({ data }: {data: PromoSection;}) {
  const [copied, setCopied] = useState(false);
  const figure = data.title.match(/\d+\s*%/)?.[0]?.replace(/\s/g, '');
  return (
    <section id="promo" className="relative w-full overflow-hidden" style={{ background: PLUM }}>
      {data.image &&
      <motion.img src={data.image} alt="" aria-hidden loading="lazy" initial={{ scale: 1.15 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 2.2, ease: EASE }} className="absolute inset-0 h-full w-full object-cover" />
      }
      <div aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(100deg, ${PLUM} 18%, ${PLUM}d9 48%, ${PLUM}33)` }} />
      <div className="shell relative grid items-center gap-8 py-24 sm:py-32 lg:grid-cols-[auto_1fr] lg:gap-14">
        {figure &&
        <p aria-hidden className="display select-none text-[clamp(5.5rem,15vw,12rem)] leading-none text-transparent" style={{ WebkitTextStroke: `1.5px ${GOLD}` }}>
            {figure}
          </p>
        }
        <div className="max-w-xl">
          {data.eyebrow &&
          <p className="eyebrow flex items-center gap-3" style={{ color: GOLD }}>
              <span aria-hidden className="h-px w-10" style={{ background: GOLD }} />
              {data.eyebrow}
            </p>
          }
          <h2 className="display mt-5 text-[clamp(2rem,3.8vw,3.4rem)] leading-[1.1] text-cream">{data.title}</h2>
          <p className="body-base mt-5 text-cream/70">{data.body}</p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            {data.ctaLabel && <a href={data.ctaHref || '/collections'} className="btn btn-light">{data.ctaLabel}</a>}
            {data.couponCode &&
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard?.writeText(data.couponCode).then(() => setCopied(true), () => undefined);
              }}
              className="border border-dashed px-6 py-3 text-left text-cream transition-colors hover:bg-cream/10"
              style={{ borderColor: GOLD }}>

                <span className="meta block text-[9px]" style={{ color: GOLD }}>{copied ? 'Copied' : 'Tap to copy'}</span>
                <span className="display text-xl tracking-[0.2em]">{data.couponCode}</span>
              </button>
            }
          </div>
        </div>
      </div>
    </section>);

}

/** One voice at a time under a large gold quotation mark, turning by itself. */
export function AtelierTestimonials({ data }: {data: TestimonialsSection;}) {
  const [i, setI] = useState(0);
  const items = data.items;
  useEffect(() => {
    if (items.length < 2) return;
    const t = window.setInterval(() => setI((v) => (v + 1) % items.length), 6500);
    return () => window.clearInterval(t);
  }, [items.length]);
  const item = items[i];
  if (!item) return null;
  return (
    <section id="testimonials" className="section-y relative w-full overflow-hidden" style={{ background: PLUM }}>
      <div aria-hidden className="absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: `radial-gradient(closest-side, ${GOLD}22, transparent)` }} />
      <div className="shell relative mx-auto max-w-4xl text-center">
        {data.eyebrow && <p className="eyebrow" style={{ color: GOLD }}>{data.eyebrow}</p>}
        <h2 className="display display-2 mt-4 text-cream">{data.title}</h2>
        <p aria-hidden className="display mt-10 text-[7rem] leading-[0.6]" style={{ color: GOLD }}>&ldquo;</p>
        <AnimatePresence mode="wait">
          <motion.figure key={item.id} initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -24, filter: 'blur(6px)' }} transition={{ duration: 0.7, ease: EASE }}>
            <blockquote className="display text-[clamp(1.4rem,2.6vw,2.3rem)] leading-[1.4] text-cream">{item.quote}</blockquote>
            <figcaption className="mt-8">
              <span className="block tracking-[0.3em]" style={{ color: GOLD }}>{'★'.repeat(Math.max(1, Math.round(item.rating || 5)))}</span>
              <span className="meta mt-3 block text-cream">{item.name}</span>
              {item.location && <span className="meta mt-1 block text-cream/50">{item.location}</span>}
            </figcaption>
          </motion.figure>
        </AnimatePresence>
        {items.length > 1 &&
        <div className="mt-10 flex justify-center gap-4">
            {items.map((t, k) =>
          <button key={t.id} type="button" aria-label={`Show review ${k + 1}`} aria-current={k === i} onClick={() => setI(k)} className="h-2.5 w-2.5 rotate-45 transition-colors" style={{ background: k === i ? GOLD : 'rgb(255 255 255 / 0.25)' }} />
          )}
          </div>
        }
      </div>
    </section>);

}

/** The promises, each in a gold diamond frame on champagne. */
export function AtelierTrust({ data }: {data: TrustSection;}) {
  return (
    <section id="trust" className="section-y w-full bg-sand">
      <div className="shell">
        <h2 className="display display-2 text-center text-ink">{data.title}</h2>
        <ul className="mt-16 grid grid-cols-2 gap-x-6 gap-y-14 lg:grid-cols-4">
          {data.items.map((t, k) => {
            const Icon = ICONS[t.icon] ?? GemIcon;
            return (
              <motion.li key={t.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: k * 0.1, ease: EASE }} className="group text-center">
                <span className="mx-auto grid h-16 w-16 rotate-45 place-items-center border transition-colors duration-500 group-hover:bg-[#d8b46a]" style={{ borderColor: GOLD }}>
                  <span className="-rotate-45 text-ink transition-colors duration-500 group-hover:text-cream"><Icon className="h-6 w-6" /></span>
                </span>
                <p className="eyebrow mt-9 text-ink">{t.title}</p>
                <p className="body-sm mx-auto mt-2 max-w-[15rem] text-ink/60">{t.text}</p>
              </motion.li>);

          })}
        </ul>
      </div>
    </section>);

}
