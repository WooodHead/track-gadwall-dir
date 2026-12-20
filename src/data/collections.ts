import type {} from "../lib/catalog";

export interface ComparePair {
  slug: string;
  a: string;
  b: string;
  angle: string;
  angleZh: string;
}

export interface BudgetScenario {
  slug: string;
  eventsK: number;
  replaysK: number;
  seats: number;
  sites: number;
  cycle: "annual" | "monthly";
  a: string;
  b: string;
  title: string;
  titleZh: string;
}

export interface GuideMeta {
  slug: string;
  title: string;
  titleZh: string;
  summary: string;
  summaryZh: string;
  updatedAt: string;
  readMin: number;
}

export const COMPARE_PAIRS: ComparePair[] = [
  { slug: "plausible-vs-fathom", a: "plausible", b: "fathom", angle: "Site/seat caps vs 50 sites unlimited seats", angleZh: "按站点与席位分档 vs 含 50 站不限席位" },
  { slug: "plausible-vs-umami", a: "plausible", b: "umami", angle: "AGPL-3.0 $9/mo vs MIT + 100k free Cloud", angleZh: "AGPL-3.0 9 美元档 vs MIT 与 10 万免费云额度" },
  { slug: "plausible-vs-pirsch", a: "plausible", b: "pirsch", angle: "$9 1-site Starter vs $6 50-site Standard", angleZh: "9 美元单站入门 vs 6 美元含 50 站入门" },
  { slug: "plausible-vs-simpleanalytics", a: "plausible", b: "simpleanalytics", angle: "Growth seats vs $20/mo per extra user", angleZh: "三席位组合 vs 额外成员每人 20 美元" },
  { slug: "plausible-vs-seline", a: "plausible", b: "seline", angle: "10k Starter vs 10k-5M event tiers", angleZh: "万次浏览入门 vs 万至五百万弹性档位" },
  { slug: "fathom-vs-umami", a: "fathom", b: "umami", angle: "$15 100k views vs $0 Hobby + $20 Pro", angleZh: "15 美元 10 万浏览 vs 免费 10 万及 20 美元专业档" },
  { slug: "fathom-vs-cabin", a: "fathom", b: "cabin", angle: "50-site unlimited seats vs $14 10-domain Plus", angleZh: "50 站不限席位 vs 14 美元 10 域名档" },
  { slug: "posthog-vs-mixpanel", a: "posthog", b: "mixpanel", angle: "1M ev + 5k rec free vs 1M ev + 10k rec free", angleZh: "百万事件加五千录像 vs 百万事件加一万录像" },
  { slug: "posthog-vs-umami", a: "posthog", b: "umami", angle: "Full product suite vs lightweight web metrics", angleZh: "完整产品分析套件 vs 轻量网站流量统计" },
  { slug: "posthog-vs-statsig", a: "posthog", b: "statsig", angle: "Monthly free allowances vs $150 Pro bundle", angleZh: "每月重置免费额度 vs 150 美元专业套餐" },
  { slug: "posthog-vs-openreplay", a: "posthog", b: "openreplay", angle: "All-in-one PAYG vs $199 dedicated VM", angleZh: "按量综合平台 vs 199 美元独享云主机" },
  { slug: "mixpanel-vs-kissmetrics", a: "mixpanel", b: "kissmetrics", angle: "1M free events vs $99 500k Growth", angleZh: "百万免费事件 vs 99 美元 50 万事件档" },
  { slug: "mixpanel-vs-growthbook", a: "mixpanel", b: "growthbook", angle: "Event metering vs $40/seat experimentation", angleZh: "按事件计量 vs 每席位 40 美元实验平台" },
  { slug: "hotjar-vs-crazyegg", a: "hotjar", b: "crazyegg", angle: "Contentsquare Growth vs $29–$599 heatmaps", angleZh: "Contentsquare 增长档 vs 29 至 599 美元热力图" },
  { slug: "hotjar-vs-luckyorange", a: "hotjar", b: "luckyorange", angle: "Free 1 project vs $32–$839 session tiers", angleZh: "免费单项目 vs 32 至 839 美元会话档" },
  { slug: "hotjar-vs-inspectlet", a: "hotjar", b: "inspectlet", angle: "Modern suite vs 5k free recordings tier", angleZh: "现代体验平台 vs 五千免费录像入门档" },
  { slug: "hotjar-vs-livesession", a: "hotjar", b: "livesession", angle: "$39 Growth 7k vs $54 Basic / $83 Pro", angleZh: "39 美元入门档 vs 54 与 83 美元录像档" },
  { slug: "crazyegg-vs-luckyorange", a: "crazyegg", b: "luckyorange", angle: "5k views $29 vs 3.5k sessions $32 ann", angleZh: "5 千浏览 29 美元 vs 3.5 千会话 32 美元" },
  { slug: "inspectlet-vs-livesession", a: "inspectlet", b: "livesession", angle: "5k free replays vs unlimited-seat Pro $83", angleZh: "五千免费录像 vs 83 美元不限席位档" },
  { slug: "umami-vs-swetrix", a: "umami", b: "swetrix", angle: "MIT + metered Cloud vs $19 flat 50M events", angleZh: "MIT 加弹性云 vs 19 美元包 5 千万事件" },
  { slug: "umami-vs-rybbit", a: "umami", b: "rybbit", angle: "MIT + overages vs $26 unlimited Pro + replays", angleZh: "MIT 加超额单价 vs 26 美元不限站点与录像" },
  { slug: "aptabase-vs-vmetrics", a: "aptabase", b: "vmetrics", angle: "20k free mobile SDK vs $5 10k Pro", angleZh: "2 万免费移动事件 vs 5 美元万次事件" },
  { slug: "cabin-vs-pirsch", a: "cabin", b: "pirsch", angle: "$14 100k views vs $6 10k unlimited members", angleZh: "14 美元 10 万浏览 vs 6 美元不限成员" },
  { slug: "seline-vs-humblytics", a: "seline", b: "humblytics", angle: "Pure event tiers vs A/B + heatmaps bundle", angleZh: "纯粹事件阶梯 vs 含实验与热力图套餐" },
  { slug: "matomo-vs-umami", a: "matomo", b: "umami", angle: "GPL-3.0 full suite vs MIT lightweight stack", angleZh: "GPL-3.0 全功能方案 vs MIT 轻量自建" },
  { slug: "superset-vs-metabase", a: "superset", b: "metabase", angle: "Apache-2.0 BI vs AGPL / $100 Starter Cloud", angleZh: "Apache-2.0 开源 BI vs 100 美元云入门" },
  { slug: "userpilot-vs-chameleon", a: "userpilot", b: "chameleon", angle: "$299 2k MAU vs $279 Startup onboarding", angleZh: "299 美元两千活跃 vs 279 美元引导入门" },
  { slug: "woopra-vs-baremetrics", a: "woopra", b: "baremetrics", angle: "$999 30M journey vs $49–$189 SaaS revenue", angleZh: "999 美元旅程分析 vs 49 至 189 美元营收统计" },
];

