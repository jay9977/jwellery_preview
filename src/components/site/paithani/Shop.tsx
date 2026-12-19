import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import type { Product } from '../../../types/content';
import { METALS, VALUE, matches, readChoice, shopUrl, valuesOf } from './facets';
import type { Choice, Key } from './facets';
import { Grid, WRAP, useCatalogue } from './kit';

const toNumber = (p: Product) => Number(p.price.replace(/[^\d]/g, '')) || 0;

const GROUPS: {k: Key;title: string;}[] = [
{ k: 'metal', title: 'Metal' },
{ k: 'cat', title: 'Category' },
{ k: 'style', title: 'Style' },
{ k: 'wear', title: 'Occasion' }];


/** "Gold earrings", "Diamond jewellery", "All Jewellery": the page named after what it shows. */
export function useShopTitle(category?: string): string {
  const { collections } = useCatalogue();
  const [params] = useSearchParams();
  const pick = readChoice(params, category);
  const metal = pick.metal.length === 1 ? METALS.find((m) => m.id === pick.metal[0])?.title : '';
  const cat = pick.cat.length === 1 ? collections.find((c) => c.id === pick.cat[0])?.title : '';
  // "Silver Articles" already names its metal
  if (metal && cat?.startsWith(metal)) return cat;
  if (metal) return `${metal} ${(cat || 'Jewellery').toLowerCase()}`;
  return cat || 'All Jewellery';
}

/** Tick-box filters down the side with live counts, sorting on top. Every choice lives in the address, so it can be shared. */
export function Shop({ list, category, fixed = false }: {list: Product[];category?: string;/** Search results: no filters, only sorting. */fixed?: boolean;}) {
  const { collections } = useCatalogue();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [shut, setShut] = useState<Key[]>([]);
  const pick: Choice = fixed ? { metal: [], cat: [], style: [], wear: [] } : readChoice(params, category);
  const [local, setLocal] = useState('');
  const sort = fixed ? local : params.get('sort') ?? '';
  const chosen = GROUPS.reduce((n, g) => n + pick[g.k].length, 0);

  const shown = list.filter((p) => matches(p, pick));
  if (sort === 'new') shown.sort((a, b) => Number(!!b.badge) - Number(!!a.badge));
  if (sort === 'name') shown.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === 'low') shown.sort((a, b) => (toNumber(a) || Infinity) - (toNumber(b) || Infinity));
  if (sort === 'high') shown.sort((a, b) => toNumber(b) - toNumber(a));
  const priced = list.some((p) => toNumber(p) > 0);

  const label = (k: Key, v: string) => k === 'metal' ? METALS.find((m) => m.id === v)?.title ?? v : k === 'cat' ? collections.find((c) => c.id === v)?.title ?? v : v;
  const toggle = (k: Key, v: string) => navigate(shopUrl({ ...pick, [k]: pick[k].includes(v) ? pick[k].filter((x) => x !== v) : [...pick[k], v] }, sort), { replace: true });

  return (
    <div className={`${WRAP} grid gap-x-10 gap-y-5 py-7 sm:py-10 ${fixed ? '' : 'lg:grid-cols-[250px_1fr]'}`}>
      {!fixed &&
      <div className="lg:sticky lg:top-[168px] lg:max-h-[calc(100vh-185px)] lg:self-start lg:overflow-y-auto lg:pl-1 lg:pr-2">
          <button type="button" aria-expanded={open} aria-controls="p-filters" onClick={() => setOpen((v) => !v)} className="flex min-h-[48px] w-full items-center gap-3 rounded-[8px] border border-[var(--p-line)] px-4 text-[16px] font-semibold lg:hidden"><SlidersHorizontal className="h-[18px] w-[18px]" aria-hidden />Filter{chosen > 0 && ` (${chosen})`}<ChevronDown aria-hidden className={`ml-auto h-5 w-5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} /></button>
          <div id="p-filters" className={`${open ? 'block' : 'hidden'} lg:block`}>
            <div className="flex min-h-[44px] items-center justify-between border-b border-[var(--p-line)]">
              <h2 className="hidden text-[18px] font-bold lg:block">Filter</h2>
              <p className="text-[15px] lg:hidden">{chosen} selected</p>
              {chosen > 0 && <Link to={shopUrl({}, sort)} className="inline-flex min-h-[44px] items-center text-[14px] font-semibold text-[var(--p-deep)]">Reset</Link>}
            </div>
            {GROUPS.map(({ k, title }) => {
            const pool = list.filter((p) => matches(p, pick, k));
            // a ticked value stays listed even when other ticks leave it with nothing
            const values = [...new Set([...valuesOf(pool, k), ...pick[k]])];
            const order = k === 'cat' ? collections.map((c) => c.id) : k === 'metal' ? METALS.map((m) => m.id) : [];
            if (order.length) values.sort((a, b) => order.indexOf(a) - order.indexOf(b));else values.sort();
            if (!values.length) return null;
            const closed = shut.includes(k);
            return (
              <fieldset key={k} className="border-b border-[var(--p-line)]">
                  <legend className="sr-only">{title}</legend>
                  <button type="button" aria-expanded={!closed} onClick={() => setShut((s) => closed ? s.filter((x) => x !== k) : [...s, k])} className="flex min-h-[50px] w-full items-center justify-between text-left text-[16px] font-semibold">{title}<ChevronDown aria-hidden className={`h-4 w-4 transition-transform duration-200 ${closed ? '' : 'rotate-180'}`} /></button>
                  {!closed &&
                <div className="pb-3">{values.map((v) =>
                  <label key={v} className="flex min-h-[40px] cursor-pointer items-center gap-3 text-[15px] hover:text-[var(--p-deep)]">
                        <input type="checkbox" checked={pick[k].includes(v)} onChange={() => toggle(k, v)} className="h-5 w-5 shrink-0 cursor-pointer accent-[var(--p-deep)]" />
                        {label(k, v)} <span className="opacity-70">({pool.filter((p) => VALUE[k](p) === v).length})</span>
                      </label>
                  )}</div>
                }
                </fieldset>);

          })}
          </div>
        </div>
      }
      <div>
        <div className="mb-5 flex items-center justify-between gap-4">
          <p aria-live="polite" className="text-[16px]">{shown.length} {shown.length === 1 ? 'piece' : 'pieces'}</p>
          <select aria-label="Sort by" value={sort} onChange={(e) => fixed ? setLocal(e.target.value) : navigate(shopUrl(pick, e.target.value), { replace: true })} className="h-11 rounded-[8px] border border-[var(--p-line)] bg-white px-3 text-[15px]">
            <option value="">Featured</option><option value="new">New first</option><option value="name">Name, A to Z</option>
            {priced && <><option value="low">Price, low to high</option><option value="high">Price, high to low</option></>}
          </select>
        </div>
        {shown.length ? <Grid products={shown} /> : <p className="py-16 text-center text-[16px]">No pieces match. <Link to="/collections" className="font-semibold text-[var(--p-deep)] underline underline-offset-4">See all jewellery</Link></p>}
      </div>
    </div>);

}
