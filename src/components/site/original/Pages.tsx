import { useMemo, useState } from 'react';
import { Link, Route, Routes, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeftIcon, ArrowUpRightIcon, MessageCircleIcon } from 'lucide-react';
import { useContent } from '../../../hooks/useContent';
import { startEnquiry } from '../../../utils/events';
import { trackLead } from '../../../utils/leads';
import type { Product } from '../../../types/content';
import { SectionHeading } from '../SectionHeading';
import { Contact } from '../Contact';
import { Editorial } from '../Editorial';
import { Trust } from '../Trust';
import { Faq } from '../Faq';

/*
 * The inner pages of the original design (Giriraj). They use the same classes, colours
 * and type as the one-page site, so the house looks the same on every page.
 */

/** True when the pieces are filed under collections: the site then has its own pages. */
export function hasCollections(products: Product[]): boolean {
  return products.some((p) => p.category);
}

function whatsappHref(number: string, text: string): string {
  const digits = number.replace(/\D/g, '');
  if (!digits) return '';
  return `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}?text=${encodeURIComponent(text)}`;
}

/** The band at the top of every inner page. */
function PageTitle({ eyebrow, title, subtitle, back }: {eyebrow: string;title: string;subtitle?: string;back?: {to: string;label: string;};}) {
  return (
    <section className="w-full border-b border-ink/10 bg-sand/55">
      <div className="shell py-14 sm:py-20">
        {back &&
        <Link to={back.to} className="meta inline-flex items-center gap-2 text-ink/50 transition-colors hover:text-emerald">
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            {back.label}
          </Link>
        }
        <p className={`eyebrow text-gold ${back ? 'mt-8' : ''}`}>{eyebrow}</p>
        <h1 className="display display-2 mt-4 max-w-3xl text-ink">{title}</h1>
        {subtitle && <p className="body-base mt-4 max-w-2xl text-ink/60">{subtitle}</p>}
      </div>
    </section>);

}

/** A piece in a grid, the same card as the home page, opening its own page. */
export function PieceCard({ product, index }: {product: Product;index: number;}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: index % 4 * 0.06 }}
      className="group flex flex-col bg-cream">

      <Link to={`/piece/${product.id}`} className="relative block aspect-square overflow-hidden" onClick={() => trackLead('quick-view', product.name, { interest: product.name })}>
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />

        {product.badge && <span className="meta absolute left-0 top-4 bg-emerald px-3 py-1.5 text-cream">{product.badge}</span>}
      </Link>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <Link to={`/piece/${product.id}`}>
          <h3 className="display display-4 text-ink transition-colors group-hover:text-emerald">{product.name}</h3>
        </Link>
        <p className="meta mt-1.5 text-ink/45">{product.metal}</p>
        <div className="mt-auto pt-5">
          <Link
            to={`/piece/${product.id}`}
            className="meta block w-full border border-ink/20 py-2.5 text-center text-[10px] text-ink/75 transition-colors hover:border-emerald hover:bg-emerald hover:text-cream">

            View piece
          </Link>
        </div>
      </div>
    </motion.article>);

}

function PieceGrid({ products }: {products: Product[];}) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
      {products.map((p, i) => <PieceCard key={p.id} product={p} index={i} />)}
    </div>);

}

function CollectionsPage() {
  const { content } = useContent();
  const collections = content.sections.categories.items;
  const products = content.sections.featured.items;
  const [filter, setFilter] = useState('all');
  const shown = filter === 'all' ? products : products.filter((p) => p.category === filter);
  return (
    <>
      <PageTitle eyebrow={content.sections.categories.eyebrow || 'Collections'} title="Every piece in our showroom" subtitle={content.sections.categories.subtitle} />
      <section className="section-y w-full bg-cream">
        <div className="shell">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by collection">
            {[{ id: 'all', title: 'All pieces' }, ...collections].map((c) =>
            <button
              key={c.id}
              type="button"
              aria-pressed={filter === c.id}
              onClick={() => setFilter(c.id)}
              className={`meta border px-4 py-2.5 text-[10px] transition-colors ${
              filter === c.id ? 'border-emerald bg-emerald text-cream' : 'border-ink/20 text-ink/70 hover:border-emerald hover:text-emerald'}`
              }>

                {c.title}
              </button>
            )}
          </div>
          <p className="meta mt-6 text-ink/45">{shown.length} pieces</p>
          <div className="mt-6">
            <PieceGrid products={shown} />
          </div>
        </div>
      </section>
    </>);

}

function CollectionPage() {
  const { id = '' } = useParams();
  const { content } = useContent();
  const collections = content.sections.categories.items;
  const collection = collections.find((c) => c.id === id);
  if (!collection) return <NotFound />;
  const pieces = content.sections.featured.items.filter((p) => p.category === id);
  const others = collections.filter((c) => c.id !== id);
  return (
    <>
      <section className="w-full bg-sand/55">
        <div className="shell grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <Link to="/collections" className="meta inline-flex items-center gap-2 text-ink/50 transition-colors hover:text-emerald">
              <ArrowLeftIcon className="h-3.5 w-3.5" />
              All collections
            </Link>
            <p className="eyebrow mt-8 text-gold">{pieces.length} pieces</p>
            <h1 className="display display-1 mt-4 text-ink">{collection.title}</h1>
            <p className="body-base mt-5 max-w-md text-ink/60">{collection.caption}</p>
          </div>
          <div className="mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden bg-sand">
            <img src={collection.image} alt={collection.title} className="h-full w-full object-cover" />
          </div>
        </div>
      </section>
      <section className="section-y w-full bg-cream">
        <div className="shell">
          {pieces.length ? <PieceGrid products={pieces} /> : <p className="body-base text-center text-ink/50">New pieces are being added to this collection.</p>}
        </div>
      </section>
      {others.length > 0 &&
      <section className="section-y-sm w-full border-t border-ink/10 bg-cream">
          <div className="shell">
            <p className="eyebrow text-gold">More collections</p>
            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
              {others.map((c) =>
            <Link key={c.id} to={`/collections/${c.id}`} className="display display-4 inline-flex items-center gap-2 text-ink transition-colors hover:text-emerald">
                  {c.title}
                  <ArrowUpRightIcon className="h-4 w-4 text-ink/30" />
                </Link>
            )}
            </div>
          </div>
        </section>
      }
    </>);

}

