import type { Product } from '../../../types/content';

/*
 * What the menus and filters sort by. Nothing extra to store: the metal is read from a
 * product's "Metal / details" box, its style and occasion from "Style: ..." and
 * "Occasion: ..." lines in its specifications.
 */

export const METALS = [
{ id: 'gold', title: 'Gold' },
{ id: 'diamond', title: 'Diamond' },
{ id: 'platinum', title: 'Platinum' },
{ id: 'gemstone', title: 'Gemstone' },
{ id: 'silver', title: 'Silver' }];


/** The specification lines that sort a piece, which are not details a shopper needs repeated. */
const SORTING = ['style', 'occasion'];

export function specsOf(p: Product): [string, string][] {
  return (p.specs ?? '').split('\n').map((l) => l.split(':')).filter((r) => r.length >= 2 && r.slice(1).join(':').trim()).map(([k, ...v]) => [k.trim(), v.join(':').trim()]);
}
const spec = (p: Product, name: string) => specsOf(p).find(([k]) => k.toLowerCase() === name)?.[1] ?? '';

export const styleOf = (p: Product) => spec(p, 'style');
export const occasionOf = (p: Product) => spec(p, 'occasion');
export const detailsOf = (p: Product) => specsOf(p).filter(([k]) => !SORTING.includes(k.toLowerCase()));

/** "18K gold, diamond" is shopped for as diamond, so stones are looked for before the metal they sit in. */
export function metalOf(p: Product): string {
  const t = p.metal.toLowerCase();
  if (/gemstone/.test(t)) return 'gemstone';
  if (/diamond|polki|kundan/.test(t)) return 'diamond';
  if (/ruby|emerald|sapphire|navratna|coral|topaz|amethyst/.test(t)) return 'gemstone';
  if (/platinum/.test(t)) return 'platinum';
  if (/silver/.test(t)) return 'silver';
  return /gold|\b\d{1,2}\s*kt?\b/.test(t) ? 'gold' : '';
}

export const KEYS = ['metal', 'cat', 'style', 'wear'] as const;
export type Key = (typeof KEYS)[number];
export type Choice = Record<Key, string[]>;

export const VALUE: Record<Key, (p: Product) => string> = { metal: metalOf, cat: (p) => p.category ?? '', style: styleOf, wear: occasionOf };

export function readChoice(params: URLSearchParams, category?: string): Choice {
  const list = (k: string) => (params.get(k) ?? '').split(',').filter(Boolean);
  return { metal: list('metal'), cat: category ? [category] : list('cat'), style: list('style'), wear: list('wear') };
}

/** The address of a filtered page. One category has a page of its own; anything else is a query. */
export function shopUrl(choice: Partial<Choice>, sort = ''): string {
  const cat = choice.cat ?? [];
  const q = new URLSearchParams();
  if (choice.metal?.length) q.set('metal', choice.metal.join(','));
  if (cat.length > 1) q.set('cat', cat.join(','));
  if (choice.style?.length) q.set('style', choice.style.join(','));
  if (choice.wear?.length) q.set('wear', choice.wear.join(','));
  if (sort) q.set('sort', sort);
  const s = q.toString();
  return `/collections${cat.length === 1 ? `/${cat[0]}` : ''}${s ? `?${s}` : ''}`;
}

/** Ticks within one group widen the search, ticks across groups narrow it. `skip` leaves one group out, for its counts. */
export function matches(p: Product, choice: Choice, skip?: Key): boolean {
  return KEYS.every((k) => k === skip || !choice[k].length || choice[k].includes(VALUE[k](p)));
}

/** The different values a list of pieces has for one group, in the order they first appear. */
export function valuesOf(list: Product[], key: Key): string[] {
  return [...new Set(list.map(VALUE[key]))].filter(Boolean);
}
