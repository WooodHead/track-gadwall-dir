import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  commercialPricedItems,
  computeBarChartData,
  DEFAULT_INPUT,
  estimateAnalyticsCost,
  formatUsd,
  items,
  logoPath,
  ossItems,
  previewPath,
  type AnalyticsInput,
  type BillingModel,
} from "../lib/catalog";
import type { Messages } from "../lib/i18n/en";
import { categoryLabel, modelLabel } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";

const EVENT_STEPS = [10, 20, 50, 100, 200, 300, 500, 1000, 2000, 3000, 5000, 10000];
const REPLAY_STEPS = [0, 1, 2, 3, 5, 10, 20, 30, 50];

interface DiscoveredRepo {
  slug: string;
  name: string;
  website: string;
  topic: string;
  stars: number;
  sourceUpdatedAt: string;
}

function formatK(k: number): string {
  if (k === 0) return "0";
  if (k >= 1000) return `${(k / 1000).toFixed(k % 1000 === 0 ? 0 : 1)}M`;
  return `${k}k`;
}

function closestIndex(arr: number[], value: number): number {
  let best = 0;
  let dist = Math.abs(arr[0] - value);
  for (let i = 1; i < arr.length; i++) {
    const d = Math.abs(arr[i] - value);
    if (d < dist) {
      dist = d;
      best = i;
    }
  }
  return best;
}

