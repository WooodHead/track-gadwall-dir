import { lazy, Suspense, useEffect, useState } from "react";
import { createRootRouteWithContext, HeadContent, Link, Outlet, Scripts, useRouterState } from "@tanstack/react-router";
import { MissingPage } from "../components/missing";

const FeedbackModal = lazy(() => import("../components/feedback").then((m) => ({ default: m.FeedbackModal })));
import { loadMessages, registerMessages } from "../lib/i18n";
import {
  buildLocaleSwitchHref,
  LOCALE_DESCRIPTORS,
  SUPPORTED_LOCALES,
  type SiteLocale,
} from "../lib/i18n-prefix-seo";
import { initTelemetry } from "../lib/telemetry";
import type { RouterContext } from "../router";
import siteCss from "../styles/site.css?url";

export const Route = createRootRouteWithContext<RouterContext>()({
  loader: async ({ context }) => {
    const locale: SiteLocale = context.getLocale();
    const messages = await loadMessages(locale);
    registerMessages(locale, messages);
    return { locale, messages };
  },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#111827" },
    ],
    links: [{ rel: "stylesheet", href: siteCss }],
  }),
  component: RootDocument,
  notFoundComponent: () => <MissingPage />,
});

function RootDocument() {
  const { locale, messages } = Route.useLoaderData();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [menuOpen, setMenuOpen] = useState(false);
  const [fbOpen, setFbOpen] = useState(false);

  useEffect(() => {
    initTelemetry();
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  function onLocaleChange(next: SiteLocale) {
    if (typeof window === "undefined") return;
    const href = buildLocaleSwitchHref(pathname, window.location.search, next);
    window.location.assign(href);
  }

  const navItems: Array<{ to: "/" | "/$"; splat?: string; label: string; active: boolean }> = [
    { to: "/", label: messages.navDirectory, active: pathname === "/" },
    { to: "/$", splat: "compare", label: messages.navCompare, active: pathname.startsWith("/compare") },
    { to: "/$", splat: "budget", label: messages.navBudget, active: pathname.startsWith("/budget") },
    { to: "/$", splat: "guides", label: messages.navGuides, active: pathname.startsWith("/guides") },
    { to: "/$", splat: "pricing", label: messages.navPricing, active: pathname === "/pricing" },
    { to: "/$", splat: "submit", label: messages.navSubmit, active: pathname === "/submit" },
  ];

  const htmlLang = LOCALE_DESCRIPTORS[locale]?.htmlLang ?? "en";

  return (
    <html lang={htmlLang}>
      <head>
        <HeadContent />
      </head>
      <body>
        <a href="#main-content" className="tg-skip">{messages.skipToContent}</a>
        <header className="tg-header">
          <div className="tg-wrap tg-header-inner">
            <Link to="/" className="tg-brand">
              <span className="tg-mark" aria-hidden="true">TG</span>
              <span>{messages.brand}</span>
            </Link>
            <nav className="tg-nav" aria-label="Main navigation">
              {navItems.map((item) =>
                item.to === "/" ? (
                  <Link key="home" to="/" data-active={item.active}>{item.label}</Link>
                ) : (
                  <Link key={item.splat} to="/$" params={{ _splat: item.splat! }} data-active={item.active}>
                    {item.label}
                  </Link>
                ),
              )}
            </nav>
            <div className="tg-header-actions">
              <select
                className="tg-select"
                aria-label="Language"
                value={locale}
                onChange={(e) => onLocaleChange(e.target.value as SiteLocale)}
              >
                {SUPPORTED_LOCALES.map((loc) => (
                  <option key={loc} value={loc}>
                    {LOCALE_DESCRIPTORS[loc].shortLabel} · {LOCALE_DESCRIPTORS[loc].nativeLabel}
                  </option>
                ))}
              </select>
              <Link to="/$" params={{ _splat: "account" }} className="tg-btn tg-btn-ghost tg-btn-sm tg-header-account">
                {messages.navAccount}
              </Link>
              <button
                type="button"
                className="tg-mobile-toggle"
                aria-label="Toggle menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
              >
                {menuOpen ? "×" : "≡"}
              </button>
            </div>
          </div>
          <div className="tg-mobile-drawer" data-open={menuOpen}>
            {navItems.map((item) =>
              item.to === "/" ? (
                <Link key="m-home" to="/">{item.label}</Link>
              ) : (
                <Link key={`m-${item.splat}`} to="/$" params={{ _splat: item.splat! }}>{item.label}</Link>
              ),
            )}
            <Link to="/$" params={{ _splat: "export" }}>{messages.navExport}</Link>
            <Link to="/$" params={{ _splat: "account" }}>{messages.navAccount}</Link>
          </div>
        </header>

        <main id="main-content">
          <Outlet />
        </main>

        <footer className="tg-footer">
          <div className="tg-wrap">
            <div className="tg-footer-grid">
              <div>
                <div className="tg-brand" style={{ marginBottom: 10 }}>
                  <span className="tg-mark" aria-hidden="true">TG</span>
                  <span>{messages.brand}</span>
                </div>
                <p className="tg-section-sub" style={{ maxWidth: "48ch" }}>{messages.footerNote}</p>
              </div>
              <div>
                <div className="tg-footer-links">
                  <Link to="/$" params={{ _splat: "compare" }}>{messages.navCompare}</Link>
                  <Link to="/$" params={{ _splat: "budget" }}>{messages.navBudget}</Link>
                  <Link to="/$" params={{ _splat: "guides" }}>{messages.navGuides}</Link>
                  <Link to="/$" params={{ _splat: "pricing" }}>{messages.navPricing}</Link>
                  <Link to="/$" params={{ _splat: "export" }}>{messages.navExport}</Link>
                  <Link to="/$" params={{ _splat: "account" }}>{messages.navAccount}</Link>
                  <Link to="/$" params={{ _splat: "submit" }}>{messages.navSubmit}</Link>
                </div>
              </div>
              <div>
                <div className="tg-footer-links">
                  <Link to="/$" params={{ _splat: "privacy" }}>{messages.footerPrivacy}</Link>
                  <Link to="/$" params={{ _splat: "terms" }}>{messages.footerTerms}</Link>
                  <Link to="/$" params={{ _splat: "refund" }}>{messages.footerRefund}</Link>
                  <Link to="/$" params={{ _splat: "media-credits" }}>{messages.footerCredits}</Link>
                  <button
                    type="button"
                    style={{ border: 0, background: "transparent", padding: 0, color: "var(--tg-petrol)", cursor: "pointer", fontSize: "inherit" }}
                    onClick={() => setFbOpen(true)}
                  >
                    {messages.footerFeedback}
                  </button>
                </div>
              </div>
            </div>
            <p className="tg-footer-note">{messages.disclaimerShort}</p>
          </div>
        </footer>

        {fbOpen && (
          <Suspense fallback={null}>
            <FeedbackModal open={fbOpen} onClose={() => setFbOpen(false)} msg={messages} locale={locale} />
          </Suspense>
        )}
        <Scripts />
      </body>
    </html>
  );
}
