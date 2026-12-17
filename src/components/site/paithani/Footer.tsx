import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUp, Check, Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Twitter, Youtube } from 'lucide-react';
import { useContent } from '../../../hooks/useContent';
import { trackLead } from '../../../utils/leads';
import { METALS, shopUrl } from './facets';
import { GajMark, WRAP, useCatalogue } from './kit';

const SOCIAL: Record<string, typeof Instagram> = { instagram: Instagram, facebook: Facebook, youtube: Youtube, twitter: Twitter, linkedin: Linkedin };
const GOLD = 'text-[#f3cf8e]';

/** Emblem over name, as on a shopfront. Other stores show the footer logo they uploaded. */
function Mark({ name, logo }: {name: string;logo: string;}) {
  if (/gaj\s*-?\s*laxmi/i.test(name)) {
    return (
      <span role="img" aria-label={name} className="flex w-[210px] flex-col items-center sm:w-[240px]">
        <GajMark className="w-[92px] sm:w-[104px]" />
        {/* the lettering is the store's own logo file with the emblem cropped away */}
        <span className="relative mt-6 block aspect-[332/80] w-full overflow-hidden"><img src="/gajlaxmi/logo-white.svg" alt="" className="absolute bottom-0 right-0 w-[129.9%] max-w-none" /></span>
      </span>);

  }
  return logo ? <img src={logo} alt={name} loading="lazy" className="h-24 w-auto" /> : <p className="p-display text-3xl">{name}</p>;
}

function SignUp() {
  const { subscribeEmail } = useContent();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');
  if (state === 'done') return <p role="status" className="flex min-h-[52px] items-center gap-3 text-[16px] font-semibold"><Check aria-hidden className={`h-5 w-5 ${GOLD}`} />Thank you. You are on the list.</p>;
  return (
    <form
      noValidate
      onSubmit={async (e) => {
        e.preventDefault();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Enter a full email address, like name@example.com.');
        setError('');
        setState('sending');
        try {
          await subscribeEmail(email.trim());
          trackLead('newsletter', 'Footer sign-up', { email: email.trim() });
          setState('done');
        } catch (err) {
          setError(err instanceof Error ? err.message : 'That did not go through. Please try again.');
          setState('idle');
        }
      }}>

      <label htmlFor="p-email" className="block text-[15px]">Be the first to know about new collections and offers.</label>
      <div className="mt-3 flex overflow-hidden rounded-[8px] border border-white/80 focus-within:border-white focus-within:shadow-[0_0_0_1px_#fff]">
        <input id="p-email" type="email" autoComplete="email" placeholder="Email" value={email} aria-invalid={!!error} aria-describedby={error ? 'p-email-error' : undefined} onChange={(e) => setEmail(e.target.value)} className="h-[50px] min-w-0 flex-1 bg-transparent px-4 text-[16px] text-white outline-none placeholder:text-white/85 focus-visible:!outline-none" />
        <button type="submit" aria-label="Sign up" disabled={state === 'sending'} className="grid w-[58px] place-items-center bg-white text-[var(--p-deep)] transition-colors duration-200 hover:bg-[var(--p-tint)] disabled:opacity-60"><ArrowRight className="h-5 w-5" /></button>
      </div>
      {error && <p id="p-email-error" role="alert" className="mt-2 text-[14px] font-semibold">{error}</p>}
    </form>);

}

/** Only where the shared WhatsApp and call button is absent: that one brings its own. */
function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 700);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <button type="button" aria-label="Back to top" tabIndex={show ? 0 : -1} aria-hidden={!show} onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })} className={`fixed bottom-5 right-5 z-30 grid h-12 w-12 place-items-center rounded-full border border-white/70 bg-[var(--p-deep)] text-white shadow-[0_6px_20px_rgb(60_5_12/0.35)] transition-[opacity,transform] duration-200 ${show ? '' : 'pointer-events-none translate-y-2 opacity-0'}`}>
      <ArrowUp className="h-5 w-5" />
    </button>);

}

