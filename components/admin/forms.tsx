"use client";
import { startTransition, useActionState, type FormEvent } from "react";
import { changePassword, login, saveSettings, type State } from "@/app/yonetim/actions";

export function Status({ state }: { state: State }) {
  return <p role="status" className={state.error ? "status error" : "status ok"}>{state.error ?? state.ok ?? ""}</p>;
}

// Formu React'in otomatik sıfırlaması olmadan gönderir; hata olursa yazılanlar kaybolmaz.
export const submitWith = (action: (form: FormData) => void) => (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  const form = new FormData(e.currentTarget);
  startTransition(() => action(form));
};

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action} className="stack">
      <label>Kullanıcı adı<input name="username" autoComplete="username" required /></label>
      <label>Parola<input name="password" type="password" autoComplete="current-password" required /></label>
      <button className="button" disabled={pending}>Giriş yap</button>
      <Status state={state} />
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, {});
  return (
    <form action={action} className="stack narrow">
      <label>Mevcut parola<input name="current" type="password" autoComplete="current-password" required /></label>
      <label>Yeni parola<input name="next" type="password" autoComplete="new-password" minLength={10} required /></label>
      <button className="button" disabled={pending}>Parolayı değiştir</button>
      <Status state={state} />
    </form>
  );
}

export function SettingsForm({ fields, values }: { fields: { key: string; label: string; help?: string }[]; values: Record<string, string> }) {
  const [state, action, pending] = useActionState(saveSettings, {});
  return (
    <form onSubmit={submitWith(action)} className="stack narrow">
      {fields.map((f) => (
        <label key={f.key}>{f.label}<input name={f.key} defaultValue={values[f.key] ?? ""} />{f.help && <small>{f.help}</small>}</label>
      ))}
      <div className="bar"><button className="button" disabled={pending}>Kaydet</button><Status state={state} /></div>
    </form>
  );
}
