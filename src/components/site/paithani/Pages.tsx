import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ChevronRight, Heart } from 'lucide-react';
import { useCart } from '../../../hooks/useCart';
import { trackLead } from '../../../utils/leads';
import { startEnquiry } from '../../../utils/events';
import { Contact } from '../Contact';
import { Grid, HeartButton, Heading, ProductRow, WRAP, readRates, sized, useCatalogue, whatsappHref } from './kit';
import { Promises } from './Home';
import { Schemes } from './Schemes';
import { Shop, useShopTitle } from './Shop';
import { detailsOf, occasionOf, styleOf } from './facets';

/* ---------------------------------------------------------------- shared */

function Crumbs({ trail }: {trail: [string, string?][];}) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-[14px]">
      <Link to="/" className="p-link">Home</Link>
      {trail.map(([label, to]) => <span key={label} className="inline-flex items-center gap-1"><ChevronRight aria-hidden className="h-3.5 w-3.5 opacity-60" />{to ? <Link to={to} className="p-link">{label}</Link> : <span aria-current="page" className="text-[var(--p-deep)]">{label}</span>}</span>)}
    </nav>);

}

function Title({ title, intro, trail }: {title: string;intro?: string;trail: [string, string?][];}) {
  return (
    <div className="border-b border-[var(--p-line)] bg-[var(--p-tint)]">
      <div className={`${WRAP} py-7 sm:py-9`}>
        <Crumbs trail={trail} />
        <h1 className="p-display p-h1 mt-3">{title}</h1>
        {intro && <p className="mt-2 max-w-2xl text-[16px] leading-relaxed">{intro}</p>}
      </div>
    </div>);

}

/* ---------------------------------------------------------------- listings */

export function CollectionsPage() {
  const { products } = useCatalogue();
  const title = useShopTitle();
  return <><Title title={title} trail={title === 'All Jewellery' ? [[title]] : [['All Jewellery', '/collections'], [title]]} /><Shop list={products} /></>;
}

export function CollectionPage() {
  const { id = '' } = useParams();
  const { collections, products } = useCatalogue();
  const title = useShopTitle(id);
  const c = collections.find((x) => x.id === id);
  if (!c) return <NotFound />;
  return <><Title title={title} intro={c.caption} trail={[['All Jewellery', '/collections'], [title]]} /><Shop list={products} category={id} /></>;
}

export function SearchPage() {
  const [params] = useSearchParams();
  const { products, collectionOf } = useCatalogue();
  const q = (params.get('q') ?? '').trim();
  const words = q.toLowerCase().split(/\s+/).filter(Boolean).map((w) => w.replace(/s$/, ''));
  const list = products.filter((p) => {
    const hay = `${p.name} ${p.metal} ${styleOf(p)} ${occasionOf(p)} ${collectionOf(p)?.title ?? ''}`.toLowerCase();
    // from the start of a word, so "ring" does not bring up every earring
    return words.length > 0 && words.every((w) => ` ${hay}`.includes(` ${w}`));
  });
  return <><Title title={q ? `Results for “${q}”` : 'Search'} trail={[['Search']]} /><Shop list={list} fixed /></>;
}

export function WishlistPage() {
  const { products } = useCatalogue();
  const { wishlist } = useCart();
  const list = products.filter((p) => wishlist.includes(p.id));
  return (
    <>
      <Title title="Your wishlist" trail={[['Wishlist']]} />
      <div className={`${WRAP} py-10`}>
        {list.length ? <Grid products={list} /> :
        <div className="py-14 text-center"><Heart aria-hidden className="mx-auto h-10 w-10 text-[var(--p-coral)]" strokeWidth={1.2} /><p className="mt-4 text-[16px]">Nothing saved yet. Tap the heart on any piece to keep it here.</p><Link to="/collections" className="p-btn p-btn-solid mt-6">See all jewellery</Link></div>
        }
      </div>
    </>);

}

