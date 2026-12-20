import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const mode = process.argv[2] || "verify";
const runner = fileURLToPath(new URL("../../directory-sites-docs/shared/site-verify-runner.mjs", import.meta.url));
const pw = fileURLToPath(new URL("../node_modules/playwright-core", import.meta.url));
const origin = process.env.SITE_ORIGIN || "https://trackgadwall.windseed.app";

const opts =
  mode === "integration"
    ? ["--search-term", "Plausible", "--card-selector", "article.tg-card", "--compare-btn", "Compare", "--compare-bar", "Compare (2)", "--extra-route", "/tools/plausible", "--notfound-link", "Return to directory", "--playwright-path", pw]
    : ["--product-id", "track-gadwall-dir", "--brand", "TrackGadwall", "--routes", "/,/zh,/ja,/de,/compare,/compare/plausible-vs-fathom,/budget,/budget/500k-events-posthog-vs-mixpanel,/guides,/guides/analytics-pricing-models-2026,/pricing,/export,/submit,/account,/privacy,/terms,/refund,/media-credits,/tools/plausible,/tools/fathom,/tools/posthog,/tools/umami"];

const result = spawnSync(process.execPath, [runner, mode, "--origin", origin, ...opts, ...process.argv.slice(3)], { stdio: "inherit" });
process.exit(result.status ?? 1);
