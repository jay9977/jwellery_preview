// The store privacy policy as data, shared by the website (React) and the API (server-side
// HTML at /privacy, for crawlers such as Meta's that do not run JavaScript). One text,
// two renderers, so the two can never drift apart.
//
// Each section answers a specific requirement:
//  - Meta Platform Terms 4.a / Privacy Policy Expectations: what is collected, how and why
//    it is used, and a working way to request deletion, on a public, clearly labelled page;
//  - DPDP Act 2023 s.5 and DPDP Rules 2025 r.3: itemised personal data, each purpose with the
//    service it enables, how to withdraw consent, exercise rights (ss.11-14) and complain to
//    the Data Protection Board;
//  - IT (Reasonable Security Practices) Rules 2011 r.4 and 5(9): types of data, purpose,
//    disclosure, security practices, and a named Grievance Officer answering within a month.
// It describes what the website actually collects: contact form, newsletter, WhatsApp/call
// buttons and a first-party visitor cookie (src/utils/leads.ts).
//
// Inline text is an array of pieces: a string, { b }, { em } or { href, text }.
// Blocks are { p }, { ul }, { ol } or { table: { head, rows } }.

export const PRIVACY_UPDATED = '23 October 2026';
const OPERATOR = 'Kothari IT Services Private Limited';
const OPERATOR_EMAIL = 'info@kothariit.com';

/** A logo-style name in capitals reads as shouting in running text: "GIRIRAJ JEWELLERS" -> "Giriraj Jewellers". */
export function displayName(raw) {
  const n = String(raw ?? '').trim();
  return n && n === n.toUpperCase() ? n.toLowerCase().replace(/(^|\s)\p{L}/gu, (ch) => ch.toUpperCase()) : n;
}

/**
 * @param {object} content  the site's content document
 * @param {string} host     the domain the page is served on
 */
