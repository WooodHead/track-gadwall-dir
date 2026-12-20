import { createFileRoute, notFound } from "@tanstack/react-router";
import { MissingPage } from "../components/missing";
import { AccountPage, ExportPage, LegalPage, PricingPage, SubmitPage } from "../components/pages";
import {
  BudgetDetailPage,
  BudgetListPage,
  CompareDetailPage,
  CompareListPage,
  GuideDetailPage,
  GuidesListPage,
  ToolDetailPage,
  type GuideDoc,
} from "../components/subpages";
import { itemsBySlug } from "../lib/catalog";
import { loadMessages } from "../lib/i18n";
import {
  BILINGUAL_ONLY_LOCALES,
  buildMultilingualHeadLinks,
  buildMultilingualOgMeta,
  SUPPORTED_LOCALES,
} from "../lib/i18n-prefix-seo";

const ORIGIN = "https://trackgadwall.windseed.app";
const guideLoaders = import.meta.glob<{ default: GuideDoc }>("../data/guides/*.json");

export const Route = createFileRoute("/$")({
  validateSearch: (search: Record<string, unknown>): { tools?: string } =>
    typeof search.tools === "string" ? { tools: search.tools } : {},
  loader: async ({ params, context }) => {
    const splat = (params._splat ?? "").replace(/^\/+|\/+$/g, "");
    const locale = context.getLocale();
    const messages = await loadMessages(locale);
    const isZh = locale === "zh" || locale === "zh-tw";

    let pageTitle = "";
    let pageDesc = "";
    let bilingualOnly = false;
    let guideDoc: GuideDoc | null = null;

    if (splat === "compare") {
      pageTitle = `${messages.compareTitle} | ${messages.brand}`;
      pageDesc = messages.compareSub;
    } else if (splat.startsWith("compare/")) {
      const { COMPARE_PAIRS } = await import("../data/collections");
      const slug = splat.slice("compare/".length);
      const pair = COMPARE_PAIRS.find((p) => p.slug === slug);
      if (!pair) throw notFound();
      const a = itemsBySlug[pair.a];
      const b = itemsBySlug[pair.b];
      pageTitle = `${a.name} vs ${b.name} Pricing (2026) | ${messages.brand}`;
      pageDesc = isZh ? pair.angleZh : pair.angle;
    } else if (splat === "budget") {
      pageTitle = `${messages.budgetTitle} | ${messages.brand}`;
      pageDesc = messages.budgetSub;
    } else if (splat.startsWith("budget/")) {
      const { BUDGET_SCENARIOS } = await import("../data/collections");
      const slug = splat.slice("budget/".length);
      const sc = BUDGET_SCENARIOS.find((s) => s.slug === slug);
      if (!sc) throw notFound();
      pageTitle = `${isZh ? sc.titleZh : sc.title} | ${messages.brand}`;
      pageDesc = `${sc.eventsK}k events, ${sc.replaysK}k recordings, ${sc.seats} seats, ${sc.sites} sites.`;
    } else if (splat === "guides") {
      pageTitle = `${messages.guidesTitle} | ${messages.brand}`;
      pageDesc = messages.guidesSub;
    } else if (splat.startsWith("guides/")) {
      const { GUIDES } = await import("../data/collections");
      const slug = splat.slice("guides/".length);
      const g = GUIDES.find((x) => x.slug === slug);
      if (!g) throw notFound();
      bilingualOnly = true;
      const langKey = isZh ? "zh" : "en";
      const loader = guideLoaders[`../data/guides/${slug}.${langKey}.json`] ?? guideLoaders[`../data/guides/${slug}.en.json`];
      if (loader) {
        guideDoc = (await loader()).default;
      }
      pageTitle = `${guideDoc?.title ?? (isZh ? g.titleZh : g.title)} | ${messages.brand}`;
      pageDesc = guideDoc?.summary ?? (isZh ? g.summaryZh : g.summary);
    } else if (splat.startsWith("tools/")) {
      const slug = splat.slice("tools/".length);
      const it = itemsBySlug[slug];
      if (!it) throw notFound();
      pageTitle = `${it.name} Pricing & Alternatives (2026) | ${messages.brand}`;
      pageDesc = it.summary;
    } else if (splat === "pricing") {
      pageTitle = `${messages.pricingTitle} | ${messages.brand}`;
      pageDesc = messages.pricingSub;
    } else if (splat === "export") {
      pageTitle = `${messages.exportTitle} | ${messages.brand}`;
      pageDesc = messages.exportSub;
    } else if (splat === "submit") {
      pageTitle = `${messages.submitTitle} | ${messages.brand}`;
      pageDesc = messages.submitSub;
    } else if (splat === "account") {
      pageTitle = `${messages.accountTitle} | ${messages.brand}`;
      pageDesc = messages.accountSub;
    } else if (splat === "privacy") {
      pageTitle = `${messages.footerPrivacy} | ${messages.brand}`;
      pageDesc = messages.privacyBody;
    } else if (splat === "terms") {
      pageTitle = `${messages.footerTerms} | ${messages.brand}`;
      pageDesc = messages.termsBody;
    } else if (splat === "refund") {
      pageTitle = `${messages.footerRefund} | ${messages.brand}`;
      pageDesc = messages.refundBody;
    } else if (splat === "media-credits") {
      pageTitle = `${messages.footerCredits} | ${messages.brand}`;
      pageDesc = messages.creditsBody;
    } else {
      throw notFound();
    }

    return { splat, locale, messages, pageTitle, pageDesc, bilingualOnly, guideDoc };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { splat, locale, pageTitle, pageDesc, bilingualOnly } = loaderData;
    const enabled = bilingualOnly ? BILINGUAL_ONLY_LOCALES : SUPPORTED_LOCALES;
    const path = `/${splat}`;
    return {
      meta: [
        { title: pageTitle },
        { name: "description", content: pageDesc },
        { property: "og:type", content: bilingualOnly ? "article" : "website" },
        { property: "og:title", content: pageTitle },
        { property: "og:description", content: pageDesc },
        ...buildMultilingualOgMeta(ORIGIN, path, locale, enabled),
        { name: "twitter:card", content: "summary" },
        { name: "twitter:title", content: pageTitle },
        { name: "twitter:description", content: pageDesc },
      ],
      links: buildMultilingualHeadLinks(ORIGIN, path, locale, enabled),
    };
  },
  component: SplatRoute,
  notFoundComponent: () => <MissingPage />,
});

