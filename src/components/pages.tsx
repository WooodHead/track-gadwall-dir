import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { DEFAULT_INPUT } from "../lib/catalog";
import type { Messages } from "../lib/i18n/en";
import { createWindseedAccountHook } from "../lib/shared-kit/directory-account-client";
import { trackEvent } from "../lib/telemetry";

export const useTrackGadwallAccount = createWindseedAccountHook("track-gadwall-dir", "https://trackgadwall.windseed.app");

export function PricingPage({ msg }: { msg: Messages }) {
  const { account, startCheckout, startGoogleSignIn } = useTrackGadwallAccount();
  const [busy, setBusy] = useState<"pro" | "featured" | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    trackEvent("pricing_view");
  }, []);

  async function buy(plan: "pro" | "featured") {
    setBusy(plan);
    setErr("");
    trackEvent("checkout_started", plan);
    const res = await startCheckout(plan);
    if (!res.ok) {
      setErr(res.error ?? "Unable to start checkout.");
      setBusy(null);
    }
  }

  return (
    <>
      <section className="tg-page-head">
        <div className="tg-wrap">
          <div className="tg-crumb"><Link to="/">{msg.navDirectory}</Link> / {msg.navPricing}</div>
          <h1>{msg.pricingTitle}</h1>
          <p className="tg-lead">{msg.pricingSub}</p>
        </div>
      </section>
      <section className="tg-section">
        <div className="tg-wrap">
          {err && <div className="tg-notice" style={{ marginBottom: 20 }}>{err}</div>}
          <div className="tg-pricing-grid">
            <div className="tg-price-card tg-price-card-featured">
              <h2>{msg.proCardTitle}</h2>
              <div className="tg-price-big">{msg.proCardPrice}</div>
              <p className="tg-mono" style={{ fontSize: "0.8rem", color: "var(--tg-muted)" }}>{msg.proCardCadence}</p>
              <p className="tg-section-sub">{msg.proCardDesc}</p>
              {account.active ? (
                <a href="/api/export/workbook" className="tg-btn tg-btn-petrol">{msg.statusUnlocked}</a>
              ) : (
                <button type="button" className="tg-btn tg-btn-primary" disabled={busy !== null} onClick={() => buy("pro")}>
                  {busy === "pro" ? "Opening checkout..." : msg.proCardCta}
                </button>
              )}
              <button type="button" className="tg-btn tg-btn-ghost tg-btn-sm" onClick={() => startGoogleSignIn()}>
                {msg.restoreLink}
              </button>
            </div>
            <div className="tg-price-card">
              <h2>{msg.featuredCardTitle}</h2>
              <div className="tg-price-big">{msg.featuredCardPrice}</div>
              <p className="tg-mono" style={{ fontSize: "0.8rem", color: "var(--tg-muted)" }}>{msg.featuredCardCadence}</p>
              <p className="tg-section-sub">{msg.featuredCardDesc}</p>
              <button type="button" className="tg-btn tg-btn-petrol" disabled={busy !== null} onClick={() => buy("featured")}>
                {busy === "featured" ? "Opening checkout..." : msg.featuredCardCta}
              </button>
              <Link to="/$" params={{ _splat: "submit" }} className="tg-btn tg-btn-ghost tg-btn-sm">
                {msg.navSubmit}
              </Link>
            </div>
          </div>
          <div className="tg-panel" style={{ marginTop: 24, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
            <div>
              <h2 style={{ fontSize: "1.1rem", marginBottom: 4 }}>{msg.sampleTitle}</h2>
              <p className="tg-section-sub">{msg.sampleDesc}</p>
            </div>
            <a href="/api/export/sample" className="tg-btn tg-btn-ghost">{msg.btnDownloadSample}</a>
          </div>
        </div>
      </section>
    </>
  );
}

export function ExportPage({ msg }: { msg: Messages }) {
  const { account, startGoogleSignIn } = useTrackGadwallAccount();
  const [eventsK, setEventsK] = useState(DEFAULT_INPUT.eventsK);
  const [replaysK, setReplaysK] = useState(DEFAULT_INPUT.replaysK);
  const [seats, setSeats] = useState(DEFAULT_INPUT.seats);
  const [sites, setSites] = useState(DEFAULT_INPUT.sites);
  const [cycle, setCycle] = useState<"annual" | "monthly">("annual");
  const [label, setLabel] = useState("Q1 SaaS Forecast");
  const [presets, setPresets] = useState<Array<{ id: string; label: string; events_k: number; replays_k: number; seats: number; sites: number; billing_cycle: string }>>([]);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!account.loggedIn) return;
    fetch("/api/presets", { credentials: "include" })
      .then((r) => (r.ok ? (r.json() as Promise<{ items?: typeof presets }>) : null))
      .then((d) => { if (d?.items) setPresets(d.items); })
      .catch(() => {});
  }, [account.loggedIn]);

  const qs = `events=${eventsK}&replays=${replaysK}&seats=${seats}&sites=${sites}&cycle=${cycle}`;

  async function savePreset(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/presets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ label, eventsK, replaysK, seats, sites, cycle, slugs: ["plausible", "fathom", "posthog"] }),
    });
    if (res.ok) {
      setNote("Saved scenario.");
      trackEvent("budget_saved");
      const list = await fetch("/api/presets", { credentials: "include" }).then((r) => r.json() as Promise<{ items?: typeof presets }>);
      if (list.items) setPresets(list.items);
    } else {
      setNote("Sign in and unlock Pro ($12) to save cloud scenarios.");
    }
  }

  return (
    <>
      <section className="tg-page-head">
        <div className="tg-wrap">
          <div className="tg-crumb"><Link to="/">{msg.navDirectory}</Link> / {msg.navExport}</div>
          <h1>{msg.exportTitle}</h1>
          <p className="tg-lead">{msg.exportSub}</p>
        </div>
      </section>
      <section className="tg-section">
        <div className="tg-wrap">
          <div className="tg-panel" style={{ marginBottom: 24 }}>
            <div className="tg-meters-grid">
              <div className="tg-field">
                <label htmlFor="ex-ev">{msg.labelEvents} (k)</label>
                <input id="ex-ev" type="number" min={10} max={50000} className="tg-input" value={eventsK} onChange={(e) => setEventsK(Number(e.target.value) || 100)} />
              </div>
              <div className="tg-field">
                <label htmlFor="ex-rep">{msg.labelReplays} (k)</label>
                <input id="ex-rep" type="number" min={0} max={500} className="tg-input" value={replaysK} onChange={(e) => setReplaysK(Number(e.target.value) || 0)} />
              </div>
              <div className="tg-field">
                <label htmlFor="ex-seats">{msg.labelSeats}</label>
                <input id="ex-seats" type="number" min={1} max={200} className="tg-input" value={seats} onChange={(e) => setSeats(Number(e.target.value) || 1)} />
              </div>
              <div className="tg-field">
                <label htmlFor="ex-sites">{msg.labelSites}</label>
                <input id="ex-sites" type="number" min={1} max={200} className="tg-input" value={sites} onChange={(e) => setSites(Number(e.target.value) || 1)} />
              </div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", marginTop: 20 }}>
              <select className="tg-select" aria-label="Billing cycle" value={cycle} onChange={(e) => setCycle(e.target.value === "monthly" ? "monthly" : "annual")}>
                <option value="annual">{msg.cycleAnnual}</option>
                <option value="monthly">{msg.cycleMonthly}</option>
              </select>
              <a href={`/api/export/sample?${qs}`} className="tg-btn tg-btn-ghost">{msg.btnDownloadSample}</a>
              {account.active ? (
                <a href={`/api/export/workbook?${qs}`} className="tg-btn tg-btn-primary">Download Full Workbook</a>
              ) : (
                <Link to="/$" params={{ _splat: "pricing" }} className="tg-btn tg-btn-primary">{msg.btnUnlockPro}</Link>
              )}
            </div>
          </div>

          <div className="tg-panel">
            <h2 style={{ fontSize: "1.12rem", marginBottom: 12 }}>Cloud Saved Scenarios</h2>
            {!account.loggedIn ? (
              <button type="button" className="tg-btn tg-btn-ghost" onClick={() => startGoogleSignIn()}>{msg.signInGoogle}</button>
            ) : (
              <form className="tg-form-grid" onSubmit={savePreset} style={{ maxWidth: 460 }}>
                <div className="tg-field">
                  <label htmlFor="pre-lbl">Scenario name</label>
                  <input id="pre-lbl" className="tg-input" value={label} onChange={(e) => setLabel(e.target.value)} required />
                </div>
                <button type="submit" className="tg-btn tg-btn-petrol tg-btn-sm">Save scenario</button>
                {note && <p className="tg-section-sub">{note}</p>}
              </form>
            )}
            {presets.length > 0 && (
              <ul style={{ marginTop: 14, paddingLeft: 20 }}>
                {presets.map((p) => (
                  <li key={p.id}>{p.label} — {p.events_k}k events, {p.replays_k}k rec, {p.seats} seats, {p.sites} sites ({p.billing_cycle})</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

export function SubmitPage({ msg }: { msg: Messages }) {
  const { account, startGoogleSignIn, startCheckout } = useTrackGadwallAccount();
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [topic, setTopic] = useState("Web Analytics");
  const [summary, setSummary] = useState("");
  const [offer, setOffer] = useState("");
  const [tier, setTier] = useState<"standard" | "featured">("standard");
  const [status, setStatus] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("");
    const res = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ name, website, topic, summary, offer, tier }),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; id?: string; error?: string };
    if (!res.ok || !data.id) {
      setStatus(data.error ?? "Submission failed.");
      return;
    }
    trackEvent("vendor_submitted", tier);
    if (tier === "featured") {
      await startCheckout("featured", data.id);
    } else {
      setStatus("Submitted for review.");
      setName("");
      setWebsite("");
      setSummary("");
      setOffer("");
    }
  }

  return (
    <>
      <section className="tg-page-head">
        <div className="tg-wrap">
          <div className="tg-crumb"><Link to="/">{msg.navDirectory}</Link> / {msg.navSubmit}</div>
          <h1>{msg.submitTitle}</h1>
          <p className="tg-lead">{msg.submitSub}</p>
        </div>
      </section>
      <section className="tg-section">
        <div className="tg-wrap">
          <div className="tg-panel" style={{ maxWidth: 640 }}>
            {!account.loggedIn ? (
              <div style={{ display: "grid", gap: 14 }}>
                <p className="tg-section-sub">{msg.submitSignInHint}</p>
                <button type="button" className="tg-btn tg-btn-primary" style={{ justifySelf: "start" }} onClick={() => startGoogleSignIn()}>
                  {msg.signInGoogle}
                </button>
              </div>
            ) : (
              <form className="tg-form-grid" onSubmit={onSubmit}>
                <div className="tg-field"><label htmlFor="sb-name">{msg.submitName}</label><input id="sb-name" className="tg-input" required value={name} onChange={(e) => setName(e.target.value)} /></div>
                <div className="tg-field"><label htmlFor="sb-url">{msg.submitUrl}</label><input id="sb-url" type="url" placeholder="https://" className="tg-input" required value={website} onChange={(e) => setWebsite(e.target.value)} /></div>
                <div className="tg-field">
                  <label htmlFor="sb-topic">{msg.submitTopic}</label>
                  <select id="sb-topic" className="tg-select" value={topic} onChange={(e) => setTopic(e.target.value)}>
                    <option value="Web Analytics">Web Analytics</option>
                    <option value="Product Analytics">Product Analytics</option>
                    <option value="Session Recording">Session Recording &amp; Heatmaps</option>
                    <option value="Open-Source Self-Hosted">Open-Source Self-Hosted</option>
                    <option value="Mobile SDK">Mobile &amp; App SDK</option>
                  </select>
                </div>
                <div className="tg-field"><label htmlFor="sb-sum">{msg.submitSummary}</label><textarea id="sb-sum" className="tg-textarea" minLength={10} required value={summary} onChange={(e) => setSummary(e.target.value)} /></div>
                <div className="tg-field"><label htmlFor="sb-offer">{msg.submitOffer}</label><input id="sb-offer" className="tg-input" value={offer} onChange={(e) => setOffer(e.target.value)} /></div>
                <div className="tg-field">
                  <label htmlFor="sb-tier">Review speed</label>
                  <select id="sb-tier" className="tg-select" value={tier} onChange={(e) => setTier(e.target.value === "featured" ? "featured" : "standard")}>
                    <option value="standard">Standard review (Free)</option>
                    <option value="featured">Priority review ($29 one-time)</option>
                  </select>
                </div>
                {status && <div className="tg-notice">{status}</div>}
                <button type="submit" className="tg-btn tg-btn-primary">{msg.submitBtn}</button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

export function AccountPage({ msg }: { msg: Messages }) {
  const { account, startGoogleSignIn, signOut } = useTrackGadwallAccount();
  const [subs, setSubs] = useState<Array<{ id: string; name: string; website: string; tier: string; status: string }>>([]);

  useEffect(() => {
    if (!account.loggedIn) return;
    fetch("/api/submissions", { credentials: "include" })
      .then((r) => (r.ok ? (r.json() as Promise<{ items?: typeof subs }>) : null))
      .then((d) => { if (d?.items) setSubs(d.items); })
      .catch(() => {});
  }, [account.loggedIn]);

  return (
    <>
      <section className="tg-page-head">
        <div className="tg-wrap">
          <div className="tg-crumb"><Link to="/">{msg.navDirectory}</Link> / {msg.navAccount}</div>
          <h1>{msg.accountTitle}</h1>
          <p className="tg-lead">{msg.accountSub}</p>
        </div>
      </section>
      <section className="tg-section">
        <div className="tg-wrap">
          <div className="tg-panel" style={{ maxWidth: 640, display: "grid", gap: 16 }}>
            {account.loading ? (
              <p className="tg-section-sub">Loading...</p>
            ) : !account.loggedIn ? (
              <button type="button" className="tg-btn tg-btn-primary" style={{ justifySelf: "start" }} onClick={() => startGoogleSignIn()}>
                {msg.signInGoogle}
              </button>
            ) : (
              <>
                <div className="tg-kv-list">
                  <div className="tg-kv-row"><span>Email</span><span>{account.email}</span></div>
                  <div className="tg-kv-row"><span>Status</span><span className={`tg-badge ${account.active ? "tg-badge-free" : ""}`}>{account.active ? msg.statusUnlocked : msg.statusFree}</span></div>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                  {account.active ? (
                    <a href="/api/export/workbook" className="tg-btn tg-btn-primary">Download Full Workbook</a>
                  ) : (
                    <Link to="/$" params={{ _splat: "pricing" }} className="tg-btn tg-btn-primary">{msg.btnUnlockPro}</Link>
                  )}
                  <button type="button" className="tg-btn tg-btn-ghost" onClick={signOut}>{msg.signOut}</button>
                </div>
                {subs.length > 0 && (
                  <div style={{ marginTop: 12 }}>
                    <h2 style={{ fontSize: "1.05rem", marginBottom: 8 }}>Your submissions</h2>
                    <ul style={{ margin: 0, paddingLeft: 20 }}>
                      {subs.map((s) => <li key={s.id}>{s.name} ({s.tier}) — {s.status}</li>)}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

export function LegalPage({ msg, kind }: { msg: Messages; kind: "privacy" | "terms" | "refund" | "media-credits" }) {
  const title =
    kind === "privacy" ? msg.footerPrivacy :
    kind === "terms" ? msg.footerTerms :
    kind === "refund" ? msg.footerRefund : msg.footerCredits;
  const body =
    kind === "privacy" ? msg.privacyBody :
    kind === "terms" ? msg.termsBody :
    kind === "refund" ? msg.refundBody : msg.creditsBody;
  return (
    <>
      <section className="tg-page-head">
        <div className="tg-wrap">
          <div className="tg-crumb"><Link to="/">{msg.navDirectory}</Link> / {title}</div>
          <h1>{title}</h1>
          <p className="tg-mono" style={{ fontSize: "0.82rem", color: "var(--tg-muted)" }}>{msg.legalUpdated}</p>
        </div>
      </section>
      <section className="tg-section">
        <div className="tg-wrap">
          <div className="tg-prose"><p>{body}</p></div>
        </div>
      </section>
    </>
  );
}
