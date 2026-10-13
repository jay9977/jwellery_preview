# Jewellery website SaaS — operating protocol

Multi-tenant jewellery-shop website builder: React/Vite frontend + Express/Prisma/MariaDB API.
**Owner: Jaydeep (`jay9977`) — full self-serve** (Darshan, 13-10-26): he opens, merges and deploys
his own PRs; the lead reviews after. Live at **https://jewellery.advinova.com** — server facts,
the deploy command and troubleshooting are in [`DEPLOY.md`](DEPLOY.md).

## Workflow

```
git pull --rebase
git checkout -b dev/jaydeep/<task>       # one short branch per task, off master
# ...commits...
git push -u origin dev/jaydeep/<task>    # open a PR into master, merge it yourself
ssh jaydeep@168.144.73.206              # your own key; the box is shared — see "Never" below
sudo jewellery-saas-deploy               # deploys the checked-out branch; backs up, builds, health-checks, auto-rolls back
```

- Always a PR, even when you merge it yourself — it is the record of what went live.
- Before calling a change done: `npm run build` locally (typecheck + build) and, after deploy,
  open the live page you changed. "It built" is not "it works on the live site".
- Schema changes: `prisma db push` runs inside the deploy **without** `--accept-data-loss`. If it
  refuses, rehearse first: `CREATE DATABASE jewellery_rehearse_<x>` on the box, load the latest
  dump from `/var/backups/jewellery-saas/`, try it there.

## Never

- **On the server, nothing that is not this app.** Your account is scoped to `jewellery-saas`; do
  not try other units, databases, Caddy, DNS or root — ask Darshan for those.
- Never commit secrets. They live in `/etc/jewellery-saas/env` on the box only. Frontend `.env`
  values are baked into the public bundle — never a secret there, and keep `VITE_ADMIN_DEMO_PASSWORD` empty.
- Never add a default/shared password to `seed.js` or any login screen.
- Never add a catch-all `https://` / on-demand-TLS block to `deploy/Caddyfile` — the box is shared.
- Never copy a production dump off the box, or paste client rows into an issue or chat.
- Never force-push `master`.
