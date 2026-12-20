import assert from "node:assert/strict";
import test from "node:test";
import { createApi } from "../src/worker/api";

function makeEnv() {
  const db = {
    prepare() {
      return {
        bind() {
          return this;
        },
        async first() {
          return null;
        },
        async all() {
          return { results: [] };
        },
        async run() {
          return { success: true };
        },
      };
    },
  } as unknown as D1Database;
  return { DB: db, SITE_STAGE: "local" };
}

test("empty-body logout succeeds and cross-origin POST is rejected", async () => {
  const api = createApi();
  const env = makeEnv();

  const health = await api.fetch(new Request("https://trackgadwall.windseed.app/api/health"), env);
  assert.equal(health.status, 200);
  const hj = (await health.json()) as { ok: boolean; productId: string; count: number };
  assert.equal(hj.ok, true);
  assert.equal(hj.productId, "track-gadwall-dir");
  assert.ok(hj.count >= 150);

  const logout = await api.fetch(
    new Request("https://trackgadwall.windseed.app/api/account/logout", {
      method: "POST",
      headers: { Origin: "https://trackgadwall.windseed.app" },
    }),
    env,
  );
  assert.equal(logout.status, 200);

  const cross = await api.fetch(
    new Request("https://trackgadwall.windseed.app/api/account/logout", {
      method: "POST",
      headers: { Origin: "https://evil.example" },
    }),
    env,
  );
  assert.equal(cross.status, 403);

  const sample = await api.fetch(
    new Request("https://trackgadwall.windseed.app/api/export/sample?events=500&replays=3&seats=5&sites=3&cycle=annual"),
    env,
  );
  assert.equal(sample.status, 200);
  assert.ok((sample.headers.get("content-type") ?? "").includes("spreadsheetml.sheet"));

  const locked = await api.fetch(
    new Request("https://trackgadwall.windseed.app/api/export/workbook"),
    env,
  );
  assert.equal(locked.status, 401);
});
