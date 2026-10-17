import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRightIcon, CheckIcon, MessageCircleIcon } from 'lucide-react';
import { useContent } from '../../../hooks/useContent';
import { trackLead } from '../../../utils/leads';
import type { FaqSection, NewsletterSection } from '../../../types/content';
import { PLUM } from './Atelier';

/* The lower half of the original design (Giriraj): FAQ and the newsletter, in the same
   jewel-box language as the rest of the page. */

const EASE = [0.22, 1, 0.36, 1] as const;
const GOLD = '#d8b46a';

function whatsapp(number: string, text: string): string {
  const d = number.replace(/\D/g, '');
  return d ? `https://wa.me/${d.length === 10 ? `91${d}` : d}?text=${encodeURIComponent(text)}` : '';
}

/** Numbered questions beside an arched piece and a direct line to the store. */
export function AtelierFaq({ data }: {data: FaqSection;}) {
  const { content } = useContent();
  const [openId, setOpenId] = useState<string | null>(data.items[0]?.id ?? null);
  const piece = content.sections.featured?.items.find((p) => p.badge) ?? content.sections.featured?.items[0];
  const wa = whatsapp(content.sections.contact?.whatsapp || content.brand.phone, `Hello ${content.brand.name.trim()}, I have a question.`);
  return (
    <section id="faq" className="section-y w-full bg-cream">
      <div className="shell grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
        <div className="lg:sticky lg:top-36 lg:self-start">
          {data.eyebrow &&
          <p className="eyebrow flex items-center gap-3 text-gold">
              <span aria-hidden className="h-px w-8" style={{ background: GOLD }} />
              {data.eyebrow}
            </p>
          }
          <h2 className="display display-2 mt-4 text-ink">{data.title}</h2>
          {piece &&
          <div className="relative mt-10 hidden aspect-[4/5] max-w-sm overflow-hidden rounded-t-full sm:block" style={{ background: PLUM }}>
              <img src={piece.image} alt={piece.name} loading="lazy" className="h-full w-full object-cover" />
              <span aria-hidden className="absolute inset-3 rounded-t-full border" style={{ borderColor: `${GOLD}77` }} />
            </div>
          }
          <div className="mt-8 max-w-sm border-l-2 pl-5" style={{ borderColor: GOLD }}>
            <p className="display display-4 text-ink">Still wondering?</p>
            <p className="body-sm mt-2 text-ink/60">Our team answers on WhatsApp within the hour, every day the store is open.</p>
            {wa &&
            <a href={wa} target="_blank" rel="noreferrer" className="btn btn-primary mt-5 inline-flex">
                <MessageCircleIcon className="h-4 w-4" />
                Ask us on WhatsApp
              </a>
            }
          </div>
        </div>

        <ol className="border-t border-ink/10">
          {data.items.map((item, i) => {
            const open = openId === item.id;
            return (
              <motion.li
                key={item.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.6, delay: i * 0.06, ease: EASE }}
                className="border-b border-ink/10">

                <button type="button" aria-expanded={open} onClick={() => setOpenId(open ? null : item.id)} className="group flex w-full items-start gap-6 py-7 text-left">
                  <span className="display w-10 shrink-0 text-2xl leading-none transition-colors" style={{ color: open ? GOLD : 'rgb(36 13 48 / 0.25)' }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className={`display display-4 flex-1 transition-colors ${open ? 'text-emerald' : 'text-ink group-hover:text-emerald'}`}>{item.question}</span>
                  <span
                    aria-hidden
                    className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full border text-lg transition-all duration-500 ${open ? 'rotate-45 text-cream' : 'text-ink/60'}`}
                    style={{ borderColor: open ? GOLD : 'rgb(36 13 48 / 0.15)', background: open ? GOLD : 'transparent' }}>

                    +
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {open &&
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: EASE }} className="overflow-hidden">
                      <p className="body-base max-w-[40rem] pb-8 pl-16 pr-12 text-ink/65">{item.answer}</p>
                    </motion.div>
                  }
                </AnimatePresence>
              </motion.li>);

          })}
        </ol>
      </div>
    </section>);

}

/** A full-width photograph of the jewellery, the sign-up on frosted glass over it. */
export function AtelierNewsletter({ data }: {data: NewsletterSection;}) {
  const { content, subscribeEmail } = useContent();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [errorText, setErrorText] = useState('Please enter a valid email address.');
  const photo = content.sections.gallery?.items[1]?.image || content.sections.promo?.image;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrorText('Please enter a valid email address.');
      setStatus('error');
      return;
    }
    setStatus('loading');
    try {
      await subscribeEmail(email);
      trackLead('newsletter', 'Newsletter signup', { email: email.trim() });
      setStatus('done');
    } catch (error) {
      setErrorText(error instanceof Error ? error.message : 'Something went wrong. Please try again.');
      setStatus('error');
    }
  }

  return (
    <section id="newsletter" className="relative w-full overflow-hidden" style={{ background: PLUM }}>
      {photo && <img src={photo} alt="" aria-hidden loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-45" />}
      <div aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(90deg, ${PLUM} 10%, ${PLUM}cc 45%, ${PLUM}55)` }} />
      <div className="shell relative py-24 sm:py-32">
        <div className="max-w-xl">
          <p className="eyebrow flex items-center gap-3" style={{ color: GOLD }}>
            <span aria-hidden className="h-px w-10" style={{ background: GOLD }} />
            The private list
          </p>
          <h2 className="display mt-5 text-[clamp(2.2rem,4.4vw,3.8rem)] leading-[1.08] text-cream">{data.title}</h2>
          <p className="body-base mt-5 text-cream/70">{data.body}</p>

          {status === 'done' ?
          <p className="mt-9 inline-flex items-center gap-2 border px-5 py-3 text-cream" style={{ borderColor: GOLD }}>
              <CheckIcon className="h-4 w-4" style={{ color: GOLD }} />
              You are on the list
            </p> :

          <form onSubmit={submit} className="mt-9 flex max-w-lg flex-col gap-3 border border-cream/20 bg-cream/10 p-2 backdrop-blur-md sm:flex-row">
              <label htmlFor="atelier-email" className="sr-only">Email address</label>
              <input
              id="atelier-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === 'error') setStatus('idle');
              }}
              placeholder="your@email.com"
              aria-invalid={status === 'error'}
              className="h-12 flex-1 bg-transparent px-4 text-sm text-cream outline-none placeholder:text-cream/45" />

              <button type="submit" disabled={status === 'loading'} className="btn btn-light group h-12 justify-center py-0 disabled:opacity-60">
                {status === 'loading' ? 'Adding…' : data.ctaLabel}
                <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </button>
            </form>
          }
          {status === 'error' && <p role="alert" className="mt-3 text-xs text-red-300">{errorText}</p>}
          {data.note && status !== 'done' && <p className="mt-4 text-xs text-cream/45">{data.note}</p>}
        </div>
      </div>
    </section>);

}
