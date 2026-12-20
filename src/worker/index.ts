import handler from "@tanstack/react-start/server-entry";
import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../data/collections";
import { items, pricedItems } from "../lib/catalog";

const publicPaths: string[] = [
  "/",
  "/compare",
  ...COMPARE_PAIRS.map((p) => `/compare/${p.slug}`),
  "/budget",
  ...BUDGET_SCENARIOS.map((s) => `/budget/${s.slug}`),
  "/guides",
  ...GUIDES.map((g) => `/guides/${g.slug}`),
  "/pricing",
  "/export",
  "/submit",
  "/account",
  "/privacy",
  "/terms",
  "/refund",
  "/media-credits",
  ...items.map((it) => `/tools/${it.slug}`),
];
import {
  buildLegacyLangRedirectResponse,
  buildMultilingualRobotsTxt,
  buildMultilingualSitemapXml,
} from "../lib/i18n-prefix-seo";
import { proxyPostHogRequest } from "../lib/shared-kit/worker-platform-proxy";
import { createApi, PROD_ORIGIN, type Env } from "./api";
import { discoverOpenSourceAnalyticsTools } from "./discovery";

const api = createApi();

const NOT_FOUND_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>Page not found | TrackGadwall</title>
  <style>
    body{margin:0;background:#f2f4f7;color:#111827;font-family:system-ui,-apple-system,sans-serif}
    main{max-width:680px;margin:0 auto;padding:96px 24px}
    .mark{display:inline-grid;place-items:center;width:36px;height:36px;border-radius:6px;background:#111827;color:#ffffff;font-weight:700;font-size:13px;margin-bottom:24px}
    h1{font-size:40px;line-height:1.15;margin:0 0 16px;font-weight:700}
    p{font-size:17px;line-height:1.65;color:#475569;margin:0 0 28px}
    a{display:inline-block;background:#b45309;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:6px;font-weight:600}
    a:hover{background:#92400e}
  </style>
</head>
<body>
  <main>
    <div class="mark">TG</div>
    <h1>Page not found</h1>
    <p>That analytics route does not exist on TrackGadwall. Return to the directory to compare pageview tiers, event metering, and session recording costs.</p>
    <a href="/">Return to directory</a>
  </main>
</body>
</html>`;

export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(req.url);
    const isDev = env.SITE_STAGE === "dev" || url.hostname.includes("-dev.");

    if (url.pathname === "/favicon.ico") {
      return new Response(null, { status: 204, headers: { "Cache-Control": "public, max-age=86400" } });
    }
    if (url.pathname.startsWith("/ph/") || url.pathname === "/ingest" || url.pathname.startsWith("/ingest/")) {
      return proxyPostHogRequest(req);
    }
    if (url.pathname === "/robots.txt") {
      const resp = buildMultilingualRobotsTxt(PROD_ORIGIN, !isDev);
      if (isDev) {
        const out = new Response(resp.body, resp);
        out.headers.set("X-Robots-Tag", "noindex, nofollow");
        return out;
      }
      return resp;
    }
    if (url.pathname === "/llms.txt") {
      const llms = [
        "# TrackGadwall",
        "",
        "> Product analytics, privacy web analytics, and session recording pricing directory.",
        "",
        `- Platforms tracked: ${items.length}`,
        `- Verified priced models: ${pricedItems.length} (commercial USD tiers + open-source licenses)`,
        "- Estimator inputs: monthly events/pageviews, session recordings, team seats, tracked sites, billing cycle",
        "- Pricing: browsing & estimator free; 5-sheet live-formula Excel workbook $12 one-time; priority vendor review $29 one-time",
        "",
        "## Key Pages",
        `- [Directory](${PROD_ORIGIN}/)`,
        `- [Chinese Directory](${PROD_ORIGIN}/zh)`,
        `- [Comparisons](${PROD_ORIGIN}/compare)`,
        `- [Growth Scenarios](${PROD_ORIGIN}/budget)`,
        `- [Buyer Guides](${PROD_ORIGIN}/guides)`,
        `- [Workbook & Pricing](${PROD_ORIGIN}/pricing)`,
        `- [Sitemap](${PROD_ORIGIN}/sitemap.xml)`,
      ].join("\n");
      return new Response(llms, { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
    }
    if (env.INDEXNOW_KEY && url.pathname === `/${env.INDEXNOW_KEY}.txt`) {
      return new Response(env.INDEXNOW_KEY, { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=86400" } });
    }
    if (url.pathname === "/sitemap.xml") {
      const today = new Date().toISOString().slice(0, 10);
      const entries = Array.from(new Set([...publicPaths, ...items.map((it) => `/tools/${it.slug}`)])).map((p) => ({
        path: p,
        lastmod: today,
        locales: p.startsWith("/guides/") ? (["en", "zh"] as const) : undefined,
      }));
      const xml = buildMultilingualSitemapXml(PROD_ORIGIN, entries, today);
      return new Response(xml, { status: 200, headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
    }
    const legacy = buildLegacyLangRedirectResponse(req);
    if (legacy) return legacy;
    if (url.pathname.startsWith("/api/")) return api.fetch(req, env, ctx);

    const res = await handler.fetch(req, { context: { env, ctx, catalogCount: items.length, pricedCount: pricedItems.length } } as never);
    if (res.status === 404) {
      return new Response(NOT_FOUND_HTML, {
        status: 404,
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" },
      });
    }
    if (isDev) {
      const out = new Response(res.body, res);
      out.headers.set("X-Robots-Tag", "noindex, nofollow");
      return out;
    }
    return res;
  },
  async scheduled(_event: ScheduledEvent, env: Env, ctx: ExecutionContext): Promise<void> {
    ctx.waitUntil(discoverOpenSourceAnalyticsTools(env.DB).catch(() => {}));
  },
};
