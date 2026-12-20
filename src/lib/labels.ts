import type { BillingModel, CategoryKey } from "./catalog";

export const CATEGORY_LABELS_EN: Record<CategoryKey, string> = {
  "web-analytics": "Web Analytics",
  "product-analytics": "Product Analytics",
  "session-replay": "Session Recording & Heatmaps",
  "oss-self-hosted": "Open-Source Self-Hosted",
  "mobile-sdk": "Mobile & App SDK",
  "marketing-attribution": "Attribution & Revenue",
};

export const CATEGORY_LABELS_ZH: Record<CategoryKey, string> = {
  "web-analytics": "网站流量统计",
  "product-analytics": "产品行为分析",
  "session-replay": "会话录像与热力图",
  "oss-self-hosted": "开源自托管",
  "mobile-sdk": "移动端统计工具",
  "marketing-attribution": "渠道归因与营收分析",
};

export const MODEL_LABELS_EN: Record<BillingModel | "all", string> = {
  all: "All platforms",
  "volume-tiered": "Traffic tiered",
  "event-metered": "Event / usage metered",
  "seat-based": "Per-seat",
  "enterprise-quote": "Quote / EUR",
  "self-hosted-oss": "Open-source",
};

export const MODEL_LABELS_ZH: Record<BillingModel | "all", string> = {
  all: "全部工具",
  "volume-tiered": "按流量分档",
  "event-metered": "按事件与录像计费",
  "seat-based": "按席位计费",
  "enterprise-quote": "询价 / 欧元",
  "self-hosted-oss": "开源自托管",
};

export function categoryLabel(key: CategoryKey, locale: string): string {
  return locale === "zh" || locale === "zh-tw" ? CATEGORY_LABELS_ZH[key] ?? key : CATEGORY_LABELS_EN[key] ?? key;
}

export function modelLabel(key: BillingModel | "all", locale: string): string {
  return locale === "zh" || locale === "zh-tw" ? MODEL_LABELS_ZH[key] ?? key : MODEL_LABELS_EN[key] ?? key;
}
