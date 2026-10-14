// Copies client sites from the local API to the live one: content, theme, template and
// uploaded images. A client missing on live is created first (12-month plan).
//
//   LIVE_USER=admin LIVE_PASS=... NEW_CLIENT_PASS=... \
//     node server/scripts/copy-site-to-live.mjs giriraj shree-laxmi-jewellers=shrilaxmijewellers.com
//
// Each argument is a local slug, or `local-slug=live-slug-or-domain` when the client has a
// different slug on live (a domain is looked up among the live clients).
//
// LIVE_PASS: `sudo jewellery-saas-logins` on the server. NEW_CLIENT_PASS: the login password
// LOCAL_PASS: the local super admin password, needed only when a client must be created on live.
// given to any client created on live (min 8 characters); their login email is copied from local.
const LOCAL = process.env.LOCAL_API ?? 'http://localhost:4001/api';
const LIVE = process.env.LIVE_API ?? 'https://jewellery.advinova.com/api';
const { LIVE_USER, LIVE_PASS, NEW_CLIENT_PASS } = process.env;
const slugs = process.argv.slice(2);
if (!LIVE_USER || !LIVE_PASS || !slugs.length) {
  console.error('Usage: LIVE_USER=admin LIVE_PASS=... [NEW_CLIENT_PASS=...] node server/scripts/copy-site-to-live.mjs <slug>...');
  process.exit(1);
}

async function call(url, init = {}) {
  const res = await fetch(url, init);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(`${init.method ?? 'GET'} ${url} -> ${res.status} ${body.error ?? ''}`), { status: res.status });
  return body;
}

async function token(api, email, password) {
  return (await call(`${api}/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password })
  })).token;
}

const live = await token(LIVE, LIVE_USER, LIVE_PASS);
const auth = (slug) => ({ Authorization: `Bearer ${live}`, 'X-Tenant': slug });
/** Local client records (name, phone, login email): only needed to create a client on live. */
const localTenants = async () => (await call(`${LOCAL}/super/tenants`, {
  headers: { Authorization: `Bearer ${await token(LOCAL, process.env.LOCAL_USER ?? 'info@kothariit.com', process.env.LOCAL_PASS)}` }
})).tenants;

let liveTenants;
for (const arg of slugs) {
  const [localSlug, target = localSlug] = arg.split('=');
  let slug = target;
  if (target.includes('.')) {
    liveTenants ??= (await call(`${LIVE}/super/tenants`, { headers: { Authorization: `Bearer ${live}` } })).tenants;
    const host = target.replace(/^www\./, '').toLowerCase();
    slug = liveTenants.find((t) => t.domain?.replace(/^www\./, '').toLowerCase() === host)?.slug;
    if (!slug) throw new Error(`${target}: no live client has this domain.`);
  }
  const { content } = await call(`${LOCAL}/content`, { headers: { 'X-Tenant': localSlug } });

  // Create the client on live if it is not there yet.
  const exists = await call(`${LIVE}/content`, { headers: { 'X-Tenant': slug } }).then(() => true, (e) => {
    if (e.status === 404) return false;
    throw e;
  });
  if (!exists) {
    if (!process.env.LOCAL_PASS) throw new Error(`${slug}: not on live yet; set LOCAL_PASS (local super admin) to create it.`);
    const t = (await localTenants()).find((x) => x.slug === localSlug);
    if (!t) throw new Error(`${slug}: not found locally.`);
    if (!NEW_CLIENT_PASS || NEW_CLIENT_PASS.length < 8) throw new Error(`${slug}: set NEW_CLIENT_PASS (8+ characters) to create it on live.`);
    await call(`${LIVE}/super/tenants`, {
      method: 'POST', headers: { ...auth(slug), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: t.name, slug, plan: '12m', phone: t.phone, email: t.email,
        adminEmail: t.adminEmail, adminPassword: NEW_CLIENT_PASS,
        theme: content.theme?.templateId ? { templateId: content.theme.templateId } : undefined
      })
    });
    console.log(`${slug}: created on live`);
  }

  // Re-upload every image that lives on the local server, and point the content at the copies.
  let json = JSON.stringify(content);
  const localFiles = [...new Set(json.match(/https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/uploads\/[^"\\]+/g) ?? [])];
  for (const src of localFiles) {
    const file = await fetch(src);
    if (!file.ok) throw new Error(`${slug}: could not read ${src}`);
    const form = new FormData();
    form.append('image', new Blob([await file.arrayBuffer()], { type: file.headers.get('content-type') ?? 'image/png' }), src.split('/').pop());
    const { url } = await call(`${LIVE}/upload`, { method: 'POST', headers: auth(slug), body: form });
    json = json.split(src).join(url);
  }

  const { version } = await call(`${LIVE}/content`, { headers: auth(slug) });
  await call(`${LIVE}/content`, {
    method: 'PUT', headers: { ...auth(slug), 'Content-Type': 'application/json' },
    body: JSON.stringify({ content: JSON.parse(json), baseVersion: version })
  });
  console.log(`${slug}: copied (${localFiles.length} images uploaded)`);
}