/* ---------------------------------------------------------------- one piece */

export function PiecePage() {
  const { id = '' } = useParams();
  const { content, products, collectionOf, inCollection } = useCatalogue();
  const { addItem } = useCart();
  const [zoom, setZoom] = useState<string | null>(null);
  const p = products.find((x) => x.id === id);
  if (!p) return <NotFound />;
  const c = collectionOf(p);
  const specs = detailsOf(p);
  const alike = (c ? inCollection(c.id) : products).filter((x) => x.id !== p.id);
  const others = products.filter((x) => x.id !== p.id && x.category !== p.category).slice(0, 10);
  const wa = whatsappHref(content.sections.contact?.whatsapp || content.brand.phone, `Hello ${content.brand.name}, I would like the price and availability of the ${p.name}.`);
  return (
    <>
      <div className={`${WRAP} pt-6`}><Crumbs trail={[['All Jewellery', '/collections'], ...(c ? [[c.title, `/collections/${c.id}`] as [string, string]] : []), [p.name]]} /></div>
      <section className={`${WRAP} grid gap-8 pb-14 pt-5 md:grid-cols-2 lg:gap-16`}>
        <div
          className="relative aspect-square overflow-hidden rounded-[14px] border border-[var(--p-line)] md:cursor-zoom-in"
          onPointerMove={(e) => {
            if (e.pointerType !== 'mouse') return;
            const r = e.currentTarget.getBoundingClientRect();
            setZoom(`${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`);
          }}
          onPointerLeave={() => setZoom(null)}>

          <img src={sized(p.image, 1400)} alt={p.name} className="h-full w-full object-cover transition-transform duration-300" style={{ transformOrigin: zoom ?? '50% 50%', transform: zoom ? 'scale(2)' : 'none' }} />
          {p.badge && <span className="p-ribbon absolute left-0 top-5 bg-[var(--p-deep)] py-1.5 pl-4 pr-6 text-[13px] font-semibold text-white">{p.badge}</span>}
        </div>
        <div className="md:py-4">
          <div className="flex items-start justify-between gap-4"><h1 className="p-display p-h1">{p.name}</h1><HeartButton product={p} className="shrink-0 rounded-full border border-[var(--p-line)]" /></div>
          {p.metal && <p className="mt-2 text-[16px]">{p.metal}</p>}
          <p className="mt-4 text-[1.35rem] font-bold text-[var(--p-deep)]">{p.price || 'Price on request'}{p.compareAt && <s className="ml-3 text-[1rem] font-normal text-[var(--p-ink)] opacity-65">{p.compareAt}</s>}</p>
          {!p.price && <p className="mt-2 max-w-md text-[15px] leading-relaxed">The price depends on weight and the day’s gold rate, so we confirm it with you directly.</p>}
          <div className="mt-7 flex max-w-md flex-col gap-3 sm:flex-row">
            <button type="button" onClick={() => addItem(p)} className="p-btn p-btn-solid flex-1">Add to bag</button>
            {wa ?
            <a href={wa} target="_blank" rel="noreferrer" onClick={() => trackLead('enquiry', p.name, { interest: p.name })} className="p-btn p-btn-line flex-1">Ask on WhatsApp</a> :
            <Link to={`/contact?piece=${encodeURIComponent(p.name)}`} className="p-btn p-btn-line flex-1">Ask about this piece</Link>
            }
          </div>
          {specs.length > 0 &&
          <dl className="mt-9 max-w-md border-t border-[var(--p-line)]">{specs.map(([k, v]) => <div key={k} className="flex justify-between gap-6 border-b border-[var(--p-line)] py-3 text-[15px]"><dt>{k}</dt><dd className="text-right font-semibold">{v}</dd></div>)}</dl>
          }
          <div className="mt-9 max-w-md rounded-[12px] bg-[var(--p-tint)] p-5"><p className="text-[16px] font-bold">See it in person</p><p className="mt-1 text-[15px] leading-relaxed">Tell us when you are coming and we will keep this piece ready for you to try.</p><Link to={`/contact?piece=${encodeURIComponent(p.name)}`} className="mt-3 inline-flex min-h-[44px] items-center gap-1 text-[15px] font-semibold text-[var(--p-deep)]">Book a visit<ChevronRight aria-hidden className="h-4 w-4" /></Link></div>
        </div>
      </section>
      {alike.length > 0 && <section className="bg-[var(--p-tint)] py-12 sm:py-16"><div className={WRAP}><Heading title={c ? `More ${c.title.toLowerCase()}` : 'More pieces'} to={c ? `/collections/${c.id}` : '/collections'} /><ProductRow products={alike} label="Similar pieces" /></div></section>}
      {others.length > 0 && <section className="py-12 sm:py-16"><div className={WRAP}><Heading title="Goes well with" /><ProductRow products={others} label="Goes well with" /></div></section>}
    </>);

}

