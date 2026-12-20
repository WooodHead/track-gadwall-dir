import fs from "node:fs";
import path from "node:path";

const live = JSON.parse(fs.readFileSync("/tmp/tg-data/live.json", "utf8"));
const ossMeta = JSON.parse(fs.readFileSync("/tmp/tg-data/oss-meta.json", "utf8"));
const logoDir = "/root/projects/track-gadwall-dir/public/media/items/logos";
const prevDir = "/root/projects/track-gadwall-dir/public/media/items/previews";

function decodeEntities(input) {
  return String(input || "")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;|&#x27;/gi, "'")
    .replace(/&nbsp;/gi, " ")
    .replace(/&mdash;|&#8212;/gi, "—")
    .replace(/&ndash;|&#8211;/gi, "–")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/\s+/g, " ")
    .trim();
}

function cleanSummary(raw, name) {
  let s = decodeEntities(raw);
  if (!s || s.length < 18 || /just a moment|cloudflare|attention required|verify you are human/i.test(s)) {
    return `${name} tracks website traffic, product events, or user sessions for growth and product teams.`;
  }
  s = s.replace(/\s*[|–—-]\s*$/, "").trim();
  if (s.length > 94) s = s.slice(0, 91).replace(/\s+\S*$/, "").replace(/[.,;:]+$/, "") + ".";
  return s;
}

// Verified native USD pricing extracted from /tmp/tg-data/pricing-raw.json (2026-12-20)
const COMMERCIAL = {
  plausible: {
    billingModel: "volume-tiered",
    priceLabel: "$9 Starter / $14 Growth / $19 Business (10k)",
    planName: "Growth",
    pricingUrl: "https://plausible.io/#pricing",
    annualDiscountPct: 17,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20 at 10k/mo pageviews. Starter 1 site, Growth 3 sites/3 seats, Business 10 sites/10 seats. Scales to 10M+.",
    freeTierSummary: "30-day free trial; OSS AGPL-3.0 self-hosted",
    ossLicense: "AGPL-3.0",
    githubStars: ossMeta.plausible?.stars,
    tiers: [
      { name: "Starter 10k", annualMonthly: 7.5, monthly: 9, maxEventsK: 10, maxSeats: 1, maxSites: 1 },
      { name: "Growth 10k", annualMonthly: 11.67, monthly: 14, maxEventsK: 10, maxSeats: 3, maxSites: 3 },
      { name: "Business 10k", annualMonthly: 15.83, monthly: 19, maxEventsK: 10, maxSeats: 10, maxSites: 10 },
    ],
  },
  fathom: {
    billingModel: "volume-tiered",
    priceLabel: "$15 (100k) / $25 (200k) / $45 (500k) /mo",
    planName: "100k",
    pricingUrl: "https://usefathom.com/pricing",
    annualDiscountPct: 17,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Includes 50 sites and unlimited team members on every tier; yearly saves 2 months (~17%).",
    freeTierSummary: "7-day free trial",
    tiers: [
      { name: "100k Views", annualMonthly: 12.5, monthly: 15, maxEventsK: 100, maxSites: 50 },
      { name: "200k Views", annualMonthly: 20.83, monthly: 25, maxEventsK: 200, maxSites: 50 },
      { name: "500k Views", annualMonthly: 37.5, monthly: 45, maxEventsK: 500, maxSites: 50 },
    ],
  },
  posthog: {
    billingModel: "event-metered",
    priceLabel: "$0 (1M events + 5k rec) + PAYG",
    planName: "Free + PAYG",
    pricingUrl: "https://posthog.com/pricing",
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Monthly free allowances: 1M events, 5K session recordings, 1M feature flag requests, unlimited seats.",
    freeTierSummary: "1M events + 5k recordings free every month",
    ossLicense: "MIT (core)",
    githubStars: ossMeta.posthog?.stars,
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxEventsK: 1000, maxReplaysK: 5 },
    ],
  },
  mixpanel: {
    billingModel: "event-metered",
    priceLabel: "Free (1M ev / 10k rec) / Growth",
    planName: "Free",
    pricingUrl: "https://mixpanel.com/pricing/",
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Free: unlimited seats, 1M events, 10K replays. Growth starts at $0 up to 2M events & 25K replays included.",
    freeTierSummary: "Unlimited seats, 1M events, 10K replays/mo",
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxEventsK: 1000, maxReplaysK: 10 },
      { name: "Growth Base", annualMonthly: 0, monthly: 0, maxEventsK: 2000, maxReplaysK: 25 },
    ],
  },
  hotjar: {
    billingModel: "volume-tiered",
    priceLabel: "Free / $39–$114/mo ann (Contentsquare)",
    planName: "Growth",
    pricingUrl: "https://www.hotjar.com/pricing/",
    annualDiscountPct: 20,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20 (now under Contentsquare). Growth 7k sessions $39 ann ($49 mo); higher tiers $79/$99 and $114/$148.",
    freeTierSummary: "Free forever: 1 project, 1 month retention",
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxEventsK: 35, maxSites: 1 },
      { name: "Growth 7k", annualMonthly: 39, monthly: 49, maxEventsK: 100 },
      { name: "Growth Plus", annualMonthly: 79, monthly: 99, maxEventsK: 300 },
      { name: "Growth Scale", annualMonthly: 114, monthly: 148, maxEventsK: 1000 },
    ],
  },
  umami: {
    billingModel: "event-metered",
    priceLabel: "OSS MIT / Cloud $0–$20/mo + overage",
    planName: "Pro Cloud",
    pricingUrl: "https://umami.is/pricing",
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Self-hosted MIT free; Cloud Hobby $0 (100k, 1 site), Pro $20/mo (1M, 20 sites, 10 seats) + $3/100k extra events & $5/1k replays.",
    freeTierSummary: "Hobby Cloud 100K events free; MIT self-hosted",
    ossLicense: "MIT",
    githubStars: ossMeta.umami?.stars,
    tiers: [
      { name: "Hobby", annualMonthly: 0, monthly: 0, maxEventsK: 100, maxReplaysK: 0, maxSeats: 1, maxSites: 1 },
      { name: "Pro", annualMonthly: 20, monthly: 20, maxEventsK: 1000, maxReplaysK: 0, maxSeats: 10, maxSites: 20, overagePer100kEvents: 3, overagePer1kReplays: 5 },
    ],
  },
  simpleanalytics: {
    billingModel: "volume-tiered",
    priceLabel: "Free / $20/mo base (+$20/seat)",
    planName: "Simple",
    pricingUrl: "https://www.simpleanalytics.com/pricing",
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Free hobby tier (1u, 5 sites); paid starts at $20/mo for 100k pageviews (extra user +$20/mo).",
    freeTierSummary: "Free for hobby sites (1 user, 5 sites)",
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxEventsK: 20, maxSeats: 1, maxSites: 5 },
      { name: "Starter 100k", annualMonthly: 20, monthly: 20, maxEventsK: 100, maxSeats: 1 },
    ],
  },
  pirsch: {
    billingModel: "volume-tiered",
    priceLabel: "$6 Standard / $12 Plus /mo (10k)",
    planName: "Standard",
    pricingUrl: "https://pirsch.io/pricing",
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20 at 10k monthly pageviews: 50 websites, unlimited members & data retention. Plus $12/mo.",
    freeTierSummary: "30-day free trial",
    tiers: [
      { name: "Standard 10k", annualMonthly: 6, monthly: 6, maxEventsK: 10, maxSites: 50 },
      { name: "Plus 10k", annualMonthly: 12, monthly: 12, maxEventsK: 10, maxSites: 50 },
    ],
  },
  seline: {
    billingModel: "volume-tiered",
    priceLabel: "$9 (10k) to $349 (10M) /mo",
    planName: "100k",
    pricingUrl: "https://seline.com/pricing",
    annualDiscountPct: 17,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Monthly: 10k $9, 100k $24, 500k $59, 1M $99, 5M $249, 10M $349. Yearly saves 2 months (~17%).",
    freeTierSummary: "Free tier available on site",
    tiers: [
      { name: "10k Events", annualMonthly: 7, monthly: 9, maxEventsK: 10 },
      { name: "100k Events", annualMonthly: 20, monthly: 24, maxEventsK: 100 },
      { name: "500k Events", annualMonthly: 49, monthly: 59, maxEventsK: 500 },
      { name: "1M Events", annualMonthly: 82.5, monthly: 99, maxEventsK: 1000 },
      { name: "5M Events", annualMonthly: 207.5, monthly: 249, maxEventsK: 5000 },
    ],
  },
  cabin: {
    billingModel: "volume-tiered",
    priceLabel: "Free (10k) / $14 Plus (100k) / $45/mo",
    planName: "Plus",
    pricingUrl: "https://withcabin.com/pricing",
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Free: 1 domain, 10k views. Plus: $14/mo, 10 domains, 100k views, 2 seats. Higher tier $45/mo.",
    freeTierSummary: "Free: 1 domain, 10,000 pageviews/mo",
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxEventsK: 10, maxSites: 1, maxSeats: 1 },
      { name: "Plus", annualMonthly: 14, monthly: 14, maxEventsK: 100, maxSites: 10, maxSeats: 2 },
      { name: "Pro", annualMonthly: 45, monthly: 45, maxEventsK: 500, maxSites: 50 },
    ],
  },
  swetrix: {
    billingModel: "volume-tiered",
    priceLabel: "$19 Standard / $39 Plus /mo",
    planName: "Standard",
    pricingUrl: "https://swetrix.com/pricing",
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Standard $19/mo (10 sites, 10 seats); Plus $39/mo (100 sites, 25 seats). Self-hosted OSS available.",
    freeTierSummary: "Self-hosted OSS free; Cloud trial",
    ossLicense: "AGPL-3.0",
    githubStars: ossMeta.swetrix?.stars,
    tiers: [
      { name: "Standard", annualMonthly: 19, monthly: 19, maxSeats: 10, maxSites: 10, maxEventsK: 50000 },
      { name: "Plus", annualMonthly: 39, monthly: 39, maxSeats: 25, maxSites: 100, maxEventsK: 50000 },
    ],
  },
  rybbit: {
    billingModel: "volume-tiered",
    priceLabel: "OSS AGPL-3.0 / $13 Std / $26 Pro /mo",
    planName: "Pro",
    pricingUrl: "https://www.rybbit.io/pricing",
    hasPublishedMonthly: false,
    note: "Verified 2026-12-20. Annual billing: Standard $13/mo (5 sites, 3 seats); Pro $26/mo (unlimited sites/seats, replays, 5-yr retention).",
    freeTierSummary: "Self-hosted AGPL-3.0 free",
    ossLicense: "AGPL-3.0",
    githubStars: ossMeta.rybbit?.stars,
    tiers: [
      { name: "Standard", annualMonthly: 13, monthly: 13, maxSeats: 3, maxSites: 5 },
      { name: "Pro", annualMonthly: 26, monthly: 26 },
    ],
  },
  aptabase: {
    billingModel: "volume-tiered",
    priceLabel: "Free (20k) / $10–$450/mo",
    planName: "Starter",
    pricingUrl: "https://aptabase.com/pricing",
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Free up to 20k events/mo with unlimited apps; paid tiers start at $10/mo with no overage fees.",
    freeTierSummary: "Free: 20,000 events/mo, unlimited apps",
    ossLicense: "MIT",
    githubStars: ossMeta.aptabase?.stars,
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxEventsK: 20 },
      { name: "Starter", annualMonthly: 10, monthly: 10, maxEventsK: 200 },
      { name: "Growth", annualMonthly: 40, monthly: 40, maxEventsK: 1000 },
      { name: "Scale", annualMonthly: 140, monthly: 140, maxEventsK: 5000 },
    ],
  },
  crazyegg: {
    billingModel: "volume-tiered",
    priceLabel: "$29 Starter / $99 Plus / $249–$599",
    planName: "Starter",
    pricingUrl: "https://www.crazyegg.com/pricing",
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Unlimited domains & team members. Starter $29/mo (5k tracked views, 50 recordings); Plus $99, Pro $249, Enterprise $599.",
    freeTierSummary: "30-day free trial",
    tiers: [
      { name: "Starter", annualMonthly: 29, monthly: 29, maxEventsK: 5, maxReplaysK: 0.05 },
      { name: "Plus", annualMonthly: 99, monthly: 99, maxEventsK: 50 },
      { name: "Pro", annualMonthly: 249, monthly: 249, maxEventsK: 150 },
      { name: "Scale", annualMonthly: 599, monthly: 599, maxEventsK: 500 },
    ],
  },
  luckyorange: {
    billingModel: "volume-tiered",
    priceLabel: "$32 Build / $72 Grow / $199 / $839",
    planName: "Grow",
    pricingUrl: "https://www.luckyorange.com/pricing",
    annualDiscountPct: 20,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Yearly (-20%): Build $32 (3.5k), Grow $72 (10k), Expand $199 (50k), Scale $839 (300k).",
    freeTierSummary: "7-day free trial",
    tiers: [
      { name: "Build", annualMonthly: 32, monthly: 39, maxEventsK: 3.5 },
      { name: "Grow", annualMonthly: 72, monthly: 90, maxEventsK: 10 },
      { name: "Expand", annualMonthly: 199, monthly: 249, maxEventsK: 50 },
      { name: "Scale", annualMonthly: 839, monthly: 1049, maxEventsK: 300 },
    ],
  },
  inspectlet: {
    billingModel: "volume-tiered",
    priceLabel: "Free (5k rec) / $39–$1,799/mo",
    planName: "Micro",
    pricingUrl: "https://www.inspectlet.com/plans",
    annualDiscountPct: 15,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Free: 500k sessions, 5k replays, 3 sites. Paid tiers: Micro $39, Startup $79, Growth $149, Accelerate $299.",
    freeTierSummary: "Free: 500k sessions, 5k replays/mo, 3 sites",
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxEventsK: 500, maxReplaysK: 5, maxSites: 3 },
      { name: "Micro", annualMonthly: 33.15, monthly: 39, maxEventsK: 1000, maxReplaysK: 10 },
      { name: "Startup", annualMonthly: 67.15, monthly: 79, maxEventsK: 2000, maxReplaysK: 25 },
      { name: "Growth", annualMonthly: 126.65, monthly: 149, maxEventsK: 5000, maxReplaysK: 50 },
    ],
  },
  openreplay: {
    billingModel: "volume-tiered",
    priceLabel: "OSS / Dedicated Cloud from $199/mo",
    planName: "Dedicated Cloud",
    pricingUrl: "https://openreplay.com/pricing/",
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Dedicated managed VM starts at $199/mo ($0.276/hr) with no caps on users, recordings, or retention.",
    freeTierSummary: "Self-hosted open-source core free",
    tiers: [
      { name: "Dedicated Cloud", annualMonthly: 199, monthly: 199 },
    ],
  },
  livesession: {
    billingModel: "volume-tiered",
    priceLabel: "Free (1k) / $54 Basic / $83 Pro /mo",
    planName: "Pro",
    pricingUrl: "https://livesession.io/pricing/",
    hasPublishedMonthly: false,
    note: "Verified 2026-12-20 (annual billing). Free: 1k sessions. Basic $54 (5k sessions), Pro $83 (10k sessions, unlimited seats).",
    freeTierSummary: "Free: 1,000 sessions",
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxReplaysK: 1 },
      { name: "Basic", annualMonthly: 54, monthly: 54, maxReplaysK: 5 },
      { name: "Pro", annualMonthly: 83, monthly: 83, maxReplaysK: 10 },
    ],
  },
  statsig: {
    billingModel: "event-metered",
    priceLabel: "Pro $150/mo (5M ev, 100k rec)",
    planName: "Pro",
    pricingUrl: "https://www.statsig.com/pricing",
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Pro $150/mo includes 5M events ($5 per 100k overage) and 100k session replays/mo.",
    freeTierSummary: "Developer free tier available",
    tiers: [
      { name: "Pro", annualMonthly: 150, monthly: 150, maxEventsK: 5000, maxReplaysK: 100, overagePer100kEvents: 5 },
    ],
  },
  growthbook: {
    billingModel: "seat-based",
    priceLabel: "OSS / Cloud Pro $40/seat/mo",
    planName: "Pro",
    pricingUrl: "https://www.growthbook.io/pricing",
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Pro $40/seat/mo up to 30 users, 3 projects, unlimited experiments & flags.",
    freeTierSummary: "Self-hosted core & Cloud starter",
    tiers: [
      { name: "Pro", annualMonthly: 40, monthly: 40, perSeat: true, maxSeats: 30, maxSites: 3 },
    ],
  },
  kissmetrics: {
    billingModel: "volume-tiered",
    priceLabel: "Free (100k) / $99 Growth / $299 /mo",
    planName: "Growth",
    pricingUrl: "https://www.kissmetrics.io/pricing",
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Free: 100k events, 3 seats. Growth from $99/mo (500k events). Higher tier $299/mo.",
    freeTierSummary: "Free: 100k events/mo, 3 seats",
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxEventsK: 100, maxSeats: 3 },
      { name: "Growth", annualMonthly: 99, monthly: 99, maxEventsK: 500 },
      { name: "Power", annualMonthly: 299, monthly: 299, maxEventsK: 2000 },
    ],
  },
  woopra: {
    billingModel: "volume-tiered",
    priceLabel: "Pro $999/mo (30M ev, 50 seats)",
    planName: "Pro",
    pricingUrl: "https://www.woopra.com/pricing",
    hasPublishedMonthly: false,
    note: "Verified 2026-12-20. Annual Pro starts at $999/mo (30M events/mo, 50 seats, 2-year retention).",
    freeTierSummary: "30-day trial",
    tiers: [
      { name: "Pro", annualMonthly: 999, monthly: 999, maxEventsK: 30000, maxSeats: 50 },
    ],
  },
  humblytics: {
    billingModel: "volume-tiered",
    priceLabel: "$65 Business / $239 Scale /mo ann",
    planName: "Business",
    pricingUrl: "https://humblytics.com/pricing",
    annualDiscountPct: 18,
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Business $65/mo ann (500k data pts, unlimited sites, 1 seat); Scale $239/mo ann (1M pts, 5 seats).",
    freeTierSummary: "14-day free trial",
    tiers: [
      { name: "Business", annualMonthly: 65, monthly: 79, maxEventsK: 500, maxSeats: 1 },
      { name: "Scale", annualMonthly: 239, monthly: 279, maxEventsK: 1000, maxSeats: 5 },
    ],
  },
  vmetrics: {
    billingModel: "volume-tiered",
    priceLabel: "Free (2.5k) / from $5/mo (10k)",
    planName: "Professional",
    pricingUrl: "https://vemetric.com/pricing",
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Free: 2.5k events, 2 projects, 2 seats. Pro starts at $5/mo for 10k events with unlimited projects & seats.",
    freeTierSummary: "Free: 2,500 events/mo, 2 projects",
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxEventsK: 2.5, maxSeats: 2, maxSites: 2 },
      { name: "Pro 10k", annualMonthly: 5, monthly: 5, maxEventsK: 10 },
    ],
  },
  hyperdx: {
    billingModel: "volume-tiered",
    priceLabel: "OSS MIT / Cloud $0–$20/mo base",
    planName: "Starter",
    pricingUrl: "https://www.hyperdx.io/pricing",
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Self-hosted MIT free; Cloud Free (3 GB/mo, 1u), Starter $20/mo (50 GB/mo, unlimited seats) + $0.40/GB.",
    freeTierSummary: "Cloud Free 3 GB/mo; MIT self-hosted",
    ossLicense: "MIT",
    githubStars: ossMeta.hyperdx?.stars,
    tiers: [
      { name: "Free", annualMonthly: 0, monthly: 0, maxSeats: 1, maxEventsK: 50 },
      { name: "Starter", annualMonthly: 20, monthly: 20 },
    ],
  },
  countly: {
    billingModel: "volume-tiered",
    priceLabel: "Flex from $175/mo (private cloud)",
    planName: "Flex",
    pricingUrl: "https://countly.com/pricing",
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Countly Flex dedicated private cloud starts at $175/mo, pay monthly.",
    freeTierSummary: "14-day trial; Community Edition available",
    tiers: [
      { name: "Flex Base", annualMonthly: 175, monthly: 175 },
    ],
  },
  metabase: {
    billingModel: "volume-tiered",
    priceLabel: "OSS AGPL / Cloud $100 Starter / $575",
    planName: "Starter",
    pricingUrl: "https://www.metabase.com/pricing/",
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Self-hosted AGPL free; Cloud Starter $100/mo, Pro $575/mo (adds per-user fees beyond included seats).",
    freeTierSummary: "Self-hosted AGPL edition free",
    ossLicense: "AGPL-3.0",
    githubStars: ossMeta.metabase?.stars,
    tiers: [
      { name: "Starter", annualMonthly: 100, monthly: 100 },
      { name: "Pro", annualMonthly: 575, monthly: 575 },
    ],
  },
  userpilot: {
    billingModel: "volume-tiered",
    priceLabel: "$299 Starter / $849 Growth /mo ann",
    planName: "Starter",
    pricingUrl: "https://userpilot.com/pricing/",
    hasPublishedMonthly: false,
    note: "Verified 2026-12-20 (annual billing). Starter $299/mo up to 2,000 MAU; Growth from $849/mo.",
    freeTierSummary: "Demo / trial required",
    tiers: [
      { name: "Starter", annualMonthly: 299, monthly: 299 },
      { name: "Growth", annualMonthly: 849, monthly: 849 },
    ],
  },
  chameleon: {
    billingModel: "volume-tiered",
    priceLabel: "$279–$1,750/mo",
    planName: "Startup",
    pricingUrl: "https://www.chameleon.io/pricing",
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Entry published tiers start around $279/mo; Growth listed from $750 to $1,750/mo.",
    freeTierSummary: "Demo / trial available",
    tiers: [
      { name: "Startup", annualMonthly: 279, monthly: 279 },
      { name: "Growth", annualMonthly: 750, monthly: 750 },
    ],
  },
  baremetrics: {
    billingModel: "volume-tiered",
    priceLabel: "$49 Launch / $189 Growth / $749",
    planName: "Launch",
    pricingUrl: "https://baremetrics.com/pricing",
    hasPublishedMonthly: true,
    note: "Verified 2026-12-20. Launch $49/mo (up to $360k ARR), Growth $189/mo ($360k–$3.6M ARR), top tier $749/mo.",
    freeTierSummary: "Free trial available",
    tiers: [
      { name: "Launch", annualMonthly: 49, monthly: 49 },
      { name: "Growth", annualMonthly: 189, monthly: 189 },
    ],
  },
};

