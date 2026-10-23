import { useEffect } from 'react';
import { useContent } from '../../hooks/useContent';

/*
 * The store's privacy policy, filled from its own details (name, address, phone, email,
 * domain). Each section answers a specific requirement:
 *  - Meta Platform Terms 4.a / Privacy Policy Expectations: what is collected, how and why it
 *    is used, and a working way to request deletion, on a public, clearly labelled page;
 *  - DPDP Act 2023 s.5 and DPDP Rules 2025 r.3: itemised personal data, each purpose with the
 *    service it enables, how to withdraw consent, exercise rights (ss.11-14) and complain to
 *    the Data Protection Board;
 *  - IT (Reasonable Security Practices) Rules 2011 r.4 and 5(9): types of data, purpose,
 *    disclosure, security practices, and a named Grievance Officer answering within a month.
 * What the website actually collects: contact form, newsletter, WhatsApp/call buttons and a
 * first-party visitor cookie (utils/leads.ts).
 */

export const PRIVACY_UPDATED = '23 October 2026';

/** A logo-style name in capitals reads as shouting in running text: "GIRIRAJ JEWELLERS" -> "Giriraj Jewellers". */
export function displayName(raw: string): string {
  const n = raw.trim();
  return n && n === n.toUpperCase() ? n.toLowerCase().replace(/(^|\s)\p{L}/gu, (ch) => ch.toUpperCase()) : n;
}
const OPERATOR = 'Kothari IT Services Private Limited';
const OPERATOR_EMAIL = 'info@kothariit.com';

type Skin = 'original' | 'kamala';