function PiecePage() {
  const { id = '' } = useParams();
  const { content } = useContent();
  const { featured, categories, contact } = content.sections;
  const piece = featured.items.find((p) => p.id === id);
  const specs = useMemo(
    () => (piece?.specs ?? '').split('\n').map((line) => line.split(':')).filter((parts) => parts.length >= 2).map(([k, ...v]) => [k.trim(), v.join(':').trim()]),
    [piece?.specs]
  );
  if (!piece) return <NotFound />;
  const collection = categories.items.find((c) => c.id === piece.category);
  const related = featured.items.filter((p) => p.id !== piece.id && p.category === piece.category).slice(0, 4);
  const wa = whatsappHref(contact?.whatsapp || content.brand.phone, `Hello ${content.brand.name.trim()}, I am interested in the ${piece.name} (${piece.metal}). Please share the price and availability.`);
  const badges = (featured.trustBadges || '').split(/[\n,]/).map((b) => b.trim()).filter(Boolean);
  return (
    <>
      <section className="w-full bg-cream">
        <div className="shell grid gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:gap-16">
          <div className="aspect-square w-full overflow-hidden bg-sand lg:sticky lg:top-32 lg:self-start">
            <img src={piece.image} alt={piece.name} className="h-full w-full object-cover" />
          </div>
          <div>
            <nav aria-label="Breadcrumb" className="meta text-ink/45">
              <Link to="/collections" className="hover:text-emerald">Collections</Link>
              {collection && <> / <Link to={`/collections/${collection.id}`} className="hover:text-emerald">{collection.title}</Link></>}
            </nav>
            {piece.badge && <span className="meta mt-6 inline-block bg-emerald px-3 py-1.5 text-cream">{piece.badge}</span>}
            <h1 className="display display-2 mt-5 text-ink">{piece.name}</h1>
            <p className="meta mt-3 text-ink/50">{piece.metal}</p>
            <p className="display display-4 mt-6 text-emerald">{piece.price || 'Price on request'}</p>
            {specs.length > 0 &&
            <dl className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
                {specs.map(([k, v]) =>
              <div key={k} className="flex justify-between gap-6 py-3.5">
                    <dt className="body-sm text-ink/55">{k}</dt>
                    <dd className="body-sm text-right text-ink">{v}</dd>
                  </div>
              )}
              </dl>
            }
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {wa &&
              <a href={wa} target="_blank" rel="noreferrer" onClick={() => trackLead('enquiry', piece.name, { interest: piece.name })} className="btn btn-primary justify-center">
                  <MessageCircleIcon className="h-4 w-4" />
                  Enquire on WhatsApp
                </a>
              }
              <button
                type="button"
                onClick={() => {
                  trackLead('enquiry', piece.name, { interest: piece.name });
                  startEnquiry(piece.name);
                }}
                className="btn btn-outline justify-center">

                {featured.enquiryLabel || 'Send an enquiry'}
              </button>
            </div>
            {badges.length > 0 &&
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
                {badges.map((b) => <li key={b} className="meta text-ink/50">✓ {b}</li>)}
              </ul>
            }
          </div>
        </div>
      </section>
      {related.length > 0 &&
      <section className="section-y w-full bg-sand/55">
          <div className="shell">
            <SectionHeading eyebrow="You may also like" title={collection ? `More from ${collection.title}` : 'More pieces'} />
            <div className="mt-12">
              <PieceGrid products={related} />
            </div>
          </div>
        </section>
      }
      {/* "Send an enquiry" fills this form with the piece. */}
      {contact?.visible && <Contact data={contact} />}
    </>);

}

function AboutPage() {
  const { content } = useContent();
  const { editorial, trust, faq } = content.sections;
  return (
    <>
      <PageTitle eyebrow={editorial?.eyebrow || 'Our story'} title={editorial?.title || content.brand.name} subtitle={content.footer.about} />
      {editorial && <Editorial data={{ ...editorial, visible: true }} />}
      {trust?.visible && <Trust data={trust} />}
      {faq?.visible && <Faq data={faq} />}
    </>);

}

function ContactPage() {
  const { content } = useContent();
  const contact = content.sections.contact;
  return contact ? <Contact data={{ ...contact, visible: true }} /> : <NotFound />;
}

function NotFound() {
  return (
    <section className="section-y w-full bg-cream">
      <div className="shell max-w-xl text-center">
        <h1 className="display display-2 text-ink">This page has moved</h1>
        <p className="body-base mt-4 text-ink/55">The piece or page you were looking for is not here any more.</p>
        <Link to="/collections" className="btn btn-primary mt-8 inline-flex">See the collections</Link>
      </div>
    </section>);

}

/** Every page of the original design except home, which stays the one-page site. */
export function OriginalPages() {
  return (
    <Routes>
      <Route path="collections" element={<CollectionsPage />} />
      <Route path="collections/:id" element={<CollectionPage />} />
      <Route path="piece/:id" element={<PiecePage />} />
      <Route path="about" element={<AboutPage />} />
      <Route path="contact" element={<ContactPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>);

}
