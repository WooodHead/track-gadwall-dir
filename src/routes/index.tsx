import { createFileRoute } from "@tanstack/react-router";
import { DirectoryHome } from "../components/directory";
import { loadMessages } from "../lib/i18n";
import {
  buildMultilingualHeadLinks,
  buildMultilingualOgMeta,
  SUPPORTED_LOCALES,
} from "../lib/i18n-prefix-seo";

const ORIGIN = "https://trackgadwall.windseed.app";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    const locale = context.getLocale();
    const messages = await loadMessages(locale);
    return { locale, messages };
  },
  head: ({ loaderData }) => {
    const locale = loaderData?.locale ?? "en";
    const msg = loaderData?.messages;
    const title = msg ? `${msg.brand} — ${msg.tagline}` : "TrackGadwall — Product & Web Analytics Pricing Directory";
    const desc = msg?.heroSubtitle ?? "Compare web analytics, product analytics, session recording, and open-source self-hosted pricing across 168 platforms.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:type", content: "website" },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        ...buildMultilingualOgMeta(ORIGIN, "/", locale, SUPPORTED_LOCALES),
        { name: "twitter:card", content: "summary" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: desc },
      ],
      links: buildMultilingualHeadLinks(ORIGIN, "/", locale, SUPPORTED_LOCALES),
    };
  },
  component: IndexRoute,
});

function IndexRoute() {
  const { locale, messages } = Route.useLoaderData();
  return <DirectoryHome msg={messages} locale={locale} />;
}
