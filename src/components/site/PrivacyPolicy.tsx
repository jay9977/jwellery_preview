import { Fragment, useEffect } from 'react';
import { useContent } from '../../hooks/useContent';
import { buildPrivacy, displayName } from '../../shared/privacy.js';
import type { Block, Inline } from '../../shared/privacy.js';

/*
 * The store's privacy policy, rendered from the same data the API serves as plain HTML at
 * /privacy for crawlers (src/shared/privacy.js), so the two never differ.
 */

export { displayName };

type Skin = 'original' | 'kamala';

export function PrivacyPolicy({ skin }: {skin: Skin;}) {
  const { content } = useContent();
  const d = buildPrivacy(content, typeof window === 'undefined' ? '' : window.location.hostname);

  useEffect(() => {
    const before = document.title;
    document.title = d.title;
    return () => {
      document.title = before;
    };
  }, [d.title]);

  const k = skin === 'kamala';
  const h1 = k ? 'k-display k-h1' : 'display display-2 text-ink';
  const h2 = k ? 'k-display text-[1.6rem] leading-tight' : 'display display-4 text-ink';
  const eyebrow = k ? 'k-eyebrow text-[var(--k-ruby)]' : 'eyebrow text-gold';
  const body = k ? 'text-[15px] leading-relaxed text-[var(--k-ink)]/75' : 'body-base text-ink/70';
  const rule = k ? 'border-[var(--k-ink)]/10' : 'border-ink/10';
  const link = k ? 'text-[var(--k-ruby)] underline underline-offset-4' : 'text-emerald underline underline-offset-4';
  const cell = `border-b py-3 pr-4 align-top ${rule}`;

  const inline = (parts: Inline[]) =>
  parts.map((x, i) =>
  typeof x === 'string' ? <Fragment key={i}>{x}</Fragment> :
  'b' in x ? <strong key={i}>{x.b}</strong> :
  'em' in x ? <em key={i}>{x.em}</em> :
  <a key={i} className={link} href={x.href} {...x.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {}}>{x.text}</a>
  );

  const block = (b: Block, i: number) =>
  'p' in b ? <p key={i}>{inline(b.p)}</p> :
  'ul' in b ? <ul key={i} className="list-disc space-y-2 pl-5">{b.ul.map((li, j) => <li key={j}>{inline(li)}</li>)}</ul> :
  'ol' in b ? <ol key={i} className="list-decimal space-y-2 pl-5">{b.ol.map((li, j) => <li key={j}>{inline(li)}</li>)}</ol> :
  <div key={i} className="-mx-1 overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-left text-[14px]">
          <thead><tr>{b.table.head.map((h) => <th key={h} className={cell}>{h}</th>)}</tr></thead>
          <tbody>{b.table.rows.map((r) => <tr key={r[0]}>{r.map((v) => <td key={v} className={cell}>{v}</td>)}</tr>)}</tbody>
        </table>
      </div>;


  return (
    <section className={k ? 'bg-[var(--k-ivory)] px-5 pb-24 pt-32 sm:px-8 sm:pt-40' : 'section-y w-full bg-cream'}>
      <div className={k ? 'mx-auto max-w-3xl' : 'shell max-w-3xl'}>
        <p className={eyebrow}>Legal</p>
        <h1 className={`${h1} mt-4`}>Privacy Policy</h1>
        <p className={`${body} mt-4`}>Last updated: {d.updated}</p>
        <p className={`${body} mt-6`}>{d.intro}</p>
        <nav aria-label="On this page" className={`mt-10 border-y py-6 ${rule}`}>
          <ol className={`grid gap-x-8 gap-y-2 sm:grid-cols-2 ${body}`}>
            {d.sections.map(([t], i) => <li key={t}><a href={`#p-${i + 1}`} className="hover:underline">{i + 1}. {t}</a></li>)}
          </ol>
        </nav>
        {d.sections.map(([t, blocks], i) =>
        <article key={t} id={`p-${i + 1}`} className={`scroll-mt-32 border-b py-9 ${rule}`}>
            <h2 className={h2}>{i + 1}. {t}</h2>
            <div className={`${body} mt-4 space-y-3`}>{blocks.map(block)}</div>
          </article>
        )}
      </div>
    </section>);

}
