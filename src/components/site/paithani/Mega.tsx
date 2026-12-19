import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import type { Product } from '../../../types/content';
import { METALS, metalOf, occasionOf, shopUrl, styleOf, valuesOf } from './facets';
import { sized, useCatalogue } from './kit';

/** Coins and bars have their own page, linked from the front page and the footer, not the menu. */
export const COINS = 'coins';
/** Things that are not worn: "Gifting" reads better than "Gifting Silver Articles". */
const NOT_WORN = ['silver-articles'];

/** Every metal has its place in the menu; one without pieces yet is a plain link with no panel. */
export function useMetals() {
  const { products } = useCatalogue();
  return METALS.map((m) => ({ ...m, stocked: products.some((p) => metalOf(p) === m.id && p.category !== COINS) }));
}

interface Row {
  key: string;
  title: string;
  metal: string;
  cat: string;
  list: Product[];
}

/** What runs down the left: the categories this metal has pieces in. */
function useRows(metal: string): Row[] {
  const { collections, products } = useCatalogue();
  return collections.filter((c) => c.id !== COINS).map((c) => ({ key: c.id, title: c.title, metal, cat: c.id, list: products.filter((p) => p.category === c.id && metalOf(p) === metal) })).filter((r) => r.list.length);
}

function Entries({ title, items }: {title: string;items: {label: string;to: string;image: string;}[];}) {
  if (!items.length) return null;
  return (
    <div>
      <p className="text-[15px] font-semibold">{title}</p>
      <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3">
        {items.map((x) =>
        <li key={x.label}>
            <Link to={x.to} className="group flex items-center gap-4 rounded-[8px] pr-2 text-[15px] leading-snug transition-colors duration-150 hover:text-[var(--p-deep)] xl:gap-5 xl:text-[16px]">
              <span className="h-[72px] w-[72px] shrink-0 overflow-hidden rounded-[8px] xl:h-[80px] xl:w-[80px]"><img src={sized(x.image, 240)} alt="" className="p-zoom h-full w-full object-cover" /></span>{x.label}
            </Link>
          </li>
        )}
      </ul>
    </div>);

}

/** One panel across the whole screen: pick a category on the left, and its styles and types open on the right. */
export function MegaPanel({ metal: id, onEnter, onLeave }: {metal: string;onEnter: () => void;onLeave: () => void;}) {
  const reduce = useReducedMotion();
  const rows = useRows(id);
  const [picked, setPicked] = useState('');
  const wait = useRef<number>();
  useEffect(() => () => window.clearTimeout(wait.current), []);
  const now = rows.find((r) => r.key === picked) ?? rows[0];
  if (!now) return null;
  // a short pause, so crossing the list on the way to the right does not change the panel
  const point = (key: string) => {
    window.clearTimeout(wait.current);
    wait.current = window.setTimeout(() => setPicked(key), 70);
  };
  const metal = METALS.find((m) => m.id === now.metal)?.title ?? '';
  const base = { metal: [now.metal], cat: [now.cat] };
  const styles = valuesOf(now.list, 'style').map((v) => ({ label: `${metal} ${v}`, to: shopUrl({ ...base, style: [v] }), image: now.list.find((p) => styleOf(p) === v)?.image ?? '' }));
  // each type shows a different piece where it can, starting from the end of the list
  const back = [...now.list].reverse();
  const types = valuesOf(now.list, 'wear').map((v) => ({ label: NOT_WORN.includes(now.cat) ? v : `${v} ${metal} ${now.title}`, to: shopUrl({ ...base, wear: [v] }), image: back.find((p) => occasionOf(p) === v)?.image ?? '' }));

  return (
    <motion.div
      id="p-mega"
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      initial={{ opacity: 0, transform: reduce ? 'translateY(0)' : 'translateY(-6px)' }}
      animate={{ opacity: 1, transform: 'translateY(0)' }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
      className="absolute inset-x-0 top-full hidden border-t border-[var(--p-line)] bg-white shadow-[0_24px_50px_-12px_rgb(90_10_20/0.22)] lg:block">

      <div className="grid max-h-[calc(100vh-160px)] min-h-[min(470px,calc(100vh-160px))] grid-cols-[clamp(250px,18vw,330px)_1fr]">
        <ul className="overflow-y-auto bg-[var(--p-tint)]">
          {rows.map((r) =>
          <li key={r.key} className="border-b border-[var(--p-line)]">
              <Link to={shopUrl({ metal: [r.metal], cat: [r.cat] })} onMouseEnter={() => point(r.key)} onMouseLeave={() => window.clearTimeout(wait.current)} onFocus={() => setPicked(r.key)} className={`flex items-center gap-5 py-1.5 pl-5 pr-3 text-[15px] transition-colors duration-150 xl:pl-8 xl:text-[16px] ${r.key === now.key ? 'bg-[#f8d9da] font-semibold text-[var(--p-deep)]' : ''}`}>
                <img src={sized(r.list[0].image, 140)} alt="" className="h-[42px] w-[42px] shrink-0 rounded-[6px] object-cover" />{r.title}
              </Link>
            </li>
          )}
        </ul>
        <motion.div key={now.key} initial={{ opacity: 0.25 }} animate={{ opacity: 1 }} transition={{ duration: 0.18 }} className="grid grid-cols-2 content-start gap-x-10 overflow-y-auto px-8 py-8 xl:gap-x-14 xl:px-12">
          <Entries title="Shop by Style" items={styles} />
          <Entries title="Shop by Type" items={types} />
        </motion.div>
      </div>
    </motion.div>);

}