function SplatRoute() {
  const { splat, locale, messages, guideDoc } = Route.useLoaderData();
  const search = Route.useSearch();

  if (splat === "compare") return <CompareListPage msg={messages} locale={locale} extraTools={search.tools} />;
  if (splat.startsWith("compare/")) return <CompareDetailPage msg={messages} locale={locale} slug={splat.slice("compare/".length)} />;
  if (splat === "budget") return <BudgetListPage msg={messages} locale={locale} />;
  if (splat.startsWith("budget/")) return <BudgetDetailPage msg={messages} locale={locale} slug={splat.slice("budget/".length)} />;
  if (splat === "guides") return <GuidesListPage msg={messages} locale={locale} />;
  if (splat.startsWith("guides/")) return <GuideDetailPage msg={messages} locale={locale} slug={splat.slice("guides/".length)} guideDoc={guideDoc} />;
  if (splat.startsWith("tools/")) return <ToolDetailPage msg={messages} locale={locale} slug={splat.slice("tools/".length)} />;
  if (splat === "pricing") return <PricingPage msg={messages} />;
  if (splat === "export") return <ExportPage msg={messages} />;
  if (splat === "submit") return <SubmitPage msg={messages} />;
  if (splat === "account") return <AccountPage msg={messages} />;
  if (splat === "privacy" || splat === "terms" || splat === "refund" || splat === "media-credits") {
    return <LegalPage msg={messages} kind={splat} />;
  }
  return <MissingPage msg={messages} />;
}
