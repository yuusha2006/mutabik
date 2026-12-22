"use client";
import { useEffect, useRef, useState } from "react";
import { askAssistant } from "@/app/[lang]/assistant-action";
import type { Turn } from "@/lib/assistant";
import { ui, type Lang } from "@/lib/i18n";

type Question = { id: number; question: string; answer: string };
type Props = { lang: Lang; questions: Question[]; live: boolean };

export function Assistant({ lang, questions, live }: Props) {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [asked, setAsked] = useState<number[]>([]);
  const [text, setText] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const launcher = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const s = ui[lang].assistant;
  const left = questions.filter((q) => !asked.includes(q.id));

  useEffect(() => { if (open) panel.current?.focus(); }, [open]);
  // Uzun yanıtta okumaya baştan başlanabilsin diye son soru üste getirilir.
  useEffect(() => {
    const last = log.current?.querySelectorAll<HTMLElement>(".me");
    if (last?.length) log.current!.scrollTop = last[last.length - 1].offsetTop - 12;
  }, [turns, pending]);

  const close = () => { setOpen(false); launcher.current?.focus(); };

  function pick(q: Question) {
    setError("");
    setAsked([...asked, q.id]);
    setTurns([...turns, { role: "user", content: q.question }, { role: "assistant", content: q.answer }]);
    panel.current?.focus();
  }

  async function send() {
    const content = text.trim();
    if (!content || pending) return;
    // Gönder düğmesi kapanınca odak kaybolmasın; Escape çalışmaya devam eder.
    if (!(document.activeElement instanceof HTMLTextAreaElement)) panel.current?.focus();
    const before = turns;
    const next: Turn[] = [...turns, { role: "user", content }];
    setTurns(next); setText(""); setError(""); setPending(true);
    const reply = await askAssistant(lang, next.slice(-11)).catch(() => ({ error: "unavailable" as const }));
    setPending(false);
    if ("text" in reply) setTurns([...next, { role: "assistant", content: reply.text }]);
    else { setTurns(before); setText(content); setError(s[reply.error]); }
  }

  return (
    <div className="helper" onKeyDown={(e) => { if (e.key === "Escape" && open) close(); }}>
      <section id="asistan" className="helper-panel" role="dialog" aria-label={s.title} hidden={!open} tabIndex={-1} ref={panel}>
        <header>
          <img src="/brand/mark.svg" alt="" />
          <h2>{s.title}</h2>
          <button className="helper-close" onClick={close} aria-label={s.close}>
            <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2.500" strokeLinecap="round" /></svg>
          </button>
        </header>
        <div className="helper-log" ref={log}>
          <div role="log" aria-live="polite">
            <p className="bot">{live ? s.hello : s.helloReady}</p>
            {turns.map((turn, i) => <p key={i} className={turn.role === "user" ? "me" : "bot"}>{turn.content}</p>)}
            {pending && <p className="bot">{s.pending}</p>}
          </div>
          {!pending && left.length > 0 && (
            <ul>{left.map((q) => <li key={q.id}><button onClick={() => pick(q)}>{q.question}</button></li>)}</ul>
          )}
        </div>
        {live && (
          <form onSubmit={(e) => { e.preventDefault(); send(); }}>
            <p role="alert" className="error" hidden={!error}>{error}</p>
            <div>
              <textarea aria-label={s.input} placeholder={s.input} rows={2} maxLength={6000} value={text} onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} />
              <button className="button" disabled={pending || !text.trim()}>{s.send}</button>
            </div>
            <small>{s.privacy}</small>
          </form>
        )}
      </section>
      <button className="helper-button" ref={launcher} aria-expanded={open} aria-controls="asistan" aria-label={open ? s.close : s.open} title={open ? s.close : s.open}
        onClick={() => (open ? close() : setOpen(true))}>
        <svg viewBox="0 0 32 32" width="36" height="36" aria-hidden="true">
          <path d="M16 4C8.800 4 3 8.900 3 15c0 3.300 1.700 6.200 4.400 8.200L6.500 29l6-3.400c1.100.2 2.300.4 3.500.4 7.200 0 13-4.900 13-11S23.200 4 16 4z" fill="#fff" />
          <path d="M10 15.200l4.300 4.300L22 11" fill="none" stroke="#12694a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}