/* ---------------------------------------------------------------- bridal, gifting */

function Feature({ image, title, text, label, to, trail, position = '50% 22%' }: {image: string;title: string;text: string;label: string;to: string;trail: [string][];position?: string;}) {
  return (
    <div className={`${WRAP} pt-6`}>
      <Crumbs trail={trail} />
      <div className="mt-4 grid overflow-hidden rounded-[14px] bg-[var(--p-tint)] md:grid-cols-2">
        <img src={sized(image, 1400)} alt="" className="aspect-[5/4] h-full w-full object-cover md:max-h-[480px]" style={{ objectPosition: position }} />
        <div className="flex flex-col items-start justify-center p-6 sm:p-10 lg:p-14"><h1 className="p-display text-[clamp(1.9rem,3.4vw,3rem)]">{title}</h1><p className="mt-4 max-w-md text-[16px] leading-[1.75]">{text}</p><Link to={to} className="p-btn p-btn-solid mt-7">{label}</Link></div>
      </div>
    </div>);

}

export function BridalPage() {
  const { content, collections, products, inCollection } = useCatalogue();
  const c = collections.find((x) => /bridal/i.test(x.title));
  const sets = c ? inCollection(c.id) : [];
  const image = content.sections.promo?.image || content.sections.editorial?.image || '';
  return (
    <>
      <Feature image={image} title="Brides of Gajlaxmi" text="Come with your family, your outfit and your ideas. We will sit with you and go through every piece, from the necklace to the bangles." label="Book a bridal visit" to="/contact?piece=Bridal%20jewellery" trail={[['Brides of Gajlaxmi']]} />
      {sets.length > 0 && <section className={`${WRAP} py-12 sm:py-16`}><Heading title={c?.title ?? 'Bridal sets'} /><Grid products={sets} /></section>}
      {['necklaces', 'earrings', 'bangles'].map((id, i) => {
        const x = collections.find((y) => y.id === id);
        const list = products.filter((p) => p.category === id);
        return x && list.length ? <section key={id} className={`py-12 sm:py-16 ${i % 2 ? '' : 'bg-[var(--p-tint)]'}`}><div className={WRAP}><Heading title={x.title} to={`/collections/${id}`} /><ProductRow products={list} label={x.title} /></div></section> : null;
      })}
    </>);

}

export function GiftingPage() {
  const { content, collections, inCollection } = useCatalogue();
  const image = content.sections.gallery?.items[2]?.image || content.sections.editorial?.image || '';
  return (
    <>
      <Feature image={image} title="Gifts they will keep" text="For a birthday, an anniversary, a first salary or a new baby. Tell us who it is for and what you would like to spend, and we will suggest a few pieces." label="Help me choose" to="/contact?piece=A%20gift" trail={[['Gifting']]} />
      {['earrings', 'pendants', 'rings'].map((id, i) => {
        const x = collections.find((y) => y.id === id);
        const list = x ? inCollection(id) : [];
        return x && list.length ? <section key={id} className={`py-12 sm:py-16 ${i % 2 ? 'bg-[var(--p-tint)]' : ''}`}><div className={WRAP}><Heading title={x.title} to={`/collections/${id}`} /><ProductRow products={list} label={x.title} /></div></section> : null;
      })}
    </>);

}