export function DirectoryHome({ msg, locale }: { msg: Messages; locale: string }) {
  const navigate = useNavigate();
  const [input, setInput] = useState<AnalyticsInput>(DEFAULT_INPUT);
  const [modelFilter, setModelFilter] = useState<BillingModel | "all">("all");
  const [query, setQuery] = useState("");
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [discovered, setDiscovered] = useState<DiscoveredRepo[]>([]);

  useEffect(() => {
    trackEvent("directory_visit");
    fetch("/api/discovery/items")
      .then((r) => (r.ok ? (r.json() as Promise<{ items?: DiscoveredRepo[] }>) : null))
      .then((d) => {
        if (d?.items && Array.isArray(d.items)) setDiscovered(d.items);
      })
      .catch(() => {});
  }, []);

  const chartData = useMemo(() => computeBarChartData(input), [input]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((it) => {
      if (modelFilter !== "all" && it.pricing.billingModel !== modelFilter) return false;
      if (!q) return true;
      return (
        it.name.toLowerCase().includes(q) ||
        it.summary.toLowerCase().includes(q) ||
        it.slug.includes(q) ||
        (it.pricing.ossLicense ?? "").toLowerCase().includes(q) ||
        it.categoryKey.toLowerCase().includes(q)
      );
    });
  }, [modelFilter, query]);

  const matrixRows = useMemo(() => {
    return filtered
      .map((it) => ({ item: it, est: estimateAnalyticsCost(it, input) }))
      .sort((a, b) => {
        const av = a.est.monthlyUsd ?? Number.POSITIVE_INFINITY;
        const bv = b.est.monthlyUsd ?? Number.POSITIVE_INFINITY;
        if (av !== bv) return av - bv;
        return a.item.name.localeCompare(b.item.name);
      });
  }, [filtered, input]);

  function applyPreset(next: AnalyticsInput) {
    setInput(next);
    trackEvent("budget_changed", `${next.eventsK}k`);
  }

  function toggleCompare(slug: string) {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      trackEvent("compare_added", slug);
      if (prev.length >= 2) return [prev[1], slug];
      return [...prev, slug];
    });
  }

  async function openCompare() {
    if (compareSlugs.length === 0) return;
    trackEvent("compare_opened", compareSlugs.join("-"));
    if (compareSlugs.length === 2) {
      const [a, b] = compareSlugs;
      const { COMPARE_PAIRS } = await import("../data/collections");
      const curated = COMPARE_PAIRS.find((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a));
      if (curated) {
        navigate({ to: "/$", params: { _splat: `compare/${curated.slug}` } });
        return;
      }
    }
    navigate({ to: "/$", params: { _splat: "compare" }, search: { tools: compareSlugs.join(",") } });
  }

  const sampleHref = `/api/export/sample?events=${input.eventsK}&replays=${input.replaysK}&seats=${input.seats}&sites=${input.sites}&cycle=${input.cycle}`;
  const evIdx = closestIndex(EVENT_STEPS, input.eventsK);
  const repIdx = closestIndex(REPLAY_STEPS, input.replaysK);

  const filterOptions: Array<{ key: BillingModel | "all"; label: string }> = [
    { key: "all", label: msg.filterAll },
    { key: "volume-tiered", label: msg.filterVolume },
    { key: "event-metered", label: msg.filterMetered },
    { key: "seat-based", label: msg.filterSeat },
    { key: "enterprise-quote", label: msg.filterQuote },
    { key: "self-hosted-oss", label: msg.filterOss },
  ];

  const firstPaidSlug = chartData.rows.find((r) => (r.est.monthlyUsd ?? 0) > 0)?.item.slug;

  return (
    <>
      <section className="tg-hero">
        <div className="tg-wrap">
          <div className="tg-hero-grid">
            <div>
              <div className="tg-eyebrow">{msg.heroEyebrow}</div>
              <h1>{msg.heroTitle}</h1>
              <p className="tg-lead">{msg.heroSubtitle}</p>
              <div className="tg-preset-row">
                <button
                  type="button"
                  className="tg-btn tg-btn-ghost tg-btn-sm"
                  data-selected={input.eventsK === 50 && input.replaysK === 0}
                  onClick={() => applyPreset({ eventsK: 50, replaysK: 0, seats: 2, sites: 2, cycle: "annual" })}
                >
                  {msg.presetIndie}
                </button>
                <button
                  type="button"
                  className="tg-btn tg-btn-ghost tg-btn-sm"
                  data-selected={input.eventsK === 500 && input.replaysK === 3}
                  onClick={() => applyPreset({ eventsK: 500, replaysK: 3, seats: 5, sites: 3, cycle: "annual" })}
                >
                  {msg.presetGrowth}
                </button>
                <button
                  type="button"
                  className="tg-btn tg-btn-ghost tg-btn-sm"
                  data-selected={input.eventsK === 2000 && input.replaysK === 10}
                  onClick={() => applyPreset({ eventsK: 2000, replaysK: 10, seats: 10, sites: 5, cycle: "annual" })}
                >
                  {msg.presetScale}
                </button>
                <Link to="/$" params={{ _splat: "pricing" }} className="tg-btn tg-btn-primary tg-btn-sm">
                  {msg.btnUnlockPro}
                </Link>
              </div>
            </div>
            <div className="tg-hero-stats" aria-label="Directory summary">
              <div>
                <span className="tg-stat-val">{items.length}</span>
                <span className="tg-stat-lbl">{msg.filterAll}</span>
              </div>
              <div>
                <span className="tg-stat-val">{commercialPricedItems.length}</span>
                <span className="tg-stat-lbl">USD</span>
              </div>
              <div>
                <span className="tg-stat-val">{ossItems.length}</span>
                <span className="tg-stat-lbl">OSS</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="tg-section-compact">
        <div className="tg-wrap">
          <div className="tg-panel">
            <div className="tg-ribbon-head">
              <div>
                <h2>{msg.ribbonHeading}</h2>
                <p className="tg-section-sub">{msg.ribbonHint}</p>
              </div>
              <div className="tg-cycle-toggle" role="group" aria-label="Billing cycle">
                <button
                  type="button"
                  data-active={input.cycle === "annual"}
                  onClick={() => setInput((p) => ({ ...p, cycle: "annual" }))}
                >
                  {msg.cycleAnnual}
                </button>
                <button
                  type="button"
                  data-active={input.cycle === "monthly"}
                  onClick={() => setInput((p) => ({ ...p, cycle: "monthly" }))}
                >
                  {msg.cycleMonthly}
                </button>
              </div>
            </div>
            <div className="tg-meters-grid">
              <div className="tg-meter">
                <div className="tg-meter-top">
                  <label htmlFor="tg-ev">{msg.labelEvents}</label>
                  <span className="tg-meter-val">{formatK(input.eventsK)}</span>
                </div>
                <input
                  id="tg-ev"
                  type="range"
                  className="tg-range"
                  min={0}
                  max={EVENT_STEPS.length - 1}
                  step={1}
                  value={evIdx}
                  onChange={(e) => setInput((p) => ({ ...p, eventsK: EVENT_STEPS[Number(e.target.value)] ?? 100 }))}
                />
                <div className="tg-meter-scale"><span>10k</span><span>500k</span><span>10M</span></div>
              </div>
              <div className="tg-meter">
                <div className="tg-meter-top">
                  <label htmlFor="tg-rep">{msg.labelReplays}</label>
                  <span className="tg-meter-val">{formatK(input.replaysK)}</span>
                </div>
                <input
                  id="tg-rep"
                  type="range"
                  className="tg-range"
                  min={0}
                  max={REPLAY_STEPS.length - 1}
                  step={1}
                  value={repIdx}
                  onChange={(e) => setInput((p) => ({ ...p, replaysK: REPLAY_STEPS[Number(e.target.value)] ?? 0 }))}
                />
                <div className="tg-meter-scale"><span>0</span><span>5k</span><span>50k</span></div>
              </div>
              <div className="tg-meter">
                <div className="tg-meter-top">
                  <label htmlFor="tg-seats">{msg.labelSeats}</label>
                  <span className="tg-meter-val">{input.seats}</span>
                </div>
                <input
                  id="tg-seats"
                  type="range"
                  className="tg-range"
                  min={1}
                  max={30}
                  step={1}
                  value={input.seats}
                  onChange={(e) => setInput((p) => ({ ...p, seats: Number(e.target.value) }))}
                />
                <div className="tg-meter-scale"><span>1</span><span>10</span><span>30</span></div>
              </div>
              <div className="tg-meter">
                <div className="tg-meter-top">
                  <label htmlFor="tg-sites">{msg.labelSites}</label>
                  <span className="tg-meter-val">{input.sites}</span>
                </div>
                <input
                  id="tg-sites"
                  type="range"
                  className="tg-range"
                  min={1}
                  max={50}
                  step={1}
                  value={input.sites}
                  onChange={(e) => setInput((p) => ({ ...p, sites: Number(e.target.value) }))}
                />
                <div className="tg-meter-scale"><span>1</span><span>20</span><span>50</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="tg-section-compact">
        <div className="tg-wrap">
          <div className="tg-panel">
            <div className="tg-section-head" style={{ marginBottom: 8 }}>
              <div>
                <h2>{msg.chartHeading}</h2>
                <p className="tg-section-sub">{msg.chartSub}</p>
              </div>
              <a
                href={sampleHref}
                className="tg-btn tg-btn-ghost tg-btn-sm"
                onClick={() => trackEvent("sample_download", "home")}
              >
                {msg.btnDownloadSample}
              </a>
            </div>
            <div className="tg-chart-list" role="list">
              {chartData.rows.map(({ item, est }) => {
                const val = est.monthlyUsd ?? 0;
                const pct = val === 0 ? 4 : Math.max(5, Math.round((val / chartData.maxVal) * 100));
                return (
                  <Link
                    key={item.slug}
                    to="/$"
                    params={{ _splat: `tools/${item.slug}` }}
                    className="tg-chart-row"
                    role="listitem"
                  >
                    <span className="tg-chart-name">
                      <img src={logoPath(item.slug)} alt="" width={18} height={18} loading="lazy" decoding="async" />
                      <span>{item.name}</span>
                    </span>
                    <span className="tg-chart-track">
                      <span
                        className="tg-chart-fill"
                        data-free={val === 0}
                        data-best={item.slug === firstPaidSlug}
                        style={{ display: "block", width: `${pct}%` }}
                      />
                    </span>
                    <span className="tg-chart-price">
                      {formatUsd(est.monthlyUsd, false)}{val > 0 ? "/mo" : ""}
                      <span className="tg-chart-tier">{est.tierName}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="tg-section" id="directory">
        <div className="tg-wrap">
          <div className="tg-section-head">
            <div>
              <h2>{msg.cardsHeading}</h2>
              <p className="tg-section-sub">{msg.cardsSub}</p>
            </div>
            <span className="tg-mono" style={{ fontSize: "0.85rem", color: "var(--tg-muted)" }}>
              {filtered.length} / {items.length}
            </span>
          </div>

          <div className="tg-toolbar">
            <div className="tg-filter-row" role="group" aria-label="Filter by billing model">
              {filterOptions.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  className="tg-btn tg-btn-chip"
                  data-active={modelFilter === opt.key}
                  onClick={() => setModelFilter(opt.key)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <div className="tg-search-row">
              <input
                type="search"
                className="tg-input tg-input-search"
                aria-label={msg.searchPlaceholder}
                placeholder={msg.searchPlaceholder}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (e.target.value.length === 3) trackEvent("search_used", e.target.value);
                }}
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="tg-panel" style={{ textAlign: "center", padding: "40px 24px" }}>
              <p className="tg-section-sub" style={{ marginBottom: 14 }}>{msg.noResults}</p>
              <button
                type="button"
                className="tg-btn tg-btn-ghost"
                onClick={() => {
                  setModelFilter("all");
                  setQuery("");
                }}
              >
                {msg.resetFilters}
              </button>
            </div>
          ) : (
            <div className="tg-cards-grid">
              {filtered.map((it) => {
                const est = estimateAnalyticsCost(it, input);
                const selected = compareSlugs.includes(it.slug);
                const isOss = it.pricing.billingModel === "self-hosted-oss";
                return (
                  <article key={it.slug} className="tg-card" data-slug={it.slug}>
                    <Link to="/$" params={{ _splat: `tools/${it.slug}` }} className="tg-card-shot" aria-label={it.name}>
                      <img src={previewPath(it.slug)} alt={`${it.name} website preview`} width={640} height={400} loading="lazy" decoding="async" />
                    </Link>
                    <div className="tg-card-body">
                      <div className="tg-card-top">
                        <div className="tg-card-ident">
                          <img src={logoPath(it.slug)} alt="" width={24} height={24} loading="lazy" decoding="async" />
                          <h3>
                            <Link to="/$" params={{ _splat: `tools/${it.slug}` }}>{it.name}</Link>
                          </h3>
                        </div>
                        <span className={`tg-badge ${est.status === "free" || isOss ? "tg-badge-free" : est.status === "custom" ? "tg-badge-warn" : ""}`}>
                          {isOss ? (it.pricing.ossLicense ?? "OSS") : categoryLabel(it.categoryKey, locale)}
                        </span>
                      </div>
                      <p className="tg-card-summary">{it.summary}</p>
                      <div className="tg-card-price-row">
                        <span className="tg-card-price">
                          {est.status === "custom" ? "Custom" : `${formatUsd(est.monthlyUsd)}${(est.monthlyUsd ?? 0) > 0 ? "/mo" : ""}`}
                        </span>
                        <span className="tg-card-tier">{est.tierName}</span>
                      </div>
                      <div className="tg-card-actions">
                        <button
                          type="button"
                          className="tg-btn tg-btn-ghost tg-btn-sm"
                          data-selected={selected}
                          onClick={() => toggleCompare(it.slug)}
                        >
                          {selected ? msg.btnCompared : msg.btnCompare}
                        </button>
                        <Link to="/$" params={{ _splat: `tools/${it.slug}` }} className="tg-btn tg-btn-petrol tg-btn-sm">
                          {msg.btnDetails}
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="tg-section-compact">
        <div className="tg-wrap">
          <div className="tg-section-head">
            <div>
              <h2>{msg.matrixHeading}</h2>
              <p className="tg-section-sub">{msg.matrixSub}</p>
            </div>
            <Link to="/$" params={{ _splat: "export" }} className="tg-btn tg-btn-ghost tg-btn-sm">
              {msg.navExport}
            </Link>
          </div>
          <div className="tg-table-wrap">
            <table className="tg-table">
              <thead>
                <tr>
                  <th>{msg.colPlatform}</th>
                  <th>{msg.colModel}</th>
                  <th>{msg.colTier}</th>
                  <th style={{ textAlign: "right" }}>{msg.colMonthly}</th>
                  <th style={{ textAlign: "right" }}>{msg.colAnnual}</th>
                  <th>{msg.colAction}</th>
                </tr>
              </thead>
              <tbody>
                {matrixRows.map(({ item, est }) => (
                  <tr key={item.slug}>
                    <td data-label={msg.colPlatform}>
                      <Link to="/$" params={{ _splat: `tools/${item.slug}` }} className="tg-table-plat">
                        <img src={logoPath(item.slug)} alt="" width={20} height={20} loading="lazy" decoding="async" />
                        <span>{item.name}</span>
                      </Link>
                    </td>
                    <td data-label={msg.colModel}>{modelLabel(item.pricing.billingModel, locale)}</td>
                    <td data-label={msg.colTier}>{est.tierName}</td>
                    <td data-label={msg.colMonthly} className="tg-num">{formatUsd(est.monthlyUsd)}</td>
                    <td data-label={msg.colAnnual} className="tg-num">{formatUsd(est.annualUsd)}</td>
                    <td data-label={msg.colAction}>
                      <Link to="/$" params={{ _splat: `tools/${item.slug}` }}>{msg.btnDetails}</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {discovered.length > 0 && (
        <section className="tg-section">
          <div className="tg-wrap">
            <div className="tg-section-head">
              <div>
                <h2>{msg.ossSectionHeading}</h2>
                <p className="tg-section-sub">{msg.ossSectionSub}</p>
              </div>
            </div>
            <div className="tg-oss-grid">
              {discovered.slice(0, 9).map((repo) => (
                <div key={repo.slug} className="tg-oss-item">
                  <h3>
                    <a href={repo.website} target="_blank" rel="noopener noreferrer">{repo.name}</a>
                  </h3>
                  <p className="tg-card-summary">{repo.topic}</p>
                  <div className="tg-oss-meta">
                    <span>★ {repo.stars.toLocaleString("en-US")}</span>
                    <span>{repo.sourceUpdatedAt}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {compareSlugs.length > 0 && (
        <div className="tg-compare-tray" role="region" aria-label="Selected comparisons">
          <span>
            {msg.compareBarLabel}: {compareSlugs.join(" vs ")}
          </span>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button type="button" className="tg-compare-clear" onClick={() => setCompareSlugs([])}>
              {msg.compareBarClear}
            </button>
            <button type="button" className="tg-btn tg-btn-primary tg-btn-sm" onClick={openCompare}>
              {`${msg.btnCompare} (${compareSlugs.length})`}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