export const BUDGET_SCENARIOS: BudgetScenario[] = [
  { slug: "10k-views-plausible-vs-pirsch", eventsK: 10, replaysK: 0, seats: 1, sites: 1, cycle: "annual", a: "plausible", b: "pirsch", title: "10k views · 1 seat · 1 site", titleZh: "1 万浏览 · 1 席位 · 1 站" },
  { slug: "100k-views-fathom-vs-umami", eventsK: 100, replaysK: 0, seats: 2, sites: 3, cycle: "annual", a: "fathom", b: "umami", title: "100k views · 3 sites · annual", titleZh: "10 万浏览 · 3 站 · 年付" },
  { slug: "200k-views-fathom-vs-seline", eventsK: 200, replaysK: 0, seats: 3, sites: 5, cycle: "annual", a: "fathom", b: "seline", title: "200k views · 5 sites · annual", titleZh: "20 万浏览 · 5 站 · 年付" },
  { slug: "500k-events-posthog-vs-mixpanel", eventsK: 500, replaysK: 3, seats: 5, sites: 3, cycle: "annual", a: "posthog", b: "mixpanel", title: "500k events · 3k recordings", titleZh: "50 万事件 · 3 千录像" },
  { slug: "1m-events-posthog-vs-umami", eventsK: 1000, replaysK: 5, seats: 8, sites: 5, cycle: "annual", a: "posthog", b: "umami", title: "1M events · 5k recordings", titleZh: "100 万事件 · 5 千录像" },
  { slug: "2m-events-mixpanel-vs-umami", eventsK: 2000, replaysK: 10, seats: 10, sites: 5, cycle: "annual", a: "mixpanel", b: "umami", title: "2M events · 10k recordings", titleZh: "200 万事件 · 1 万录像" },
  { slug: "5m-events-statsig-vs-seline", eventsK: 5000, replaysK: 20, seats: 10, sites: 5, cycle: "annual", a: "statsig", b: "seline", title: "5M events · 20k recordings", titleZh: "500 万事件 · 2 万录像" },
  { slug: "50k-views-cabin-vs-swetrix", eventsK: 50, replaysK: 0, seats: 2, sites: 5, cycle: "annual", a: "cabin", b: "swetrix", title: "50k views · 5 sites · cookieless", titleZh: "5 万浏览 · 5 站 · 无 Cookie" },
  { slug: "100k-views-simpleanalytics-vs-cabin", eventsK: 100, replaysK: 0, seats: 1, sites: 3, cycle: "monthly", a: "simpleanalytics", b: "cabin", title: "100k views · monthly · 1 seat", titleZh: "10 万浏览 · 月付 · 1 席位" },
  { slug: "50k-views-crazyegg-vs-luckyorange", eventsK: 50, replaysK: 1, seats: 5, sites: 3, cycle: "annual", a: "crazyegg", b: "luckyorange", title: "50k views · heatmaps + recordings", titleZh: "5 万浏览 · 热力图加录像" },
  { slug: "300k-views-hotjar-vs-inspectlet", eventsK: 300, replaysK: 5, seats: 5, sites: 3, cycle: "annual", a: "hotjar", b: "inspectlet", title: "300k views · 5k recordings", titleZh: "30 万浏览 · 5 千录像" },
  { slug: "10k-recordings-livesession-vs-inspectlet", eventsK: 500, replaysK: 10, seats: 8, sites: 5, cycle: "annual", a: "livesession", b: "inspectlet", title: "10k recordings · 8 seats", titleZh: "1 万录像 · 8 席位" },
  { slug: "500k-views-fathom-vs-humblytics", eventsK: 500, replaysK: 0, seats: 1, sites: 10, cycle: "annual", a: "fathom", b: "humblytics", title: "500k views · 10 sites · annual", titleZh: "50 万浏览 · 10 站 · 年付" },
  { slug: "1m-events-kissmetrics-vs-seline", eventsK: 1000, replaysK: 0, seats: 5, sites: 3, cycle: "monthly", a: "kissmetrics", b: "seline", title: "1M events · monthly billing", titleZh: "100 万事件 · 按月计费" },
  { slug: "5m-events-rybbit-vs-swetrix", eventsK: 5000, replaysK: 5, seats: 10, sites: 20, cycle: "annual", a: "rybbit", b: "swetrix", title: "5M events · 20 sites · OSS Cloud", titleZh: "500 万事件 · 20 站 · 开源云" },
  { slug: "20k-mobile-aptabase-vs-vmetrics", eventsK: 20, replaysK: 0, seats: 3, sites: 3, cycle: "monthly", a: "aptabase", b: "vmetrics", title: "20k events · mobile / indie app", titleZh: "2 万事件 · 移动与独立应用" },
  { slug: "1m-mobile-aptabase-vs-umami", eventsK: 1000, replaysK: 0, seats: 5, sites: 5, cycle: "annual", a: "aptabase", b: "umami", title: "1M events · 5 apps · growth", titleZh: "100 万事件 · 5 应用扩容" },
  { slug: "10-seats-growthbook-vs-posthog", eventsK: 500, replaysK: 2, seats: 10, sites: 3, cycle: "annual", a: "growthbook", b: "posthog", title: "10 seats · experimentation + events", titleZh: "10 席位 · 实验加事件分析" },
  { slug: "20-seats-openreplay-vs-inspectlet", eventsK: 2000, replaysK: 30, seats: 20, sites: 5, cycle: "monthly", a: "openreplay", b: "inspectlet", title: "20 seats · 30k recordings", titleZh: "20 席位 · 3 万录像" },
  { slug: "500k-monthly-seline-vs-hotjar", eventsK: 500, replaysK: 0, seats: 5, sites: 3, cycle: "monthly", a: "seline", b: "hotjar", title: "500k events · monthly jump", titleZh: "50 万事件 · 月付跳档对比" },
  { slug: "200k-events-countly-vs-hyperdx", eventsK: 200, replaysK: 0, seats: 5, sites: 3, cycle: "monthly", a: "countly", b: "hyperdx", title: "200k events · private cloud vs flat", titleZh: "20 万事件 · 独享云对比固定档" },
  { slug: "100k-views-metabase-vs-umami", eventsK: 100, replaysK: 0, seats: 5, sites: 3, cycle: "annual", a: "metabase", b: "umami", title: "100k · BI dashboard vs web stats", titleZh: "10 万量级 · 报表工具对比统计" },
  { slug: "500k-maus-userpilot-vs-chameleon", eventsK: 500, replaysK: 0, seats: 10, sites: 2, cycle: "annual", a: "userpilot", b: "chameleon", title: "Product onboarding & guidance", titleZh: "产品引导与留存套件对比" },
  { slug: "10m-events-woopra-vs-swetrix", eventsK: 10000, replaysK: 0, seats: 20, sites: 10, cycle: "annual", a: "woopra", b: "swetrix", title: "10M events · enterprise scale", titleZh: "1 千万事件 · 大规模对比" },
];

