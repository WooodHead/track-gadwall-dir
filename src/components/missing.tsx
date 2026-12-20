import { Link } from "@tanstack/react-router";
import type { Messages } from "../lib/i18n/en";

export function MissingPage({ msg }: { msg?: Messages }) {
  return (
    <section className="tg-section">
      <div className="tg-wrap" style={{ maxWidth: 640, paddingTop: 48, paddingBottom: 64 }}>
        <div className="tg-mark" style={{ width: 40, height: 40, marginBottom: 20 }}>TG</div>
        <h1>{msg?.notFoundTitle ?? "Page not found"}</h1>
        <p className="tg-lead" style={{ margin: "14px 0 24px" }}>
          {msg?.notFoundBody ?? "That route does not exist on TrackGadwall. Return to the directory to compare analytics pricing."}
        </p>
        <Link to="/" className="tg-btn tg-btn-primary">
          {msg?.notFoundCta ?? "Return to directory"}
        </Link>
      </div>
    </section>
  );
}