export function buildPrivacy(content, host = '') {
  const brand = content?.brand ?? {};
  const c = content?.sections?.contact ?? {};
  const name = displayName(brand.name) || 'our store';
  const email = c.email || '';
  const phone = c.phone || brand.phone || '';
  const whatsapp = c.whatsapp || phone;
  const address = c.address || '';
  const officer = String(c.grievanceOfficer ?? '').trim() || `The Proprietor, ${name}`;
  const site = String(host ?? '').replace(/^www\./, '');
  const social = (content?.footer?.social ?? []).filter((s) => s.url && s.platform !== 'email').map((s) => s.label).join(', ');

  const contact = [
  ...(email ? ['email ', { href: `mailto:${email}`, text: email }] : []),
  ...(email && phone ? [', '] : []),
  ...(phone ? ['call or WhatsApp ', { href: `tel:${phone.replace(/\s/g, '')}`, text: phone }] : []),
  ...(address ? [`, or visit us at ${address}`] : [])];


  const sections = [
  ['Who we are', [
  { p: [{ b: name }, address ? `, ${address},` : '', ` owns this website${site ? ` (${site})` : ''} and is the `, { em: 'data fiduciary' }, ' for your personal data: we decide why and how it is used, and we are responsible for it.'] },
  { p: [`${OPERATOR} (“KIT”) builds and hosts the website for us and acts as our `, { em: 'data processor' }, '. KIT stores the data on our instructions and does not use it for any purpose of its own.'] }]],

  ['What we collect, why, and what you get', [
  { p: ['We collect only what is needed for the purpose shown against it.'] },
  { table: {
      head: ['Personal data', 'When we collect it', 'What it is used for, and what you get'],
      rows: [
      ['Name, phone number, email address, your message', 'Contact and enquiry forms, “Send an enquiry”, appointment requests', 'A reply with prices, availability and design details, and a visit or video call arranged for you'],
      ['Email address', 'Newsletter sign-up', 'News of new collections and offers, only while you stay subscribed'],
      ['Phone number and the messages you send', 'WhatsApp and call buttons; our Instagram and Facebook pages', 'Answers to your questions and follow-up on the piece you asked about'],
      ['A random visitor number (cookie), pages and pieces viewed, referring website, campaign tags, device type, time of visit', 'Collected automatically while you browse', 'A website that shows the collections people look for, and protection against misuse'],
      ['Name, address, phone, and the details tax law requires', 'In-store or confirmed orders', 'Your purchase, its invoice, delivery and after-sales service']]
    } },
  { p: ['We do not ask for or store passwords, bank, card or UPI details, biometric data or government ID numbers on this website. Payments happen in store or through your own bank or payment app.'] }]],

  ['Meta: Facebook, Instagram and WhatsApp', [
  { p: [`${name} ${social ? `has pages on ${social}, and ` : ''}uses Meta’s business tools, such as WhatsApp Business and Instagram and Facebook messaging, and may use Meta lead forms or advertising to reach customers.`] },
  { p: ['When you message us there or submit a Meta lead form, we receive the details you choose to share (usually your name, phone number, email and message) and use them only to reply and follow up on your enquiry, as set out in the table above. Meta also processes this information under its own terms and ', { href: 'https://www.facebook.com/privacy/policy/', text: 'Privacy Policy' }, '.'] },
  { p: ['This website does not use the Meta Pixel or any other advertising tracker. To stop WhatsApp messages from us, reply ', { b: 'STOP' }, ' or block our number.'] }]],

  ['Consent, and how to withdraw it', [
  { p: ['We process your data with your consent, which you give when you send a form, join the newsletter or message us, and where it is needed to complete a purchase or meet a legal duty.'] },
  { p: ['You can withdraw consent as easily as you gave it: use the unsubscribe link in any email, reply STOP on WhatsApp, or ', ...contact, '. Withdrawal does not affect what was done before it, and we stop using your data for that purpose.'] }]],

  ['Who we share it with', [
  { p: ['We never sell or rent your personal data. We share it only with:'] },
  { ul: [
    [`${OPERATOR}, our website and hosting partner (data processor);`],
    ['Meta (WhatsApp, Instagram, Facebook), when you choose to talk to us there;'],
    ['delivery, insurance and hallmarking partners, only to complete an order you place;'],
    ['government, tax or law-enforcement authorities, when the law requires it.']] },
  { p: ['Your data is stored on servers in India.'] }]],

  ['How long we keep it', [
  { ul: [
    ['Enquiries and messages: up to three years after your last contact, so we can help with later questions.'],
    ['Newsletter email: until you unsubscribe.'],
    ['Purchase and invoice records: as long as tax law requires (currently eight years).'],
    ['Visit information: up to two years.']] }]],

  ['How we protect it', [
  { p: [`We follow reasonable security practices: the website works only over an encrypted connection (HTTPS); data is kept on secured servers with daily backups; and only authorised staff of ${name} and KIT can reach it, through individual password-protected accounts. If a breach affects your data, we will inform you and the authorities as the law requires.`] }]],

  ['Your rights', [
  { p: ['Under the Digital Personal Data Protection Act, 2023 you may:'] },
  { ul: [
    [{ b: 'Access:' }, ' ask for a summary of the personal data we hold about you, how we use it, and who we have shared it with;'],
    [{ b: 'Correct and update:' }, ' ask us to correct, complete or update it;'],
    [{ b: 'Erase:' }, ' ask us to delete it, unless the law requires us to keep it;'],
    [{ b: 'Withdraw consent' }, ' at any time, as described above;'],
    [{ b: 'Raise a grievance' }, ' with our Grievance Officer, below;'],
    [{ b: 'Nominate' }, ' a person to exercise these rights on your behalf in the event of your death or incapacity.']] },
  { p: ['To use any of these rights, ', ...contact, '.'] }]],

  ['How to request deletion of your data', [
  { p: ['To have your data deleted, including anything you sent us through Facebook, Instagram or WhatsApp:'] },
  { ol: [
    ['Write ', ...(email ? ['to ', { href: `mailto:${email}?subject=Delete%20my%20data`, text: email }] : ['to us']), ...(whatsapp ? [` or send a WhatsApp message to ${whatsapp}`] : []), ' with the subject “Delete my data”.'],
    ['Include the name and the phone number or email address you used with us, so we can find your records.'],
    ['We delete your data and confirm it to you within 30 days. Only records the law requires us to keep, such as invoices, are retained, and only for that purpose.']] },
  { p: ['You can remove the visitor cookie yourself by clearing this website’s cookies in your browser.'] }]],

  ['Grievance Officer and complaints', [
  { p: ['Our Grievance Officer is ', { b: officer }, '. To raise a concern, ', ...contact, '.'] },
  { p: ['We acknowledge every grievance and resolve it within one month of receiving it.'] },
  { p: ['If you are not satisfied with our response, you may complain to the Data Protection Board of India under the Digital Personal Data Protection Act, 2023.'] }]],

  ['Cookies', [
  { p: ['We use one first-party cookie to recognise a returning visitor, and your browser’s own storage for small conveniences, such as remembering that you have already seen the opening animation. We use no advertising or third-party tracking cookies. If you block cookies, the website still works.'] }]],

  ['Children', [
  { p: ['This website is meant for adults. We do not knowingly collect personal data from anyone under 18. A parent or guardian who believes a child has sent us their details can contact us, and we will delete them.'] }]],

  ['Changes to this policy', [
  { p: ['We may update this policy when our practices or the law change. The date at the top shows the current version, and important changes are highlighted on this page.'] }]],

  ['Contact', [
  { p: [{ b: name }, address ? `, ${address}` : '', '. To reach us, ', ...contact, '.'] },
  { p: ['Website and hosting: ', `${OPERATOR}, `, { href: `mailto:${OPERATOR_EMAIL}`, text: OPERATOR_EMAIL }, '.'] }]]];



  return {
    name,
    title: `Privacy Policy · ${name}`,
    updated: PRIVACY_UPDATED,
    intro: `This policy explains what personal data ${name} collects through this website and through our WhatsApp, Instagram and Facebook accounts, why we collect it, who we share it with, and the rights you have. It is written to meet the Digital Personal Data Protection Act, 2023, the Information Technology Act, 2000 and its rules, and Meta’s platform requirements.`,
    sections
  };
}