/* ---------------------------------------------------------------- plan, coins, rates, promises */

function Steps({ steps }: {steps: [string, string][];}) {
  return <ol className="grid gap-4 md:grid-cols-3 md:gap-5">{steps.map(([t, d], i) => <li key={t} className="rounded-[12px] border border-[var(--p-line)] p-6"><span className="grid h-10 w-10 place-items-center rounded-full bg-[var(--p-deep)] text-[16px] font-bold text-white">{i + 1}</span><h2 className="mt-4 text-[17px] font-bold">{t}</h2><p className="mt-1.5 text-[15px] leading-relaxed">{d}</p></li>)}</ol>;
}

export function GoldPlanPage() {
  return <><Title title="Gajlaxmi schemes" intro="Three easier ways to buy the jewellery you have in mind." trail={[['Schemes']]} /><Schemes page /></>;
}

export function CoinsPage() {
  const { products } = useCatalogue();
  const list = products.filter((p) => p.category === 'coins');
  return (
    <>
      <Title title="Gold Coins & Bars" intro="For Dhanteras and Akshaya Tritiya, for a newborn, or to keep for later." trail={[['Gold Coins & Bars']]} />
      {list.length > 0 && <div className={`${WRAP} pt-10 sm:pt-14`}><Grid products={list} /></div>}
      <div className={`${WRAP} py-10 sm:py-14`}>
        <Steps steps={[['Pick a weight', 'Tell us the weight you have in mind, or the amount you want to spend.'], ['Check today’s rate', 'Coins and bars follow the gold rate, so we confirm the price on the day.'], ['Collect it from us', 'We will tell you what is ready and keep it aside for you.']]} />
        <div className="mt-8 flex flex-wrap gap-3"><Link to="/contact?piece=Gold%20coins" className="p-btn p-btn-solid">Ask about coins</Link><Link to="/rates" className="p-btn p-btn-line">Gold rate</Link></div>
      </div>
    </>);

}

export function RatesPage() {
  const { content } = useCatalogue();
  const rates = readRates(content.brand.metalRates);
  const phone = content.sections.contact?.phone || content.brand.phone;
  return (
    <>
      <Title title="Gold rate" intro="The rate changes through the day. Making charges and tax are added separately." trail={[['Gold rate']]} />
      <div className={`${WRAP} py-10 sm:py-14`}>
        {rates.length > 0 ?
        <dl className="grid max-w-3xl gap-4 sm:grid-cols-3">{rates.map(([k, v]) => <div key={k} className="rounded-[12px] border border-[var(--p-line)] p-6"><dt className="text-[15px]">{k}</dt><dd className="p-display mt-2 text-[1.7rem] text-[var(--p-deep)]">{v}</dd></div>)}</dl> :
        <div className="max-w-xl rounded-[12px] bg-[var(--p-tint)] p-7"><p className="text-[17px] font-bold">Ask us for today’s rate</p><p className="mt-2 text-[16px] leading-relaxed">We will confirm the current rate for 22K and 24K gold, and for silver.</p>{phone ? <a href={`tel:${phone.replace(/\s/g, '')}`} className="p-btn p-btn-solid mt-5">Call {phone}</a> : <Link to="/contact?piece=Today%27s%20gold%20rate" className="p-btn p-btn-solid mt-5">Ask for the rate</Link>}</div>
        }
      </div>
    </>);

}