export function PrivacyPolicy({ skin }: {skin: Skin;}) {
  const { content } = useContent();
  const { brand, sections, footer } = content;
  const c = sections.contact;
  const name = displayName(brand.name) || 'our store';
  const email = c?.email || '';
  const phone = c?.phone || brand.phone || '';
  const whatsapp = c?.whatsapp || phone;
  const address = c?.address || '';
  const officer = c?.grievanceOfficer?.trim() || `The Proprietor, ${name}`;
  const site = typeof window === 'undefined' ? '' : window.location.hostname.replace(/^www\./, '');
  const social = (footer.social ?? []).filter((s) => s.url && s.platform !== 'email').map((s) => s.label).join(', ');

  useEffect(() => {
    const before = document.title;
    document.title = `Privacy Policy · ${name}`;
    return () => {
      document.title = before;
    };
  }, [name]);

  const k = skin === 'kamala';
  const h1 = k ? 'k-display k-h1' : 'display display-2 text-ink';
  const h2 = k ? 'k-display text-[1.6rem] leading-tight' : 'display display-4 text-ink';
  const eyebrow = k ? 'k-eyebrow text-[var(--k-ruby)]' : 'eyebrow text-gold';
  const body = k ? 'text-[15px] leading-relaxed text-[var(--k-ink)]/75' : 'body-base text-ink/70';
  const rule = k ? 'border-[var(--k-ink)]/10' : 'border-ink/10';
  const link = k ? 'text-[var(--k-ruby)] underline underline-offset-4' : 'text-emerald underline underline-offset-4';
  const cell = `border-b py-3 pr-4 align-top ${rule}`;

  const contactLine =
  <>
      {email && <>email <a className={link} href={`mailto:${email}`}>{email}</a></>}
      {email && phone && ', '}
      {phone && <>call or WhatsApp <a className={link} href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a></>}
      {address && <>, or visit us at {address}</>}
    </>;


  const ROWS: [string, string, string][] = [
  ['Name, phone number, email address, your message', 'Contact and enquiry forms, “Send an enquiry”, appointment requests', 'A reply with prices, availability and design details, and a visit or video call arranged for you'],
  ['Email address', 'Newsletter sign-up', 'News of new collections and offers, only while you stay subscribed'],
  ['Phone number and the messages you send', 'WhatsApp and call buttons; our Instagram and Facebook pages', 'Answers to your questions and follow-up on the piece you asked about'],
  ['A random visitor number (cookie), pages and pieces viewed, referring website, campaign tags, device type, time of visit', 'Collected automatically while you browse', 'A website that shows the collections people look for, and protection against misuse'],
  ['Name, address, phone, and the details tax law requires', 'In-store or confirmed orders', 'Your purchase, its invoice, delivery and after-sales service']];


  const S: [string, React.ReactNode][] = [
  ['Who we are', <>
      <p><strong>{name}</strong>{address ? `, ${address},` : ''} owns this website{site ? ` (${site})` : ''} and is the <em>data fiduciary</em> for your personal data: we decide why and how it is used, and we are responsible for it.</p>
      <p>{OPERATOR} (“KIT”) builds and hosts the website for us and acts as our <em>data processor</em>. KIT stores the data on our instructions and does not use it for any purpose of its own.</p>
    </>],
  ['What we collect, why, and what you get', <>
      <p>We collect only what is needed for the purpose shown against it.</p>
      <div className="-mx-1 overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-left text-[14px]">
          <thead>
            <tr><th className={cell}>Personal data</th><th className={cell}>When we collect it</th><th className={cell}>What it is used for, and what you get</th></tr>
          </thead>
          <tbody>{ROWS.map((r) => <tr key={r[0]}>{r.map((v) => <td key={v} className={cell}>{v}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <p>We do not ask for or store passwords, bank, card or UPI details, biometric data or government ID numbers on this website. Payments happen in store or through your own bank or payment app.</p>
    </>],
  ['Meta: Facebook, Instagram and WhatsApp', <>
      <p>{name} {social ? `has pages on ${social}, and ` : ''}uses Meta’s business tools, such as WhatsApp Business and Instagram and Facebook messaging, and may use Meta lead forms or advertising to reach customers.</p>
      <p>When you message us there or submit a Meta lead form, we receive the details you choose to share (usually your name, phone number, email and message) and use them only to reply and follow up on your enquiry, as set out in the table above. Meta also processes this information under its own terms and <a className={link} href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noreferrer">Privacy Policy</a>.</p>
      <p>This website does not use the Meta Pixel or any other advertising tracker. To stop WhatsApp messages from us, reply <strong>STOP</strong> or block our number.</p>
    </>],
  ['Consent, and how to withdraw it', <>
      <p>We process your data with your consent, which you give when you send a form, join the newsletter or message us, and where it is needed to complete a purchase or meet a legal duty.</p>
      <p>You can withdraw consent as easily as you gave it: use the unsubscribe link in any email, reply STOP on WhatsApp, or {contactLine}. Withdrawal does not affect what was done before it, and we stop using your data for that purpose.</p>
    </>],
  ['Who we share it with', <>
      <p>We never sell or rent your personal data. We share it only with:</p>
      <ul className="list-disc space-y-2 pl-5">
        <li>{OPERATOR}, our website and hosting partner (data processor);</li>
        <li>Meta (WhatsApp, Instagram, Facebook), when you choose to talk to us there;</li>
        <li>delivery, insurance and hallmarking partners, only to complete an order you place;</li>
        <li>government, tax or law-enforcement authorities, when the law requires it.</li>
      </ul>
      <p>Your data is stored on servers in India.</p>
    </>],
  ['How long we keep it', <ul className="list-disc space-y-2 pl-5">
      <li>Enquiries and messages: up to three years after your last contact, so we can help with later questions.</li>
      <li>Newsletter email: until you unsubscribe.</li>
      <li>Purchase and invoice records: as long as tax law requires (currently eight years).</li>
      <li>Visit information: up to two years.</li>
    </ul>],
  ['How we protect it', <p>We follow reasonable security practices: the website works only over an encrypted connection (HTTPS); data is kept on secured servers with daily backups; and only authorised staff of {name} and KIT can reach it, through individual password-protected accounts. If a breach affects your data, we will inform you and the authorities as the law requires.</p>],
  ['Your rights', <>
      <p>Under the Digital Personal Data Protection Act, 2023 you may:</p>
      <ul className="list-disc space-y-2 pl-5">
        <li><strong>Access:</strong> ask for a summary of the personal data we hold about you, how we use it, and who we have shared it with;</li>
        <li><strong>Correct and update:</strong> ask us to correct, complete or update it;</li>
        <li><strong>Erase:</strong> ask us to delete it, unless the law requires us to keep it;</li>
        <li><strong>Withdraw consent</strong> at any time, as described above;</li>
        <li><strong>Raise a grievance</strong> with our Grievance Officer, below;</li>
        <li><strong>Nominate</strong> a person to exercise these rights on your behalf in the event of your death or incapacity.</li>
      </ul>
      <p>To use any of these rights, {contactLine}.</p>
    </>],
  ['How to request deletion of your data', <>
      <p>To have your data deleted, including anything you sent us through Facebook, Instagram or WhatsApp:</p>
      <ol className="list-decimal space-y-2 pl-5">
        <li>Write {email ? <>to <a className={link} href={`mailto:${email}?subject=Delete%20my%20data`}>{email}</a></> : 'to us'}{whatsapp ? <> or send a WhatsApp message to {whatsapp}</> : null} with the subject “Delete my data”.</li>
        <li>Include the name and the phone number or email address you used with us, so we can find your records.</li>
        <li>We delete your data and confirm it to you within 30 days. Only records the law requires us to keep, such as invoices, are retained, and only for that purpose.</li>
      </ol>
      <p>You can remove the visitor cookie yourself by clearing this website’s cookies in your browser.</p>
    </>],
  ['Grievance Officer and complaints', <>
      <p>Our Grievance Officer is <strong>{officer}</strong>. To raise a concern, {contactLine}.</p>
      <p>We acknowledge every grievance and resolve it within one month of receiving it.</p>
      <p>If you are not satisfied with our response, you may complain to the Data Protection Board of India under the Digital Personal Data Protection Act, 2023.</p>
    </>],
  ['Cookies', <p>We use one first-party cookie to recognise a returning visitor, and your browser’s own storage for small conveniences, such as remembering that you have already seen the opening animation. We use no advertising or third-party tracking cookies. If you block cookies, the website still works.</p>],
  ['Children', <p>This website is meant for adults. We do not knowingly collect personal data from anyone under 18. A parent or guardian who believes a child has sent us their details can contact us, and we will delete them.</p>],
  ['Changes to this policy', <p>We may update this policy when our practices or the law change. The date at the top shows the current version, and important changes are highlighted on this page.</p>],
  ['Contact', <>
      <p><strong>{name}</strong>{address ? `, ${address}` : ''}. To reach us, {contactLine}.</p>
      <p>Website and hosting: {OPERATOR}, <a className={link} href={`mailto:${OPERATOR_EMAIL}`}>{OPERATOR_EMAIL}</a>.</p>
    </>]];


  return (
    <section className={k ? 'bg-[var(--k-ivory)] px-5 pb-24 pt-32 sm:px-8 sm:pt-40' : 'section-y w-full bg-cream'}>
      <div className={k ? 'mx-auto max-w-3xl' : 'shell max-w-3xl'}>
        <p className={eyebrow}>Legal</p>
        <h1 className={`${h1} mt-4`}>Privacy Policy</h1>
        <p className={`${body} mt-4`}>Last updated: {PRIVACY_UPDATED}</p>
        <p className={`${body} mt-6`}>
          This policy explains what personal data {name} collects through this website and through our WhatsApp, Instagram and
          Facebook accounts, why we collect it, who we share it with, and the rights you have. It is written to meet the Digital
          Personal Data Protection Act, 2023, the Information Technology Act, 2000 and its rules, and Meta’s platform requirements.
        </p>
        <nav aria-label="On this page" className={`mt-10 border-y py-6 ${rule}`}>
          <ol className={`grid gap-x-8 gap-y-2 sm:grid-cols-2 ${body}`}>
            {S.map(([t], i) => <li key={t}><a href={`#p-${i + 1}`} className="hover:underline">{i + 1}. {t}</a></li>)}
          </ol>
        </nav>
        {S.map(([t, b], i) =>
        <article key={t} id={`p-${i + 1}`} className={`scroll-mt-32 border-b py-9 ${rule}`}>
            <h2 className={h2}>{i + 1}. {t}</h2>
            <div className={`${body} mt-4 space-y-3`}>{b}</div>
          </article>
        )}
      </div>
    </section>);

}
