# Sync API (Phase 4)

Optional, account-free sync for progress and classroom feedback. The app works
without it; `VITE_SYNC_URL` is the only switch.

- **Code:** `workers/sync/src/sync.ts` (framework-free, unit-tested with a fake store).
- **Storage:** Cloudflare D1, table `sync_records` (`workers/sync/migrations/`).
- **Client:** `apps/web/src/lib/sync.ts`, UI at `/data` (`apps/web/src/screens/SyncPage.tsx`).

## Model

1. The client generates a **32-byte key**, base64url-encoded to 43 characters.
2. The key is kept in this browser (`volt.sync.v1`) and used as a bearer token.
3. The Worker stores only `SHA-256(key)` as `key_hash`. There is no way to recover
   a lost key — that is the point.
4. The payload is the same JSON that **Download backup** produces:

```json
{
  "app": "volt",
  "version": 1,
  "exportedAt": "2026-12-15T10:00:00.000Z",
  "progress": { "lessons": {}, "activity": {}, "badges": {}, "totalXp": 0 },
  "feedback": {}
}
```

No name, email, phone, school or device ID fields exist. Notes are free text, so
the UI warns students not to type personal details.

Sync is **manual and last-write-wins**: "Send this device" replaces the cloud copy,
"Restore from cloud" replaces the local copy after a confirmation panel.

## Endpoints

| Method | Path | Auth | Result |
| --- | --- | --- | --- |
| `GET` | `/` | none | `{ "name": "volt-sync", "version": 1 }` |
| `GET` | `/health` | none | `{ "ok": true }` |
| `GET` | `/v1/sync` | `Bearer <key>` | `{ updatedAt, snapshot }` or `404 not_found` |
| `PUT` | `/v1/sync` | `Bearer <key>` | `{ updatedAt }`; body must be a valid snapshot ≤ 128 KiB |
| `DELETE` | `/v1/sync` | `Bearer <key>` | `{ deleted: true }` (idempotent) |
| `OPTIONS` | any | none | CORS preflight |

Errors are JSON: `401 missing_or_invalid_key`, `400 invalid_json`,
`400 invalid_snapshot`, `404 not_found`, `405 method_not_allowed`,
`413 payload_too_large`.

The server re-checks the snapshot shape but does not trust client bookkeeping; the
client sanitizes incoming data too (`parseSnapshot` drops unknown screen types,
widget kinds, feedback reasons, negative XP and malformed dates).

## Local development

```bash
cd workers/sync
pnpm exec wrangler d1 migrations apply volt-sync --local
pnpm exec wrangler dev --local --port 8788   # http://localhost:8788
```

Then run the player with the same origin:

```bash
cd apps/web
VITE_SYNC_URL=http://localhost:8788 pnpm dev   # or pnpm build && pnpm preview
```

Unit tests: `pnpm --filter @volt/sync test`. They exercise the handler against an
in-memory store, so no Wrangler or D1 is needed.

## First deploy

```bash
cd workers/sync
pnpm exec wrangler login
pnpm exec wrangler d1 create volt-sync          # copy the printed database_id
# paste the id into wrangler.toml, then:
pnpm exec wrangler d1 migrations apply volt-sync --remote
pnpm exec wrangler deploy                        # https://volt-sync.<account>.workers.dev
```

Set `ALLOWED_ORIGIN` in `wrangler.toml` to the Pages origin before going public
(`"*"` is convenient while testing). Build the site with
`VITE_SYNC_URL=https://volt-sync.<account>.workers.dev`.

## Deleting data

- **Delete cloud copy** in the UI calls `DELETE /v1/sync` for the current key.
- **Forget this key** removes the key from the browser. Without the key the cloud
  row is unreadable and unreachable.
- There is no admin read path and no server-side copy of the key.
