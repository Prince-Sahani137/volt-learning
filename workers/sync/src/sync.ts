/**
 * Volt sync API.
 *
 * Anonymous, key-only storage: the client generates a 32-byte key, sends it as a
 * bearer token, and the Worker stores only its SHA-256 hash. There are no accounts
 * and no personal data fields — the payload is the same JSON the app can export.
 */

export const MAX_PAYLOAD_BYTES = 128 * 1024;
export const SYNC_KEY_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = unknown>(): Promise<T | null>;
  run(): Promise<unknown>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

export interface SyncEnv {
  DB: D1Database;
  ALLOWED_ORIGIN?: string;
}

export interface SyncRecord {
  keyHash: string;
  snapshot: string;
  createdAt: string;
  updatedAt: string;
}

export interface SyncStore {
  get(keyHash: string): Promise<SyncRecord | null>;
  put(record: SyncRecord): Promise<void>;
  delete(keyHash: string): Promise<void>;
}

interface StoredRow {
  key_hash: string;
  snapshot: string;
  created_at: string;
  updated_at: string;
}

export function createD1Store(db: D1Database): SyncStore {
  return {
    async get(keyHash) {
      const row = await db
        .prepare("SELECT key_hash, snapshot, created_at, updated_at FROM sync_records WHERE key_hash = ?1")
        .bind(keyHash)
        .first<StoredRow>();
      if (!row) return null;
      return {
        keyHash: row.key_hash,
        snapshot: row.snapshot,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      };
    },
    async put(record) {
      await db
        .prepare(
          `INSERT INTO sync_records (key_hash, snapshot, created_at, updated_at)
           VALUES (?1, ?2, ?3, ?4)
           ON CONFLICT(key_hash) DO UPDATE SET
             snapshot = excluded.snapshot,
             updated_at = excluded.updated_at`,
        )
        .bind(record.keyHash, record.snapshot, record.createdAt, record.updatedAt)
        .run();
    },
    async delete(keyHash) {
      await db.prepare("DELETE FROM sync_records WHERE key_hash = ?1").bind(keyHash).run();
    },
  };
}

export async function hashKey(key: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function readBearerKey(request: Request): string | null {
  const header = request.headers.get("authorization");
  if (!header) return null;
  const match = /^Bearer\s+(\S+)$/i.exec(header.trim());
  const key = match?.[1] ?? "";
  return SYNC_KEY_PATTERN.test(key) ? key : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Minimal shape check: a Volt snapshot with progress + feedback objects. */
export function isSnapshot(value: unknown): boolean {
  if (!isRecord(value)) return false;
  if (value.app !== "volt" || value.version !== 1) return false;
  if (!isRecord(value.progress) || !isRecord(value.feedback)) return false;
  if (!isRecord(value.progress.lessons) || !isRecord(value.progress.activity) || !isRecord(value.progress.badges)) {
    return false;
  }
  return typeof value.progress.totalXp === "number" && Number.isFinite(value.progress.totalXp);
}

const SECURITY_HEADERS: Record<string, string> = {
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "content-security-policy": "default-src 'none'; frame-ancestors 'none'",
};

function corsHeaders(origin: string): Record<string, string> {
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "GET, PUT, DELETE, OPTIONS",
    "access-control-allow-headers": "authorization, content-type",
    "access-control-max-age": "86400",
    vary: "Origin",
  };
}

function json(body: unknown, status: number, cors: Record<string, string>, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...SECURITY_HEADERS, ...cors, ...extra },
  });
}

export async function handleSync(request: Request, env: SyncEnv): Promise<Response> {
  return handleSyncRequest(request, createD1Store(env.DB), env.ALLOWED_ORIGIN ?? "*");
}

export async function handleSyncRequest(
  request: Request,
  store: SyncStore,
  allowedOrigin = "*",
): Promise<Response> {
  const cors = corsHeaders(allowedOrigin);
  const method = request.method.toUpperCase();

  if (method === "OPTIONS") {
    return new Response(null, { status: 204, headers: { ...SECURITY_HEADERS, ...cors } });
  }

  const { pathname } = new URL(request.url);

  if (pathname === "/" && method === "GET") {
    return json({ name: "volt-sync", version: 1 }, 200, cors);
  }

  if (pathname === "/health" && method === "GET") {
    return json({ ok: true }, 200, cors);
  }

  if (pathname !== "/v1/sync") {
    return json({ error: "not_found" }, 404, cors);
  }

  const key = readBearerKey(request);
  if (!key) {
    return json({ error: "missing_or_invalid_key" }, 401, cors);
  }
  const keyHash = await hashKey(key);

  if (method === "GET") {
    const record = await store.get(keyHash);
    if (!record) return json({ error: "not_found" }, 404, cors);
    let snapshot: unknown;
    try {
      snapshot = JSON.parse(record.snapshot);
    } catch {
      return json({ error: "stored_snapshot_invalid" }, 500, cors);
    }
    return json({ updatedAt: record.updatedAt, snapshot }, 200, cors);
  }

  if (method === "PUT") {
    const contentType = request.headers.get("content-type") ?? "";
    if (!/^application\/json\b/i.test(contentType)) {
      return json({ error: "unsupported_media_type" }, 415, cors);
    }

    const declaredLength = Number(request.headers.get("content-length") ?? "0");
    if (Number.isFinite(declaredLength) && declaredLength > MAX_PAYLOAD_BYTES) {
      return json({ error: "payload_too_large" }, 413, cors);
    }

    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > MAX_PAYLOAD_BYTES) {
      return json({ error: "payload_too_large" }, 413, cors);
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return json({ error: "invalid_json" }, 400, cors);
    }

    if (!isSnapshot(parsed)) {
      return json({ error: "invalid_snapshot" }, 400, cors);
    }

    const now = new Date().toISOString();
    const existing = await store.get(keyHash);
    await store.put({
      keyHash,
      snapshot: JSON.stringify(parsed),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    });
    return json({ updatedAt: now }, 200, cors);
  }

  if (method === "DELETE") {
    await store.delete(keyHash);
    return json({ deleted: true }, 200, cors);
  }

  return json({ error: "method_not_allowed" }, 405, cors, { allow: "GET, PUT, DELETE, OPTIONS" });
}
