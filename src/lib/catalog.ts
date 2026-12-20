import rawCatalog from "../data/catalog.json";

export type CategoryKey =
  | "web-analytics"
  | "product-analytics"
  | "session-replay"
  | "oss-self-hosted"
  | "mobile-sdk"
  | "marketing-attribution";

export type BillingModel =
  | "volume-tiered"
  | "event-metered"
  | "seat-based"
  | "enterprise-quote"
  | "self-hosted-oss";

export interface AnalyticsTier {
  name: string;
  annualMonthly: number;
  monthly: number;
  perSeat?: boolean;
  maxEventsK?: number;
  maxReplaysK?: number;
  maxSeats?: number;
  maxSites?: number;
  overagePer100kEvents?: number;
  overagePer1kReplays?: number;
}

export interface AnalyticsPricing {
  billingModel: BillingModel;
  priceLabel: string;
  planName: string;
  pricingUrl: string;
  annualDiscountPct: number;
  hasPublishedMonthly: boolean;
  note: string;
  freeTierSummary: string;
  ossLicense?: string;
  githubStars?: number;
  tiers?: AnalyticsTier[];
}

export interface AnalyticsItem {
  slug: string;
  name: string;
  categoryKey: CategoryKey;
  website: string;
  summary: string;
  pricing: AnalyticsPricing;
}

export interface AnalyticsInput {
  eventsK: number;
  replaysK: number;
  seats: number;
  sites: number;
  cycle: "annual" | "monthly";
}

export interface AnalyticsEstimate {
  status: "priced" | "free" | "oss" | "custom";
  monthlyUsd: number | null;
  annualUsd: number | null;
  tierName: string;
  reason: string;
  overageUsd: number;
}

export const DEFAULT_INPUT: AnalyticsInput = {
  eventsK: 100,
  replaysK: 5,
  seats: 5,
  sites: 3,
  cycle: "annual",
};

export const items: AnalyticsItem[] = (
  rawCatalog as Array<Omit<AnalyticsItem, "pricing"> & { pricing: Partial<AnalyticsPricing> }>
).map((it) => {
  const pr = it.pricing;
  const billingModel: BillingModel = pr.billingModel ?? "enterprise-quote";
  const isOss = billingModel === "self-hosted-oss";
  return {
    ...it,
    pricing: {
      billingModel,
      priceLabel: pr.priceLabel ?? (isOss ? `Self-hosted ($0 ${pr.ossLicense ?? "OSS"})` : "Custom quote"),
      planName: pr.planName ?? (isOss ? pr.ossLicense ?? "OSS" : "Custom"),
      pricingUrl: pr.pricingUrl ?? it.website,
      annualDiscountPct: pr.annualDiscountPct ?? 0,
      hasPublishedMonthly: pr.hasPublishedMonthly ?? false,
      note: pr.note ?? "Verify current pricing and retention limits directly with vendor.",
      freeTierSummary: pr.freeTierSummary ?? (isOss ? "Self-hosted license free" : "Check vendor site"),
      ossLicense: pr.ossLicense,
      githubStars: pr.githubStars,
      tiers: pr.tiers,
    },
  };
});

export const itemsBySlug: Record<string, AnalyticsItem> = Object.fromEntries(items.map((it) => [it.slug, it]));
export const pricedItems: AnalyticsItem[] = items.filter(
  (it) => it.pricing.billingModel === "self-hosted-oss" || (it.pricing.tiers && it.pricing.tiers.length > 0),
);
export const commercialPricedItems: AnalyticsItem[] = items.filter((it) => it.pricing.tiers && it.pricing.tiers.length > 0);
export const ossItems: AnalyticsItem[] = items.filter((it) => it.pricing.billingModel === "self-hosted-oss");

function computeTierMonthly(t: AnalyticsTier, inp: AnalyticsInput): { total: number; overage: number } {
  const base = inp.cycle === "annual" ? t.annualMonthly : t.monthly;
  let total = t.perSeat ? base * Math.max(1, inp.seats) : base;
  let overage = 0;

  if (t.overagePer100kEvents && t.maxEventsK !== undefined && inp.eventsK > t.maxEventsK) {
    const blocks = (inp.eventsK - t.maxEventsK) / 100;
    const c = blocks * t.overagePer100kEvents;
    total += c;
    overage += c;
  }
  if (t.overagePer1kReplays && t.maxReplaysK !== undefined && inp.replaysK > t.maxReplaysK) {
    const c = (inp.replaysK - t.maxReplaysK) * t.overagePer1kReplays;
    total += c;
    overage += c;
  }
  return { total: Math.round(total * 100) / 100, overage: Math.round(overage * 100) / 100 };
}

function tierFits(t: AnalyticsTier, inp: AnalyticsInput): boolean {
  if (t.maxSeats && inp.seats > t.maxSeats) return false;
  if (t.maxSites && inp.sites > t.maxSites) return false;
  if (t.maxEventsK !== undefined && inp.eventsK > t.maxEventsK && !t.overagePer100kEvents) return false;
  if (t.maxReplaysK !== undefined && inp.replaysK > t.maxReplaysK && !t.overagePer1kReplays) return false;
  return true;
}

export function estimateAnalyticsCost(item: AnalyticsItem, inp: AnalyticsInput): AnalyticsEstimate {
  const p = item.pricing;
  if (p.billingModel === "self-hosted-oss") {
    return { status: "oss", monthlyUsd: 0, annualUsd: 0, tierName: p.ossLicense || "OSS", reason: "Software $0; hosting excluded.", overageUsd: 0 };
  }
  if (!p.tiers || p.tiers.length === 0) {
    return { status: "custom", monthlyUsd: null, annualUsd: null, tierName: "Custom", reason: p.priceLabel, overageUsd: 0 };
  }
  for (const tier of p.tiers) {
    if (tierFits(tier, inp)) {
      const { total, overage } = computeTierMonthly(tier, inp);
      return {
        status: total === 0 ? "free" : "priced",
        monthlyUsd: total,
        annualUsd: Math.round(total * 12 * 100) / 100,
        tierName: tier.name,
        reason: overage > 0 ? `Incl. $${overage.toFixed(0)}/mo usage overage` : `${tier.name} covers workload`,
        overageUsd: overage,
      };
    }
  }
  return { status: "custom", monthlyUsd: null, annualUsd: null, tierName: "Custom", reason: "Exceeds published self-serve caps", overageUsd: 0 };
}

export function formatUsd(n: number | null | undefined, dec = false): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "Custom";
  if (n === 0) return "$0";
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: dec ? 2 : 0,
    maximumFractionDigits: dec ? 2 : 0,
  });
}

export function logoPath(slug: string): string {
  return `/media/items/logos/${slug}.webp`;
}

export function previewPath(slug: string): string {
  return `/media/items/previews/${slug}.webp`;
}

export function computeBarChartData(inp: AnalyticsInput) {
  const rows = commercialPricedItems
    .map((it) => ({ item: it, est: estimateAnalyticsCost(it, inp) }))
    .filter((r) => r.est.monthlyUsd !== null && r.est.monthlyUsd <= 1200)
    .sort((a, b) => (a.est.monthlyUsd ?? 0) - (b.est.monthlyUsd ?? 0));
  const slice = rows.slice(0, 10);
  const maxVal = Math.max(10, ...slice.map((r) => r.est.monthlyUsd ?? 0));
  return { rows: slice, maxVal };
}