const VERIFIED_OSS = {
  superset: "Apache-2.0",
  matomo: "GPL-3.0",
  goaccess: "MIT",
  openpanel: "AGPL-3.0",
  evidence: "MIT",
  snowplow: "Apache-2.0",
  jitsu: "MIT",
  ackee: "MIT",
  goatcounter: "EUPL-1.2",
  counterscale: "MIT",
  tianji: "Apache-2.0",
  shynet: "Apache-2.0",
  litlyx: "Apache-2.0",
  medama: "Apache-2.0",
  lightdash: "MIT (core)",
  highlight: "Apache-2.0 (core)",
};

const EUR_NOTES = {
  litlyx: "Published in EUR (€0 / €10.49 / €18.99/mo); self-hosted Apache-2.0 free.",
  publytics: "Published in EUR (€5–€30/mo); contact vendor for USD quote.",
  screeb: "Published in EUR (from €999/mo); contact vendor for USD quote.",
  statcounter: "Published in EUR (€18–€28/mo); check vendor site for USD.",
};

const selected = [];
const credits = [];
for (const item of live) {
  const lf = path.join(logoDir, `${item.slug}.webp`);
  const pf = path.join(prevDir, `${item.slug}.webp`);
  if (!fs.existsSync(lf) || fs.statSync(lf).size < 120 || !fs.existsSync(pf) || fs.statSync(pf).size < 1000) {
    if (fs.existsSync(lf)) fs.unlinkSync(lf);
    if (fs.existsSync(pf)) fs.unlinkSync(pf);
    continue;
  }

  let pricing;
  if (COMMERCIAL[item.slug]) {
    pricing = COMMERCIAL[item.slug];
  } else if (VERIFIED_OSS[item.slug] && ossMeta[item.slug]?.stars) {
    const om = ossMeta[item.slug];
    pricing = {
      billingModel: "self-hosted-oss",
      priceLabel: `Self-hosted ($0 ${VERIFIED_OSS[item.slug]})`,
      planName: VERIFIED_OSS[item.slug],
      pricingUrl: `https://github.com/${om.repo}`,
      note: `Open-source ${om.repo} (${om.stars.toLocaleString("en-US")} stars, updated ${om.pushedAt}). Excludes hosting.`,
      ossLicense: VERIFIED_OSS[item.slug],
      githubStars: om.stars,
    };
  } else {
    pricing = {
      billingModel: "enterprise-quote",
      ...(EUR_NOTES[item.slug] ? { priceLabel: "EUR / Quote", note: EUR_NOTES[item.slug] } : {}),
      ...(item.pricingUrl && item.pricingUrl !== item.website ? { pricingUrl: item.pricingUrl } : {}),
    };
  }

  // Compact defaults
  const pr = { ...pricing };
  if (pr.annualDiscountPct === 0) delete pr.annualDiscountPct;
  if (pr.hasPublishedMonthly === false) delete pr.hasPublishedMonthly;
  if (pr.planName === "Custom") delete pr.planName;

  selected.push({
    slug: item.slug,
    name: item.name,
    categoryKey: item.categoryKey,
    website: item.website,
    summary: cleanSummary(item.desc || item.title, item.name),
    pricing: pr,
  });
  credits.push({
    slug: item.slug,
    name: item.name,
    source: item.website,
    logo: "Official favicon / Google S2 128px PNG converted to WebP",
    preview: "Live homepage screenshot captured 2026-12-20",
  });
}

