import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CalendarDays, ChevronDown, Coins, Heart, MapPin, Menu, Minus, Phone, Plus, Search, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../../../hooks/useCart';
import { trackLead } from '../../../utils/leads';
import { COINS, MegaPanel, useMetals } from './Mega';
import { metalOf, readChoice, shopUrl } from './facets';
import { WRAP, readRates, sized, useCatalogue, whatsappHref } from './kit';

/** Beside the metals in the bar. The rest is one tap away in the footer and the phone menu. */
const BAR = [
{ to: '/bridal', label: 'Bridal' },
{ to: '/gifting', label: 'Gifting' },
{ to: '/gold-plan', label: 'Schemes' }];

const CARE = [{ to: '/coins', label: 'Coins & Bars' }, ...BAR, { to: '/about', label: 'Gajlaxmi & You' }, { to: '/promises', label: 'Our Promises' }, { to: '/rates', label: 'Gold rate' }, { to: '/journal', label: 'Jewellery guides' }];

/* ---------------------------------------------------------------- search */

function SearchBox({ className = '' }: {className?: string;}) {
  const { collections, products } = useCatalogue();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(0);
  const box = useRef<HTMLFormElement>(null);

  // the prompt names a different collection every few seconds
  useEffect(() => {
    if (collections.length < 2) return;
    const t = window.setInterval(() => setHint((i) => (i + 1) % collections.length), 3200);
    return () => window.clearInterval(t);
  }, [collections.length]);
  useEffect(() => {
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, []);
  useEffect(() => setOpen(false), [pathname]);

  const term = q.trim().toLowerCase();
  const groups = collections.filter((c) => term && c.title.toLowerCase().includes(term)).slice(0, 3);
  const pieces = products.filter((p) => term && ` ${p.name.toLowerCase()}`.includes(` ${term}`)).slice(0, 5);
  const placeholder = collections[hint] ? `Search for ${collections[hint].title.toLowerCase()}` : 'What are you looking for today?';

  return (
    <form
      ref={box}
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (!term) return;
        setOpen(false);
        navigate(`/search?q=${encodeURIComponent(q.trim())}`);
      }}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
      className={`relative ${className}`}>

      <input
        type="search"
        aria-label="Search jewellery"
        value={q}
        placeholder={placeholder}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        className="h-12 w-full rounded-none border-0 border-b border-white/80 bg-transparent pl-1 pr-12 text-[16px] font-medium text-white outline-none transition-colors duration-200 placeholder:text-white focus:border-white focus-visible:!outline-none focus:shadow-[0_1px_0_#fff] lg:text-[18px] [&::-webkit-search-cancel-button]:hidden" />

      <button type="submit" aria-label="Search" className="absolute right-0 top-0.5 grid h-11 w-11 place-items-center text-white"><Search className="h-[22px] w-[22px]" strokeWidth={1.8} /></button>
      {open && term &&
      <div className="absolute inset-x-0 top-[calc(100%+8px)] z-30 overflow-hidden rounded-[12px] border border-[var(--p-line)] bg-white text-[var(--p-ink)] shadow-[0_18px_50px_rgb(90_10_20/0.16)]">
          {groups.map((c) => <Link key={c.id} to={`/collections/${c.id}`} className="flex min-h-[44px] items-center gap-3 px-5 text-[15px] font-semibold hover:bg-[var(--p-tint)]">All {c.title.toLowerCase()}</Link>)}
          {pieces.map((p) =>
        <Link key={p.id} to={`/piece/${p.id}`} className="flex items-center gap-3 px-5 py-2 text-[15px] hover:bg-[var(--p-tint)]">
              <img src={sized(p.image, 120)} alt="" className="h-11 w-11 rounded-md object-cover" />{p.name}
            </Link>
        )}
          {!groups.length && !pieces.length && <p className="px-5 py-4 text-[15px]">Nothing matches “{q.trim()}”. Try “necklace” or “ring”.</p>}
        </div>
      }
    </form>);

}

/* ---------------------------------------------------------------- header */

function Count({ n }: {n: number;}) {
  return n > 0 ? <span className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-white px-1 text-[11px] font-bold leading-none text-[var(--p-deep)]">{n}</span> : null;
}