export const GUIDES: GuideMeta[] = [
  {
    slug: "analytics-pricing-models-2026",
    title: "Product & Web Analytics Pricing Models (2026)",
    titleZh: "2026 产品与网站统计计费方式对比：流量、事件、录像与开源",
    summary: "Compare pageview brackets, metered event & session recording allowances, per-seat tools, and self-hosted open-source options using live 2026 USD data.",
    summaryZh: "依据 2026 年公开美元价格，对比按流量分档、按事件与会话录像用量计费、按席位收费及开源自建四类方案。",
    updatedAt: "2026-12-20",
    readMin: 8,
  },
  {
    slug: "pageview-event-volume-tier-jumps",
    title: "Pageview & Event Volume Tier Jumps Explained",
    titleZh: "浏览量与事件量扩容跳档实例测算",
    summary: "See where traffic growth triggers steep upgrades across Plausible, Fathom, PostHog, Mixpanel, Seline, Umami Cloud, and Inspectlet.",
    summaryZh: "结合 Plausible、Fathom、PostHog、Mixpanel、Seline、Umami Cloud 与 Inspectlet 真实报价，拆解流量翻倍后的账单变化。",
    updatedAt: "2026-12-20",
    readMin: 8,
  },
  {
    slug: "self-hosted-analytics-umami-plausible-matomo-tco",
    title: "Self-Hosted Analytics TCO: Umami, Plausible & Matomo",
    titleZh: "开源自托管统计总成本：Umami、Plausible 与 Matomo 对比",
    summary: "Compare MIT, AGPL-3.0, and GPL-3.0 license rules alongside typical database, backup, and upgrade responsibilities.",
    summaryZh: "对比 MIT、AGPL-3.0 与 GPL-3.0 协议差异，梳理自建数据库、备份与日常维护投入。",
    updatedAt: "2026-12-20",
    readMin: 7,
  },
  {
    slug: "product-analytics-rfp-privacy-checklist",
    title: "Analytics RFP & Privacy Evaluation Checklist",
    titleZh: "产品分析与网站统计选型采购检查清单",
    summary: "Key buyer questions covering data retention, sampling rules, cookie-less setup, raw data export, recording masking, and renewal pricing.",
    summaryZh: "汇总保留时长、抽样规则、无 Cookie 配置、原始数据导出、录像脱敏与续费涨幅等采购必问问题。",
    updatedAt: "2026-12-20",
    readMin: 7,
  },
];
