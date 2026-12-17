import { Link } from 'react-router-dom';
import { CalendarCheck, PiggyBank, RefreshCw } from 'lucide-react';
import { GajMark, Heading, WRAP } from './kit';

const STEPS: [string, string][] = [
['Choose your amount', 'Pick what is comfortable each month.'],
['Pay every month', 'We note each payment in your record.'],
['Take home jewellery', 'Use what you have saved on a piece you love.']];


const OTHERS = [
{ Icon: CalendarCheck, title: 'Book gold in advance', text: 'Found a piece before the wedding date? Pay part of it now and collect it when you are ready.', ask: 'Advance gold booking' },
{ Icon: RefreshCw, title: 'Exchange old gold', text: 'Bring in gold you no longer wear. We weigh and test it in front of you, then put its value towards something new.', ask: 'Old gold exchange' }];


/** The savings scheme in three steps, and the store's two other ways to buy. `page`: used as the schemes page itself. */
export function Schemes({ page = false }: {page?: boolean;}) {
  return (
    <section className={page ? 'py-10 sm:py-14' : 'bg-[var(--p-tint)] py-14 sm:py-20'}>
      <div className={WRAP}>
        {!page && <Heading title="Gajlaxmi schemes" to="/gold-plan" label="All schemes" />}
        <div className="p-on-coral relative overflow-hidden rounded-[16px] bg-[linear-gradient(115deg,var(--p-coral),var(--p-deep)_60%,var(--p-dark))] text-white">
          <GajMark className="pointer-events-none absolute -bottom-24 left-[34%] w-72 opacity-[0.10]" />
          <div className="relative grid gap-9 p-6 sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16 lg:p-14">
            <div>
              <PiggyBank aria-hidden className="h-10 w-10" strokeWidth={1.2} />
              <h3 className="p-display mt-4 text-[clamp(1.8rem,3vw,2.7rem)]">Gold savings scheme</h3>
              <p className="mt-3 max-w-[30rem] text-[16px] leading-relaxed lg:text-[17px]">Save a little every month and the jewellery is ready when the day comes.</p>
              <Link to="/contact?piece=Gold%20savings%20scheme" className="p-btn p-btn-white mt-7">Ask to join</Link>
            </div>
            <ol className="divide-y divide-white/30 border-y border-white/30">
              {STEPS.map(([t, d], i) =>
              <li key={t} className="flex items-center gap-5 py-5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white text-[16px] font-bold">{i + 1}</span>
                  <span><span className="block text-[17px] font-bold">{t}</span><span className="mt-0.5 block text-[15px] leading-relaxed">{d}</span></span>
                </li>
              )}
            </ol>
          </div>
        </div>
        <div className="mt-4 grid gap-4 sm:mt-5 sm:gap-5 md:grid-cols-2">
          {OTHERS.map(({ Icon, title, text, ask }) =>
          <div key={title} className="flex gap-5 rounded-[14px] border border-[var(--p-line)] bg-white p-6 sm:p-8">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[#fde4e4] text-[var(--p-deep)]"><Icon aria-hidden className="h-7 w-7" strokeWidth={1.3} /></span>
              <div><h3 className="p-display text-[1.4rem]">{title}</h3><p className="mt-2 text-[15.5px] leading-relaxed">{text}</p><Link to={`/contact?piece=${encodeURIComponent(ask)}`} className="mt-2 inline-flex min-h-[44px] items-center text-[15px] font-semibold text-[var(--p-deep)] underline underline-offset-4">Ask about this</Link></div>
            </div>
          )}
        </div>
        {page && <p className="mt-8 max-w-2xl text-[16px] leading-relaxed">Ask us for the current terms in writing before you join any scheme.</p>}
      </div>
    </section>);

}
