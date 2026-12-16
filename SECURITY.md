# Security

Volt is a static, account-free learning app. The full security model — data
inventory, threat table, CSP, sync Worker controls and a deployment checklist —
lives in [`docs/security.md`](docs/security.md).

Quick version:

- No accounts, no cookies, no analytics, no PII fields.
- Progress lives in `localStorage`; optional sync uses a 256-bit client-generated
  key, and the server stores only its SHA-256 hash.
- The site ships a strict CSP (`script-src 'self'`), `X-Frame-Options: DENY`,
  `nosniff`, `Referrer-Policy` and HSTS via `apps/web/public/_headers`.
- Sync responses are `Cache-Control: no-store`; uploads are size-capped and
  shape-checked; every D1 query is parameterised.
- `pnpm audit` is clean. Run it again after dependency changes.

Report issues privately to the maintainer rather than opening a public issue
with a working exploit.