export function PromisesPage() {
  const { content } = useCatalogue();
  const faq = content.sections.faq;
  return (
    <>
      <Title title="Our Promises" trail={[['Our Promises']]} />
      <Promises titled={false} />
      {faq?.visible && faq.items.length > 0 &&
      <section className={`${WRAP} max-w-[860px] py-14 sm:py-20`}>
          <h2 className="p-display p-h2">{faq.title}</h2>
          <div className="mt-6">{faq.items.map((q) => <details key={q.id} className="group border-b border-[var(--p-line)] py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[16px] font-semibold">{q.question}<span aria-hidden className="text-2xl font-light text-[var(--p-deep)] transition-transform duration-200 group-open:rotate-45">+</span></summary><p className="mt-3 text-[16px] leading-relaxed">{q.answer}</p></details>)}</div>
        </section>
      }
    </>);

}

/* ---------------------------------------------------------------- about, journal, contact */

export function AboutPage() {
  const { content } = useCatalogue();
  const e = content.sections.editorial;
  return (
    <>
      <Title title="Gajlaxmi & You" trail={[['Gajlaxmi & You']]} />
      <section className={`${WRAP} grid items-center gap-8 py-12 sm:py-16 md:grid-cols-2 md:gap-16`}>
        {e?.image && <img src={sized(e.image, 1100)} alt="" className="aspect-[4/5] w-full rounded-[14px] object-cover" />}
        <div><h2 className="p-display p-h2">{e?.title}</h2><p className="mt-4 text-[16px] leading-[1.8]">{e?.body}</p><p className="mt-4 text-[16px] leading-[1.8]">{content.footer.about}</p><Link to="/contact" className="p-btn p-btn-solid mt-7">Visit us</Link></div>
      </section>
      <Promises />
    </>);

}

export function JournalPage() {
  const { content } = useCatalogue();
  const j = content.sections.journal;
  return (
    <>
      <Title title={j?.title || 'Jewellery guides'} intro={j?.subtitle} trail={[['Jewellery guides']]} />
      <div className={`${WRAP} grid gap-6 py-10 sm:py-14 md:grid-cols-3`}>
        {(j?.items ?? []).map((post) => <article key={post.id} className="overflow-hidden rounded-[12px] border border-[var(--p-line)]"><img src={sized(post.image, 900)} alt="" loading="lazy" className="aspect-[16/11] w-full object-cover object-[50%_30%]" /><div className="p-6"><h2 className="text-[18px] font-bold leading-snug">{post.title}</h2><p className="mt-3 text-[15.5px] leading-[1.75]">{post.excerpt}</p></div></article>)}
      </div>
    </>);

}

export function ContactPage() {
  const { content } = useCatalogue();
  const [params] = useSearchParams();
  const c = content.sections.contact;
  const piece = params.get('piece');
  const map = c?.mapEmbedUrl || (c?.address ? `https://www.google.com/maps?q=${encodeURIComponent(c.address)}&output=embed` : '');
  // arriving from a piece or the bag: the form already knows what it is about
  useEffect(() => {
    if (!piece) return;
    const t = window.setTimeout(() => startEnquiry(piece), 250);
    return () => window.clearTimeout(t);
  }, [piece]);
  return (
    <>
      <Title title={c?.title || 'Visit us'} intro={c?.subtitle} trail={[['Visit us']]} />
      {/* the shared contact block keeps every enquiry flowing into the leads desk */}
      {c && <div className="paithani-contact"><Contact data={{ ...c, eyebrow: '', title: '', subtitle: '', mapEmbedUrl: '' }} /></div>}
      {map && <iframe title={`Map to ${content.brand.name}`} src={map} loading="lazy" className="block h-[440px] w-full" referrerPolicy="no-referrer-when-downgrade" />}
    </>);

}

export function NotFound() {
  return <section className={`${WRAP} py-24 text-center`}><h1 className="p-display p-h1">We cannot find that page</h1><p className="mt-3 text-[16px]">It may have moved, or the piece may be sold.</p><Link to="/collections" className="p-btn p-btn-solid mt-7">See all jewellery</Link></section>;
}
