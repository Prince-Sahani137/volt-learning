# Volt security model

Volt is a static learning app with no accounts. This document covers what is
protected, how, and what is deliberately out of scope. It is aimed at
contributors and at anyone deploying the sync Worker.

## What Volt stores

| Data | Where | Notes |
|---|---|---|
| Lesson content | Static files in the build | Public, CC BY-SA 4.0 |
| Progress, XP, badges, streak | `localStorage` (`volt.progress.v1`) | Device-only unless the student opts into sync |
| Settings | `localStorage` (`volt.settings.v1`) | Sound, voice, theme; teacher mode is session-only |
| Classroom feedback | `localStorage` (`volt.feedback.v1`) | Free text, capped at 240 characters per screen |
| Sync key | `localStorage` (`volt.store.v1`) | 32 random bytes, base64url, 43 characters |
| Cloud snapshot | D1 via the sync Worker | Same JSON the student can export |

No analytics, no cookies, no third-party requests, no PII fields. Fonts are
bundled (`@fontsource`), so the page does not call Google Fonts.

## Threat model

| Threat | Mitigation |
|---|---|
| Stolen sync key | 256-bit random key, masked in the UI, only sent as a bearer token over HTTPS. There is no account to recover, so a lost key cannot be reset — that is by design. |
| XSS through lesson JSON or feedback | React escapes all text; there is no `dangerouslySetInnerHTML`, `innerHTML`, `eval`, or `new Function` in the app. Lesson sources are `http(s)` only and open with `rel="noreferrer noopener"`. |
| XSS through a synced snapshot | The Worker shape-checks uploads, and the client re-validates every field with `parseSnapshot` before applying it. |
| Clickjacking | `X-Frame-Options: DENY` and `frame-ancestors 'none'`. |
| Script injection through a dependency or build step | Strict CSP with `script-src 'self'`; the theme bootstrap is an external file (`theme-init.js`) so no inline script is needed. |
| Data leaks through caching | Sync responses send `Cache-Control: no-store`; the service worker only caches same-origin app assets. |
| Sniffed content types | `X-Content-Type-Options: nosniff` on the site and the API. |
| Oversized or malformed uploads | 128 KiB cap checked against both `Content-Length` and the actual byte length, `application/json` required, shape check before writing. |
| Key guessing | 256 bits of entropy; SHA-256 lookup on the server; no timing-sensitive comparison of the key itself. |
| SQL injection | Every D1 statement is parameterised (`?1`). |

## Content-Security-Policy

Shipped by `apps/web/public/_headers` (Cloudflare Pages):

```
default-src 'self';
script-src 'self';
style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:;
font-src 'self';
connect-src 'self' https:;
worker-src 'self';
manifest-src 'self';
media-src 'self';
object-src 'none';
base-uri 'self';
form-action 'self';
frame-ancestors 'none'
```

- `style-src 'unsafe-inline'` is required because widgets set inline SVG/style
  attributes. There is no user-controlled CSS.
- `connect-src https:` keeps optional sync working without hard-coding a Worker
  hostname. If you deploy sync, tighten it to your Worker origin, for example
  `connect-src 'self' https://volt-sync.example.workers.dev`.
- `script-src 'self'` is the important one: no inline `<script>`, no `eval`.

Verify headers after deploying:

```sh
curl -sI https://your-site/ | grep -iE "content-security|frame|referrer|permissions|strict-transport"
```

## Sync Worker

- Anonymous and key-only: the client sends `Authorization: Bearer <key>`; the
  Worker stores only `SHA-256(key)`, so a database dump does not reveal keys.
- `GET`, `PUT`, `DELETE` on `/v1/sync`; `GET /` and `GET /health` are smoke
  tests. Unknown routes return 404, unknown methods 405.
- Payloads must be JSON and match the Volt snapshot shape; the stored snapshot
  is the same JSON the student can export.
- `ALLOWED_ORIGIN` defaults to `*`. Set it to your Pages origin after deploy so
  other sites cannot call the API from a browser (the key is still required).
- There is no rate limiting in the Worker. Add a Cloudflare WAF rate-limiting
  rule on `/v1/sync` before a public launch; without one an attacker holding a
  valid key can write repeatedly, and anyone can grow the database by minting
  new keys (128 KiB per record).
- Snapshots never expire. Add a scheduled cleanup if that matters for your
  deployment; `DELETE /v1/sync` is available to students.

## Deployment checklist

- [ ] `ALLOWED_ORIGIN` set to the real site origin, not `*`.
- [ ] D1 `database_id` replaced in `workers/sync/wrangler.toml`.
- [ ] CSP `connect-src` narrowed to the Worker origin, or `https:` kept on
      purpose.
- [ ] Headers verified with `curl -sI` and the browser network panel.
- [ ] A WAF rate-limiting rule on `/v1/sync`.
- [ ] `pnpm audit --prod` clean.
- [ ] Test the app with the CSP active: lessons, widgets, voice, install prompt,
      export/import, sync push/pull/delete.

## Reporting

Volt is a learning project. Report issues privately to the maintainer rather
than opening a public issue with a working exploit. There is no bug bounty.