/** A coral strip for the practical things, then logo, search and bag, then every way into the shop. */
export function Header() {
  const { content, collections, products } = useCatalogue();
  const { brand, announcement } = content;
  const { pathname, key: visit } = useLocation();
  const [params] = useSearchParams();
  const metals = useMetals();
  const { wishlist, count, openCart } = useCart();
  const reduce = useReducedMotion();
  const [mega, setMega] = useState('');
  const [menu, setMenu] = useState(false);
  const wait = useRef<number>();
  const rates = readRates(brand.metalRates);

  useEffect(() => {
    window.clearTimeout(wait.current);
    setMega('');
    setMenu(false);
  }, [visit]);
  useEffect(() => {
    document.documentElement.style.overflow = menu ? 'hidden' : '';
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setMenu(false);
      setMega('');
    };
    window.addEventListener('keydown', key);
    return () => {
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', key);
    };
  }, [menu]);
  /** Opens one metal's panel, or closes it with ''. The small delays forgive a passing pointer. */
  const hold = (metal: string) => {
    window.clearTimeout(wait.current);
    wait.current = window.setTimeout(() => setMega(metal), metal ? 90 : 180);
  };
  const shopping = pathname.startsWith('/collections') ? readChoice(params).metal : null;
  const tab = 'inline-flex items-center border-b-2 pt-0.5 transition-colors duration-200';
  const lit = (on: boolean) => on ? 'border-[var(--p-deep)] text-[var(--p-deep)]' : 'border-transparent hover:text-[var(--p-deep)]';

  const icon = 'relative grid h-11 w-11 place-items-center rounded-full transition-colors duration-200 hover:bg-white/15';
  const strip = 'inline-flex min-h-[40px] items-center gap-2 px-4 first:pl-0 last:pr-0';
  const logo =
  <Link to="/" aria-label={`${brand.name} home`} className="shrink-0">
      {brand.headerLogo ? <img src={brand.headerLogo} alt={brand.name} className="h-9 w-auto sm:h-12 lg:h-[58px]" /> : <span className="p-display text-2xl text-white">{brand.name}</span>}
    </Link>;


  return (
    <>
      {/* the strip scrolls away; everything below it stays */}
      <div className="p-on-coral bg-[var(--p-dark)] text-[13px] font-medium text-white">
        <div className={`${WRAP} flex min-h-[40px] items-center justify-center md:justify-between`}>
          <p className="truncate py-2">{announcement?.visible && announcement.message ? announcement.message : brand.tagline}</p>
          <nav aria-label="Store" className="hidden divide-x divide-white/35 md:flex">
            <Link to="/contact" className={strip}><MapPin className="h-4 w-4" aria-hidden />Find our store</Link>
            <Link to="/contact" className={strip}><CalendarDays className="h-4 w-4" aria-hidden />Book a visit</Link>
            <Link to="/rates" className={strip}><Coins className="h-4 w-4" aria-hidden />Gold rate</Link>
          </nav>
        </div>
      </div>

      <header className="sticky top-0 z-40 bg-white shadow-[0_4px_14px_rgb(90_10_20/0.07)]" onMouseLeave={() => hold('')}>
        <div className="p-on-coral bg-[linear-gradient(100deg,var(--p-coral)_0%,var(--p-deep)_55%,var(--p-dark)_100%)] text-white">
        <div className={`${WRAP} flex h-[64px] items-center gap-2 lg:h-[88px] lg:gap-10`}>
          <button type="button" aria-label="Open menu" aria-expanded={menu} onClick={() => setMenu(true)} className={`${icon} -ml-2 lg:hidden`}><Menu className="h-6 w-6" strokeWidth={1.7} /></button>
          {logo}
          <SearchBox className="mx-auto hidden w-full max-w-[470px] lg:block" />
          <div className="ml-auto flex items-center lg:ml-0 lg:gap-1">
            {brand.phone && <a href={`tel:${brand.phone.replace(/\s/g, '')}`} aria-label={`Call ${brand.name}`} className={`${icon} hidden sm:grid`}><Phone className="h-[21px] w-[21px]" strokeWidth={1.6} /></a>}
            <Link to="/wishlist" aria-label={`Wishlist, ${wishlist.length} saved`} className={icon}><Heart className="h-[22px] w-[22px]" strokeWidth={1.6} /><Count n={wishlist.length} /></Link>
            <button type="button" aria-label={`Bag, ${count} pieces`} onClick={openCart} className={icon}><ShoppingBag className="h-[22px] w-[22px]" strokeWidth={1.6} /><Count n={count} /></button>
          </div>
        </div>
        <div className={`${WRAP} pb-3 lg:hidden`}><SearchBox /></div>
        </div>

        <div className="hidden lg:block">
          <nav aria-label="Main" className={`${WRAP} flex h-[60px] items-center justify-between gap-5 whitespace-nowrap text-[14px] font-medium xl:text-[15px]`}>
            <div className="flex h-full items-stretch gap-2.5 xl:gap-7">
              <Link to="/collections" onMouseEnter={() => hold('')} className={`${tab} ${lit(shopping !== null && shopping.length !== 1)}`}>All Jewellery</Link>
              {metals.map((m) =>
              // the name opens the page; pointing at it, or pressing the arrow, opens the panel
              <span key={m.id} onMouseEnter={() => hold(m.stocked ? m.id : '')} className={`${tab} ${lit(mega === m.id || shopping?.length === 1 && shopping[0] === m.id)}`}>
                  <Link to={shopUrl({ metal: [m.id] })} className="flex h-full items-center">{m.title}</Link>
                  {m.stocked && <button type="button" aria-label={`${m.title} menu`} aria-expanded={mega === m.id} aria-controls="p-mega" onClick={() => {
                  window.clearTimeout(wait.current);
                  setMega((v) => v === m.id ? '' : m.id);
                }} className="-mr-1.5 grid h-11 w-7 place-items-center"><ChevronDown aria-hidden className={`h-4 w-4 transition-transform duration-200 ${mega === m.id ? 'rotate-180' : ''}`} /></button>}
                </span>
              )}
              {BAR.map((n) =>
              <NavLink key={n.to} to={n.to} onMouseEnter={() => hold('')} className={({ isActive }) => `${tab} ${lit(isActive)}`}>{n.label}</NavLink>
              )}
            </div>
            <Link to="/rates" onMouseEnter={() => hold('')} className="inline-flex shrink-0 items-center gap-2 rounded-[8px] bg-[var(--p-tint)] px-3 py-2 text-[14px] xl:px-4">
              <Coins className="h-4 w-4 text-[var(--p-deep)]" aria-hidden />
              {rates[0] ? <>{rates[0][0]} <strong className="text-[var(--p-deep)]">{rates[0][1]}</strong></> : <span>Today’s <strong className="text-[var(--p-deep)]">gold rate</strong></span>}
            </Link>
          </nav>
        </div>

        <AnimatePresence>{mega && <MegaPanel key={mega} metal={mega} onEnter={() => hold(mega)} onLeave={() => hold('')} />}</AnimatePresence>
      </header>

      {/* the page dims behind an open panel */}
      <AnimatePresence>{mega && <motion.div aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="fixed inset-0 z-30 hidden bg-black/35 lg:block" />}</AnimatePresence>

      {/* phone menu */}
      <AnimatePresence>
        {menu &&
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
            <motion.button type="button" aria-label="Close menu" onClick={() => setMenu(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/45" />
            <motion.div initial={{ transform: reduce ? 'translateX(0)' : 'translateX(-100%)' }} animate={{ transform: 'translateX(0%)' }} exit={{ transform: reduce ? 'translateX(0)' : 'translateX(-100%)' }} transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }} className="relative flex h-full w-[86%] max-w-[380px] flex-col overflow-y-auto bg-white pb-8">
              <div className="p-on-coral flex items-center justify-between bg-[linear-gradient(100deg,var(--p-coral),var(--p-deep))] px-4 py-2.5 text-white">{logo}<button type="button" aria-label="Close menu" onClick={() => setMenu(false)} className="grid h-11 w-11 place-items-center"><X className="h-6 w-6" strokeWidth={1.7} /></button></div>
              <ul className="grid grid-cols-3 gap-x-3 gap-y-5 px-4 py-6">
                {collections.filter((c) => c.id !== COINS).map((c) => <li key={c.id}><Link to={`/collections/${c.id}`} className="block text-center text-[13.5px] font-medium"><img src={sized(c.image, 240)} alt="" className="mb-2 aspect-[6/7] w-full rounded-[10px] bg-[var(--p-coral)] object-cover" />{c.title}</Link></li>)}
              </ul>
              <nav aria-label="Menu" className="border-t border-[var(--p-line)]">
                <Link to="/collections" className="flex min-h-[50px] items-center border-b border-[var(--p-line)] px-4 text-[16px] font-medium">All Jewellery</Link>
                {metals.map((m) =>
              <details key={m.id} className="group/m border-b border-[var(--p-line)]">
                    <summary className="flex min-h-[50px] cursor-pointer list-none items-center justify-between px-4 text-[16px] font-medium [&::-webkit-details-marker]:hidden">{m.title}<ChevronDown aria-hidden className="h-5 w-5 transition-transform duration-200 group-open/m:rotate-180" /></summary>
                    <ul className="bg-[var(--p-tint)] pb-2">
                      <li><Link to={shopUrl({ metal: [m.id] })} className="flex min-h-[46px] items-center px-6 text-[15px] font-semibold text-[var(--p-deep)]">All {m.title.toLowerCase()} jewellery</Link></li>
                      {collections.filter((c) => c.id !== COINS && products.some((p) => p.category === c.id && metalOf(p) === m.id)).map((c) => <li key={c.id}><Link to={shopUrl({ metal: [m.id], cat: [c.id] })} className="flex min-h-[46px] items-center px-6 text-[15px]">{c.title}</Link></li>)}
                    </ul>
                  </details>
              )}
                {[...CARE.filter((n) => n.to !== '/coins'), { to: '/contact', label: 'Find our store' }].map((n) =>
              <Link key={n.to} to={n.to} className="flex min-h-[50px] items-center border-b border-[var(--p-line)] px-4 text-[16px] font-medium">{n.label}</Link>
              )}
              </nav>
            </motion.div>
          </div>
        }
      </AnimatePresence>
    </>);

}

