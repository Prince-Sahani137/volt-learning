# Deploying Volt

Target setup: **`study.princesahani.site`** for the app, **`sync.princesahani.site`** for the optional sync API. Both can run on Cloudflare's free plan; nothing here needs a VPS.

```
study.princesahani.site  →  Cloudflare Pages (static build, free)
sync.princesahani.site   →  Cloudflare Worker + D1 (free tier)
```

The app works without sync. If `VITE_SYNC_URL` is unset, the `/data` page shows
export/import only and the cloud buttons stay disabled.

## 0. What it costs

| Piece | Free plan allowance | Volt's usage |
|---|---|---|
| Pages | 500 builds/month, 20,000 files, unlimited requests/bandwidth | ~40 files, a few builds a week |
| Workers | 100,000 requests/day, 10 ms CPU/request | a handful of sync calls per student |
| D1 | 5 GB storage, 5M rows read/day, 100k rows written/day | one row per student snapshot |
| DNS / TLS | included | — |

Total: **₹0/month**. Keep the ₹600 for the domain renewal.

A 2 GB VPS at Hetzner/DigitalOcean is roughly ₹350–450/month, so ₹600 covers
about six weeks, not three months. A VPS only makes sense later if you add a
service Cloudflare can't run (long-running Python, cron jobs, a database that
needs extensions).

## 1. Point the domain at Cloudflare

1. Create a Cloudflare account and **Add a site** → `princesahani.site`.
2. Cloudflare shows two nameservers. At your registrar, replace the existing
   nameservers with those two.
3. Wait for the zone to become **Active** (usually minutes, up to 24 h).

## 2. Deploy the static app (Pages)

The repo has no git remote yet, so the simplest path is a direct upload from
your PC:

```bash
cd ~/Projects/volt
VITE_SYNC_URL=https://sync.princesahani.site pnpm build
pnpm exec wrangler pages deploy apps/web/dist --project-name volt
```

`VITE_SYNC_URL` is baked in at build time — rebuild whenever it changes.

Then in **Workers & Pages → volt → Custom domains → Set up a custom domain**:
add `study.princesahani.site`. Cloudflare creates the DNS record for you.

If you later push the repo to GitHub, switch the project to Git builds with:

| Setting | Value |
|---|---|
| Build command | `pnpm build` |
| Build output directory | `apps/web/dist` |
| Root directory | `/` |
| `NODE_VERSION` | `22` |
| `VITE_SYNC_URL` | `https://sync.princesahani.site` |

## 3. Deploy the sync API (Worker + D1)

```bash
cd ~/Projects/volt/workers/sync
pnpm exec wrangler login
pnpm exec wrangler d1 create volt-sync
```

Copy the `database_id` it prints into `wrangler.toml`, then:

```bash
pnpm exec wrangler d1 migrations apply volt-sync --remote
pnpm exec wrangler deploy --var ALLOWED_ORIGIN:https://study.princesahani.site
```

Attach the custom domain in **Worker → Settings → Domains & Routes → Add custom
domain**: `sync.princesahani.site`.

Smoke test:

```bash
curl -s https://sync.princesahani.site/health
# {"ok":true}

curl -s -i https://sync.princesahani.site/health | grep -i cache-control
# cache-control: no-store
```

Add a **WAF rate-limiting rule** on `/v1/sync` before sharing the link (the free
plan includes a limited number of rate-limiting rules).

## 4. Keep the CSP in sync

`apps/web/public/_headers` allows `connect-src 'self' https://sync.princesahani.site`.
If you deploy the Worker under `*.workers.dev` instead of the custom domain, add
that origin or sync will be blocked by the browser.

## 5. Alternative: run the API on your PC

Possible for testing, not for students. A home PC behind a router or CGNAT needs
a tunnel; **Cloudflare Tunnel** is free and gives HTTPS without port forwarding.

```bash
# once
cloudflared tunnel login
cloudflared tunnel create volt-sync
cloudflared tunnel route dns volt-sync sync.princesahani.site
```

Then run the Worker locally and point the tunnel at it:

```bash
cd ~/Projects/volt/workers/sync
pnpm exec wrangler d1 migrations apply volt-sync --local
pnpm exec wrangler dev --local --port 8788

# in a second terminal
cloudflared tunnel run --url http://localhost:8788 volt-sync
```

Caveats: the PC must stay awake and online, a power cut takes sync down, local D1
lives on that disk (back it up), and you are exposing a service from your home
network — keep the tunnel scoped to port 8788 only. This is fine for a demo,
not for a classroom that expects sync to work.

## 6. Verify after deploy

- [ ] `https://study.princesahani.site` loads, install prompt appears, offline reload works.
- [ ] `curl -sI https://study.princesahani.site | grep -i content-security-policy` returns the CSP.
- [ ] A lesson plays; a slider widget solves; audio and voice work.
- [ ] `/data` → create key → Send → open in a second browser → Restore.
- [ ] `curl -s https://sync.princesahani.site/health` → `{"ok":true}`.
- [ ] Sync works from the deployed origin (no CORS or CSP errors in the console).
- [ ] `pnpm audit` clean.

## 7. Updating the site

```bash
cd ~/Projects/volt
VITE_SYNC_URL=https://sync.princesahani.site pnpm build
pnpm exec wrangler pages deploy apps/web/dist --project-name volt
```

Content changes only need a rebuild; the Worker only changes when
`workers/sync` changes.