selected.sort((a, b) => {
  const rank = (x) => (x.pricing.tiers?.length ? 0 : x.pricing.billingModel === "self-hosted-oss" ? 1 : 2);
  const dr = rank(a) - rank(b);
  if (dr !== 0) return dr;
  if (a.pricing.billingModel === "self-hosted-oss") return (b.pricing.githubStars || 0) - (a.pricing.githubStars || 0);
  return a.name.localeCompare(b.name);
});

fs.writeFileSync("/root/projects/track-gadwall-dir/src/data/catalog.json", JSON.stringify(selected));
fs.writeFileSync("/root/projects/track-gadwall-dir/src/data/media-credits.json", JSON.stringify(credits, null, 2));
const bytes = fs.statSync("/root/projects/track-gadwall-dir/src/data/catalog.json").size;
const comm = selected.filter((x) => x.pricing.tiers?.length).length;
const oss = selected.filter((x) => x.pricing.billingModel === "self-hosted-oss").length;
console.log(`catalog.json: total=${selected.length}, commercial=${comm}, oss=${oss}, priced=${comm + oss}, bytes=${bytes} (${(bytes / 1024).toFixed(1)} KiB)`);
console.log("commercial slugs:", selected.filter((x) => x.pricing.tiers?.length).map((x) => x.slug).join(","));
console.log("oss slugs:", selected.filter((x) => x.pricing.billingModel === "self-hosted-oss").map((x) => x.slug).join(","));
