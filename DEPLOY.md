# Deploy — Jewellery website SaaS

Live at **https://jewellery.advinova.com** since 13-10-26.

## Server Facts

`verified: 13-10-26 · ssh clients (probe) + public curl/openssl from outside`

| | |
|---|---|
| Box | KIT clients server `168.144.73.206` (`ssh clients`) — **shared with other clients' apps** |
| DNS | `jewellery.advinova.com` A → `168.144.73.206` |
| TLS | Caddy, Let's Encrypt `CN=jewellery.advinova.com` (issued 13-10-26, to 11-01-27); HTTP → HTTPS 308 |
| Caddy site | `/etc/caddy/sites-available/jewellery.advinova.com.caddy` (copy of [`deploy/Caddyfile`](deploy/Caddyfile)), symlinked into `sites-enabled/` |
| Client domains | `shrilaxmijewellers.com` (+ `www` → 301 to apex) — own file `/etc/caddy/sites-available/shrilaxmijewellers.com.caddy`, same app, named hosts only. DNS at GoDaddy: A `@` → `168.144.73.206`, CNAME `www` → apex. Let's Encrypt cert issued 13-10-26 (to 11-01-27). The app maps the host to a tenant by `tenants.domain` — until a tenant has `domain = shrilaxmijewellers.com` the site answers *"No website is set up for this domain."* `verified: 13-10-26 · curl + openssl from outside` |
| App user | `jewellery` (system user, no sudo) |
| Code | `/opt/jewellery-saas/repo` — branch `master` (switched 13-10-26, deployed `7ca63d2`) |
| GitHub auth | read-only deploy key `/home/jewellery/.ssh/id_ed25519` ("clients box (jewellery-saas) - read-only deploy") |
| Service | systemd `jewellery-saas` → `node src/server.js` on `:4001` (ufw blocks it from outside) |
| Frontend | `npm run build` → `/opt/jewellery-saas/repo/dist`, served by Caddy; `.env` = `VITE_API_URL=/api` |
| Database | MariaDB 10.11, DB `jewellery_saas`, user `jewellery`@`127.0.0.1` |
| Secrets | `/etc/jewellery-saas/env` (640 root:jewellery) — never in the repo |
| Logins | `admin` = super admin (`/super-admin`); `giriraj` = demo client editor (`/admin-login`). Passwords generated per account, held in `/root/jewellery-saas-credentials` (600 root) |
| Uploads | `/opt/jewellery-saas/repo/server/uploads/<slug>/` |
| Backups | nightly 03:05 UTC → `/var/backups/jewellery-saas/` (DB dump + uploads tar, keep 14). Restore-tested 13-10-26. Pre-deploy dumps also land there. **No offsite copy.** |

## Jaydeep's access (granted 13-10-26 — full project rights, this app only)

`ssh jaydeep@168.144.73.206`, then (also in `~/ACCESS-jewellery-saas.md` on the box):

| Do this | Command |
|---|---|
| Deploy | `sudo jewellery-saas-deploy` |
| Logs | `sudo jewellery-saas-logs -n 200` (`-f` follow, `--since`, `-p err`) |
| App logins (admin / giriraj) | `sudo jewellery-saas-logins` |
| Start / stop / restart / status | `sudo systemctl restart jewellery-saas` |
| Shell as the app user (git, npm, prisma, seed) | `sudo -iu jewellery` |
| Database (no password — unix socket) | `mysql jewellery_saas`; scratch DBs `jewellery_rehearse_*` |
| App DB credential | `sudo jewellery-saas-db-password show` · `rotate` (auto-rolls back if the app stops answering) |

**Refused by the server, not by this doc** (27 acceptance checks, run as him, 0 failures — script
`/root/jewellery-saas-verify-jaydeep.sh`): root shell, other units and their logs, Caddy reload/edit,
other apps' users/env files, other databases, `mysql` system tables. Caddy/DNS/TLS changes → Darshan.

## Redeploy

```bash
sudo jewellery-saas-deploy
```

Pre-flight (RAM/disk) → refuses a dirty tree → pull the checked-out branch → `npm ci` if a lockfile changed →
DB dump → `prisma db push` only if the schema changed (never `--accept-data-loss`) → build → restart →
health check → **auto-rollback of code** on failure. Log: `/var/log/jewellery-saas-deploys.log`.

## Not set up yet

- **Client custom domains and `<slug>.` subdomains are not served.** `PLATFORM_DOMAIN` is empty and Caddy
  serves one named host. Turning them on needs wildcard DNS plus a *scoped* on-demand-TLS block — never a
  catch-all on this shared box. Until then a client site is reachable at `/?site=<slug>`.
- AI copy (`ANTHROPIC_API_KEY`) and Unsplash photos are off — issuing those keys is a secrets decision.
- No canary, no offsite backup, no password reset / account management screen.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Home page 403 | Caddy can't traverse `/opt/jewellery-saas` | it must be `755` (no secrets live under `/opt`) |
| `Refusing to start: JWT_SECRET…` | env file missing/short secret | check `/etc/jewellery-saas/env` |
| Login says `Invalid credentials` | wrong password, or seed not run | passwords are in `/root/jewellery-saas-credentials` |
| `No website is set up for this domain` (404) | host matches no client | expected on the platform host; use `/?site=<slug>` |
| Logs | | `journalctl -u jewellery-saas -n 100` |

## Adding a client's own domain (done once for shrilaxmijewellers.com, 13-10-26)

1. Client's DNS: A `@` → `168.144.73.206`, CNAME `www` → `@`. Check with `nslookup <domain> 1.1.1.1`.
2. Darshan / dOps: copy `/etc/caddy/sites-available/shrilaxmijewellers.com.caddy` to `<domain>.caddy`, change the two hostnames, symlink into `sites-enabled/`, `caddy validate` then `systemctl reload caddy`. Never a catch-all block.
3. Jaydeep: the client must exist on live (`server/scripts/copy-site-to-live.mjs <slug>` from his laptop), then in `/super-admin` set the client's **domain** to `<domain>` (without `www.`).
4. Prove it from outside: `curl -s https://<domain>/api/content` returns the client's content, not a 404.