/* ---------------------------------------------------------------- bag */

/** There is no online payment: the bag gathers pieces to ask about, then sends them as one enquiry. */
export function Bag() {
  const { content } = useCatalogue();
  const { lines, isOpen, closeCart, setQty, removeItem } = useCart();
  const reduce = useReducedMotion();
  const navigate = useNavigate();
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!isOpen) return;
    const before = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && closeCart();
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('keydown', key);
      before?.focus();
    };
  }, [isOpen, closeCart]);
  const list = useMemo(() => lines.map((l) => l.qty > 1 ? `${l.name} (${l.qty})` : l.name).join(', '), [lines]);
  const wa = whatsappHref(content.sections.contact?.whatsapp || content.brand.phone, `Hello ${content.brand.name}, I would like the price and availability of: ${list}.`);
  const sent = () => trackLead('enquiry', list, { interest: list });

  return (
    <AnimatePresence>
      {isOpen &&
      <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Your bag">
          <motion.button type="button" aria-label="Close bag" onClick={closeCart} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/45" />
          <motion.div ref={panel} tabIndex={-1} initial={{ transform: reduce ? 'translateX(0)' : 'translateX(100%)' }} animate={{ transform: 'translateX(0%)' }} exit={{ transform: reduce ? 'translateX(0)' : 'translateX(100%)' }} transition={{ duration: 0.34, ease: [0.32, 0.72, 0, 1] }} className="relative flex h-full w-full max-w-[430px] flex-col bg-white outline-none">
            <div className="flex items-center justify-between border-b border-[var(--p-line)] py-3 pl-6 pr-3"><h2 className="p-display text-[1.45rem]">Your bag</h2><button type="button" aria-label="Close bag" onClick={closeCart} className="grid h-11 w-11 place-items-center"><X className="h-5 w-5" /></button></div>
            {!lines.length ?
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <ShoppingBag className="h-9 w-9 text-[var(--p-coral)]" strokeWidth={1.3} aria-hidden />
                <p className="mt-4 text-[16px]">Your bag is empty. Add the pieces you like and ask about them together.</p>
                <button type="button" onClick={closeCart} className="p-btn p-btn-line mt-6">Keep looking</button>
              </div> :

          <>
                <ul className="flex-1 divide-y divide-[var(--p-line)] overflow-y-auto px-6">
                  {lines.map((l) =>
              <li key={l.id} className="flex gap-4 py-5">
                      <img src={sized(l.image, 200)} alt="" className="h-[84px] w-[84px] rounded-[8px] object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[15px] font-medium leading-snug">{l.name}</p>
                        <p className="mt-1 text-[14px] font-semibold text-[var(--p-deep)]">{l.price || 'Price on request'}</p>
                        <div className="mt-1 flex items-center justify-between">
                          <div className="-ml-3 flex items-center text-[15px]">
                            <button type="button" aria-label={`One fewer ${l.name}`} onClick={() => setQty(l.id, l.qty - 1)} className="grid h-11 w-11 place-items-center"><Minus className="h-4 w-4" /></button>
                            <span className="min-w-5 text-center">{l.qty}</span>
                            <button type="button" aria-label={`One more ${l.name}`} onClick={() => setQty(l.id, l.qty + 1)} className="grid h-11 w-11 place-items-center"><Plus className="h-4 w-4" /></button>
                          </div>
                          <button type="button" aria-label={`Remove ${l.name}`} onClick={() => removeItem(l.id)} className="grid h-11 w-11 place-items-center hover:text-[var(--p-deep)]"><Trash2 className="h-[18px] w-[18px]" strokeWidth={1.6} /></button>
                        </div>
                      </div>
                    </li>
              )}
                </ul>
                <div className="border-t border-[var(--p-line)] p-6">
                  <p className="text-[14px] leading-relaxed">We will confirm price and availability for each piece. Nothing is charged here.</p>
                  {wa ?
              <a href={wa} target="_blank" rel="noreferrer" onClick={sent} className="p-btn p-btn-solid mt-4 w-full">Ask on WhatsApp</a> :
              <button
                type="button"
                onClick={() => {
                  closeCart();
                  navigate(`/contact?piece=${encodeURIComponent(list)}`);
                }}
                className="p-btn p-btn-solid mt-4 w-full">Ask about these pieces</button>
              }
                </div>
              </>
          }
          </motion.div>
        </div>
      }
    </AnimatePresence>);

}

export { Footer } from './Footer';
