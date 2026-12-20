import { useState } from "react";
import type { Messages } from "../lib/i18n/en";
import { createUuid } from "../lib/shared-kit/bot-and-behavior";
import { useEscapeKey } from "../lib/shared-kit/ux-hooks";

export function FeedbackModal({
  open,
  onClose,
  msg,
  locale,
}: {
  open: boolean;
  onClose: () => void;
  msg: Messages;
  locale: string;
}) {
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  useEscapeKey(open, onClose);
  if (!open) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (message.trim().length < 5) return;
    setState("sending");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId: createUuid(),
          message: message.trim(),
          email: email.trim(),
          locale,
          category: "other",
          website: "",
        }),
      });
      if (res.ok) {
        setState("done");
        setMessage("");
        setEmail("");
      } else {
        setState("error");
      }
    } catch {
      setState("error");
    }
  }

  return (
    <div className="tg-modal-backdrop" role="dialog" aria-modal="true" aria-label={msg.feedbackTitle} onClick={onClose}>
      <div className="tg-modal" onClick={(e) => e.stopPropagation()}>
        <div className="tg-modal-head">
          <h2>{msg.feedbackTitle}</h2>
          <button type="button" className="tg-btn tg-btn-ghost tg-btn-sm" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        {state === "done" ? (
          <div className="tg-notice tg-notice-ok">{msg.feedbackSent}</div>
        ) : (
          <form className="tg-form-grid" onSubmit={submit}>
            <div className="tg-field">
              <label htmlFor="tg-fb-msg">{msg.feedbackMessage}</label>
              <textarea
                id="tg-fb-msg"
                className="tg-textarea"
                required
                minLength={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
            <div className="tg-field">
              <label htmlFor="tg-fb-email">{msg.feedbackEmail}</label>
              <input
                id="tg-fb-email"
                type="email"
                className="tg-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {state === "error" && <div className="tg-notice">Unable to send right now. Please try again.</div>}
            <button type="submit" className="tg-btn tg-btn-primary" disabled={state === "sending"}>
              {msg.feedbackSend}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
