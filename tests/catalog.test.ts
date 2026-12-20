import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../src/data/collections";
import { commercialPricedItems, estimateAnalyticsCost, items, itemsBySlug, ossItems } from "../src/lib/catalog";

test("catalog counts and assets meet quality bar", () => {
  assert.ok(items.length >= 150, `Expected >= 150 items, got ${items.length}`);
  assert.ok(commercialPricedItems.length >= 25, `Expected >= 25 commercial USD, got ${commercialPricedItems.length}`);
  assert.ok(ossItems.length >= 14, `Expected >= 14 OSS, got ${ossItems.length}`);

  const slugs = new Set<string>();
  for (const it of items) {
    assert.ok(!slugs.has(it.slug), `Duplicate slug: ${it.slug}`);
    slugs.add(it.slug);
    assert.ok(!/&(amp|quot|lt|gt|#\d+);/.test(it.summary), `Unescaped HTML entity in ${it.slug}`);
    const logo = path.join("public/media/items/logos", `${it.slug}.webp`);
    const prev = path.join("public/media/items/previews", `${it.slug}.webp`);
    assert.ok(fs.existsSync(logo), `Missing logo for ${it.slug}`);
    assert.ok(fs.existsSync(prev), `Missing preview for ${it.slug}`);
  }
});

test("collections reference only existing catalog slugs", () => {
  for (const p of COMPARE_PAIRS) {
    assert.ok(itemsBySlug[p.a], `Missing compare slug a: ${p.a}`);
    assert.ok(itemsBySlug[p.b], `Missing compare slug b: ${p.b}`);
  }
  for (const s of BUDGET_SCENARIOS) {
    assert.ok(itemsBySlug[s.a], `Missing scenario slug a: ${s.a}`);
    assert.ok(itemsBySlug[s.b], `Missing scenario slug b: ${s.b}`);
  }
  assert.equal(GUIDES.length, 4);
});

test("Umami Pro overage and Fathom tier math match published pricing", () => {
  const fathom = itemsBySlug.fathom;
  const f100 = estimateAnalyticsCost(fathom, { eventsK: 100, replaysK: 0, seats: 10, sites: 50, cycle: "monthly" });
  assert.equal(f100.status, "priced");
  assert.ok((f100.monthlyUsd ?? 0) > 0);
  const f100Ann = estimateAnalyticsCost(fathom, { eventsK: 100, replaysK: 0, seats: 10, sites: 50, cycle: "annual" });
  assert.ok((f100Ann.monthlyUsd ?? 0) < (f100.monthlyUsd ?? 0), "Annual Fathom should be cheaper than monthly");

  const umami = itemsBySlug.umami;
  const u1m = estimateAnalyticsCost(umami, { eventsK: 1000, replaysK: 0, seats: 5, sites: 5, cycle: "monthly" });
  const u15m = estimateAnalyticsCost(umami, { eventsK: 1500, replaysK: 4, seats: 5, sites: 5, cycle: "monthly" });
  assert.equal(u1m.monthlyUsd, 20);
  assert.ok((u15m.overageUsd ?? 0) > 0, "Expected Umami overage above 1M events or included replays");
  assert.ok((u15m.monthlyUsd ?? 0) > (u1m.monthlyUsd ?? 0));
});
