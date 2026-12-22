"use client";
import { startTransition, useActionState } from "react";
import { sendMessage, type ContactState } from "@/app/[lang]/actions";
import { ui, type Lang } from "@/lib/i18n";

export function ContactForm({ lang }: { lang: Lang }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, { status: "idle" });
  const s = ui[lang];
  if (state.status === "sent") return <p role="status" className="lead">{s.sent}</p>;
  return (
    <form className="form" noValidate onSubmit={(e) => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      startTransition(() => action(form));
    }}>
      <label>{s.name}<input name="name" autoComplete="name" required maxLength={120} /></label>
      <label>{s.email}<input name="email" type="email" autoComplete="email" required maxLength={200} /></label>
      <label>{s.message}<textarea name="message" rows={6} required maxLength={5000} /></label>
      <div className="trap" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      <button className="button" disabled={pending}>{pending ? s.sending : s.send}</button>
      <p role="status" className="error">{state.status === "invalid" ? s.invalid : state.status === "tooMany" ? s.tooMany : ""}</p>
    </form>
  );
}