const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const inline = (parts) => parts.map((x) => typeof x === 'string' ? esc(x) : x.b ? `<strong>${esc(x.b)}</strong>` : x.em ? `<em>${esc(x.em)}</em>` : `<a href="${esc(x.href)}">${esc(x.text)}</a>`).join('');
const block = (bk) =>
bk.p ? `<p>${inline(bk.p)}</p>` :
bk.ul ? `<ul>${bk.ul.map((li) => `<li>${inline(li)}</li>`).join('')}</ul>` :
bk.ol ? `<ol>${bk.ol.map((li) => `<li>${inline(li)}</li>`).join('')}</ol>` :
`<div class="t"><table><thead><tr>${bk.table.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${bk.table.rows.map((r) => `<tr>${r.map((v) => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

/** A complete, standalone HTML page: readable with no JavaScript, styled in the store's colours. */
export function privacyHtml(content, host) {
  const d = buildPrivacy(content, host);
  const col = content?.theme?.colors ?? {};
  const ink = col.ink || '#24101a', accent = col.accent || '#7a2350', cream = col.cream || '#fbf7f0';
  const logo = content?.brand?.headerLogo || content?.brand?.logo || '';
  const url = host ? `https://${String(host).replace(/^www\./, '')}/privacy` : '';
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(d.title)}</title>
<meta name="description" content="${esc(`How ${d.name} collects, uses and protects your personal data, and how to request its deletion.`)}">
<meta name="robots" content="index,follow">${url ? `\n<link rel="canonical" href="${esc(url)}"><meta property="og:url" content="${esc(url)}">` : ''}
<meta property="og:title" content="${esc(d.title)}"><meta property="og:type" content="website">
<style>
*{box-sizing:border-box}body{margin:0;background:${cream};color:${ink};font:16px/1.7 Georgia,'Times New Roman',serif}
header{border-bottom:1px solid ${ink}1a;padding:18px 20px;text-align:center}header a{color:inherit;text-decoration:none;font-size:20px}header img{height:48px;width:auto}
main{max-width:760px;margin:0 auto;padding:48px 20px 80px}.eyebrow{font:600 11px/1 system-ui,sans-serif;letter-spacing:.3em;text-transform:uppercase;color:${accent}}
h1{font-weight:400;font-size:44px;line-height:1.1;margin:14px 0 8px}h2{font-weight:400;font-size:24px;margin:0 0 12px}
section{border-top:1px solid ${ink}1a;padding:28px 0}p,li{color:${ink}cc}a{color:${accent}}ul,ol{padding-left:22px}
nav ol{columns:2;column-gap:32px;padding-left:20px}@media(max-width:600px){nav ol{columns:1}h1{font-size:34px}}
.t{overflow-x:auto}table{border-collapse:collapse;width:100%;min-width:560px;font-size:14px}th,td{text-align:left;vertical-align:top;border-bottom:1px solid ${ink}1a;padding:10px 12px 10px 0}
footer{text-align:center;font:13px system-ui,sans-serif;color:${ink}99;padding:0 20px 40px}
</style></head><body>
<header><a href="/">${logo ? `<img src="${esc(logo)}" alt="${esc(d.name)}">` : esc(d.name)}</a></header>
<main>
<p class="eyebrow">Legal</p><h1>Privacy Policy</h1><p>Last updated: ${esc(d.updated)}</p><p>${esc(d.intro)}</p>
<nav aria-label="On this page"><ol>${d.sections.map(([t], i) => `<li><a href="#p-${i + 1}">${esc(t)}</a></li>`).join('')}</ol></nav>
${d.sections.map(([t, blocks], i) => `<section id="p-${i + 1}"><h2>${i + 1}. ${esc(t)}</h2>${blocks.map(block).join('')}</section>`).join('\n')}
</main>
<footer><a href="/">${esc(d.name)}</a></footer>
</body></html>`;
}
