import { beforeEach, describe, expect, it } from "vitest";
import {
  MAX_PAYLOAD_BYTES,
  hashKey,
  handleSyncRequest,
  type SyncRecord,
  type SyncStore,
} from "../src/sync";

class MemoryStore implements SyncStore {
  records = new Map<string, SyncRecord>();

  async get(keyHash: string) {
    return this.records.get(keyHash) ?? null;
  }

  async put(record: SyncRecord) {
    this.records.set(record.keyHash, record);
  }

  async delete(keyHash: string) {
    this.records.delete(keyHash);
  }
}

const KEY = "A".repeat(43);
const OTHER_KEY = "B".repeat(43);

const snapshot = {
  app: "volt",
  version: 1,
  exportedAt: "2026-12-15T10:00:00.000Z",
  progress: {
    lessons: {},
    activity: { "2026-12-15": 2 },
    badges: { "first-spark": "2026-12-15T10:00:00.000Z" },
    totalXp: 25,
  },
  feedback: {},
};

function makeRequest(
  method: string,
  options: { key?: string | null; body?: string; origin?: string; path?: string } = {},
): Request {
  const headers = new Headers();
  const key = options.key === undefined ? KEY : options.key;
  if (key) headers.set("authorization", `Bearer ${key}`);
  if (options.body !== undefined) headers.set("content-type", "application/json");
  if (options.origin) headers.set("origin", options.origin);
  return new Request(`https://sync.test${options.path ?? "/v1/sync"}`, {
    method,
    headers,
    body: options.body,
  });
}

async function send(
  store: SyncStore,
  method: string,
  options: { key?: string | null; body?: string; path?: string; origin?: string; allowedOrigin?: string } = {},
) {
  return handleSyncRequest(makeRequest(method, options), store, options.allowedOrigin ?? "*");
}

describe("hashKey", () => {
  it("returns a stable 64-character SHA-256 hex digest", async () => {
    const a = await hashKey(KEY);
    const b = await hashKey(KEY);
    expect(a).toBe(b);
    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(await hashKey(OTHER_KEY)).not.toBe(a);
  });
});

describe("sync API", () => {
  let store: MemoryStore;

  beforeEach(() => {
    store = new MemoryStore();
  });

  it("answers a smoke-test GET on / and /health", async () => {
    const root = await send(store, "GET", { path: "/" });
    expect(root.status).toBe(200);
    expect(await root.json()).toMatchObject({ name: "volt-sync" });

    const health = await send(store, "GET", { path: "/health" });
    expect(health.status).toBe(200);
    expect(await health.json()).toEqual({ ok: true });
  });

  it("rejects missing and malformed keys without touching storage", async () => {
    expect((await send(store, "GET", { key: null })).status).toBe(401);
    expect((await send(store, "GET", { key: "short" })).status).toBe(401);
    expect((await send(store, "PUT", { key: `${"A".repeat(42)}!`, body: JSON.stringify(snapshot) })).status).toBe(401);
    expect(store.records.size).toBe(0);
  });

  it("returns 404 until a snapshot is pushed", async () => {
    const response = await send(store, "GET");
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: "not_found" });
  });

  it("stores and returns a snapshot, keeping the original createdAt", async () => {
    const put = await send(store, "PUT", { body: JSON.stringify(snapshot) });
    expect(put.status).toBe(200);
    const { updatedAt } = (await put.json()) as { updatedAt: string };
    expect(typeof updatedAt).toBe("string");

    const keyHash = await hashKey(KEY);
    const first = store.records.get(keyHash);
    expect(first?.snapshot).toContain('"totalXp":25');
    expect(JSON.stringify(first)).not.toContain(KEY);

    const get = await send(store, "GET");
    expect(get.status).toBe(200);
    expect(await get.json()).toEqual({ updatedAt, snapshot });

    await send(store, "PUT", { body: JSON.stringify({ ...snapshot, progress: { ...snapshot.progress, totalXp: 40 } }) });
    expect(store.records.get(keyHash)?.createdAt).toBe(first?.createdAt);
    expect(store.records.get(keyHash)?.snapshot).toContain('"totalXp":40');
  });

  it("keeps keys isolated", async () => {
    await send(store, "PUT", { body: JSON.stringify(snapshot) });
    expect((await send(store, "GET", { key: OTHER_KEY })).status).toBe(404);
    expect(store.records.size).toBe(1);
  });

  it("rejects malformed or oversized payloads", async () => {
    expect((await send(store, "PUT", { body: "{not json" })).status).toBe(400);
    expect((await send(store, "PUT", { body: JSON.stringify({ app: "other", version: 1 }) })).status).toBe(400);
    expect((await send(store, "PUT", { body: JSON.stringify({ ...snapshot, version: 2 }) })).status).toBe(400);
    expect(
      (await send(store, "PUT", { body: JSON.stringify({ ...snapshot, progress: { ...snapshot.progress, totalXp: "25" } }) }))
        .status,
    ).toBe(400);
    expect((await send(store, "PUT", { body: "x".repeat(MAX_PAYLOAD_BYTES + 1) })).status).toBe(413);
    expect(store.records.size).toBe(0);
  });

  it("sets no-store and nosniff on every response", async () => {
    const unauthorized = await send(store, "GET", { key: null });
    expect(unauthorized.headers.get("cache-control")).toBe("no-store");
    expect(unauthorized.headers.get("x-content-type-options")).toBe("nosniff");

    const put = await send(store, "PUT", { body: JSON.stringify(snapshot) });
    expect(put.headers.get("cache-control")).toBe("no-store");
    const get = await send(store, "GET");
    expect(get.headers.get("cache-control")).toBe("no-store");
    expect(get.headers.get("content-security-policy")).toContain("frame-ancestors 'none'");
  });

  it("rejects non-JSON uploads", async () => {
    const request = new Request("https://sync.test/v1/sync", {
      method: "PUT",
      headers: new Headers({ authorization: `Bearer ${KEY}`, "content-type": "text/plain" }),
      body: JSON.stringify(snapshot),
    });
    const response = await handleSyncRequest(request, store);
    expect(response.status).toBe(415);
    expect(await response.json()).toEqual({ error: "unsupported_media_type" });
    expect(store.records.size).toBe(0);
  });

  it("returns a clean 500 when a stored snapshot is corrupt", async () => {
    store.records.set(await hashKey(KEY), {
      keyHash: await hashKey(KEY),
      snapshot: "{broken",
      createdAt: "2026-12-15T10:00:00.000Z",
      updatedAt: "2026-12-15T10:00:00.000Z",
    });
    const response = await send(store, "GET");
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: "stored_snapshot_invalid" });
  });

  it("deletes idempotently", async () => {
    await send(store, "PUT", { body: JSON.stringify(snapshot) });
    expect(await (await send(store, "DELETE")).json()).toEqual({ deleted: true });
    expect((await send(store, "GET")).status).toBe(404);
    expect(await (await send(store, "DELETE")).json()).toEqual({ deleted: true });
  });

  it("handles CORS preflight and unknown routes/methods", async () => {
    const preflight = await handleSyncRequest(
      makeRequest("OPTIONS", { key: null, origin: "https://volt.pages.dev" }),
      store,
      "https://volt.pages.dev",
    );
    expect(preflight.status).toBe(204);
    expect(preflight.headers.get("access-control-allow-origin")).toBe("https://volt.pages.dev");
    expect(preflight.headers.get("access-control-allow-methods")).toContain("PUT");

    expect((await send(store, "GET", { path: "/nope" })).status).toBe(404);
    expect((await send(store, "PATCH")).status).toBe(405);
  });
});