export function Footer() {
  const { content } = useCatalogue();
  const { brand, footer, sections } = content;
  const c = sections.contact;
  const phone = c?.phone || brand.phone;
  const social = (footer.social ?? []).filter((s) => s.url && SOCIAL[s.platform]);
  const promises = sections.trust?.visible ? sections.trust.items.slice(0, 6).map((t) => ({ to: '/promises', label: t.title })) : [];
  const columns = [
  { title: 'Know us', links: [{ to: '/about', label: 'Our story' }, { to: '/journal', label: 'Jewellery guides' }, { to: '/contact', label: 'Find our store' }, { to: '/privacy', label: 'Privacy policy' }] },
  { title: 'Our promises', links: promises },
  { title: 'Customer care', links: [{ to: '/contact', label: 'Book a visit' }, { to: '/contact', label: 'Contact us' }, { to: '/gold-plan', label: 'Schemes' }, { to: '/rates', label: 'Gold rate' }, { to: '/wishlist', label: 'Your wishlist' }] },
  { title: 'Jewellery', links: [...METALS.map((m) => ({ to: shopUrl({ metal: [m.id] }), label: m.title })), { to: '/coins', label: 'Coins & Bars' }, { to: '/bridal', label: 'Bridal' }, { to: '/gifting', label: 'Gifting' }] }].
  filter((x) => x.links.length);
  const details = [
  c?.address && { Icon: MapPin, text: c.address, href: '' },
  phone && { Icon: Phone, text: phone, href: `tel:${phone.replace(/\s/g, '')}` },
  c?.email && { Icon: Mail, text: c.email, href: `mailto:${c.email}` }].
  filter((x): x is {Icon: typeof Mail;text: string;href: string;} => !!x);

  return (
    <footer className="p-on-coral bg-[linear-gradient(180deg,var(--p-dark)_0%,#7d1420_55%,#560c16_100%)] text-white">
      <div className={`${WRAP} pt-16 sm:pt-20`}>
        <div className="grid gap-x-10 gap-y-12 lg:grid-cols-[320px_1fr] xl:grid-cols-[380px_1fr]">
          <div className="flex justify-center lg:items-start"><Link to="/" aria-label={`${brand.name} home`}><Mark name={brand.name} logo={brand.footerLogo || brand.headerLogo} /></Link></div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
            {columns.map((col) =>
            <nav key={col.title} aria-label={col.title}>
                <h2 className="text-[16px] font-bold tracking-wide">{col.title}</h2>
                <ul className="mt-3 text-[15px]">
                  {col.links.map((l) => <li key={l.label}><Link to={l.to} className="inline-flex min-h-[38px] items-center"><span className="p-link">{l.label}</span></Link></li>)}
                </ul>
              </nav>
            )}
          </div>
        </div>

        <div className="mt-14 grid items-end gap-10 lg:grid-cols-[1fr_440px]">
          <div className="text-center lg:text-left">
            {social.length > 0 &&
            <>
                <p className="text-[15px] font-bold">Connect with us</p>
                <ul className="-ml-2.5 mt-2 flex justify-center gap-1 lg:justify-start">
                  {social.map((s) => {
                  const Icon = SOCIAL[s.platform];
                  return <li key={s.id}><a href={s.url} target="_blank" rel="noreferrer" aria-label={s.label} className={`grid h-11 w-11 place-items-center rounded-full transition-colors duration-200 hover:bg-white/15 ${GOLD}`}><Icon className="h-[22px] w-[22px]" strokeWidth={1.7} /></a></li>;
                })}
                </ul>
              </>
            }
            {details.length > 0 ?
            <ul className="mt-4 flex flex-wrap justify-center gap-x-8 gap-y-3 text-[15px] lg:justify-start">
                {details.map(({ Icon, text, href }) => <li key={text} className="flex items-start gap-2.5"><Icon aria-hidden className={`mt-1 h-4 w-4 shrink-0 ${GOLD}`} />{href ? <a href={href} className="p-link break-all">{text}</a> : <span className="max-w-[22rem] text-left leading-relaxed">{text}</span>}</li>)}
              </ul> :
            !social.length && <p className="mx-auto max-w-[26rem] text-[15px] leading-relaxed lg:mx-0">{footer.about}</p>
            }
          </div>
          <SignUp />
        </div>

        <p className="mt-12 border-t border-white/30 py-6 text-center text-[14px]">{footer.copyright}</p>
      </div>
      {!brand.phone?.trim() && <BackToTop />}
    </footer>);

}
