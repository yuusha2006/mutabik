"use client";
import { useState } from "react";

type Line = { id: number; speaker: string; line: string; outcome: string };
type Props = { lines: Line[]; labels: { conversation: string; agreed: string; demoHint: string } };

// İki konuşmacının sözleri iki alana düşer; kararlar alanların kesişiminde durur.
export function Meeting({ lines, labels }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const speakers = [...new Set(lines.map((l) => l.speaker))];
  const sides = [0, 1].map((side) => speakers.filter((_, i) => i % 2 === side));
  const side = (names: string[], cls: string) => (
    <section className={`side ${cls}`}>
      {names.map((name) => (
        <div key={name}>
          <h3>{name}</h3>
          <ul>{lines.filter((l) => l.speaker === name).map((l) => <li key={l.id} className={active === l.id ? "on" : undefined} style={{ "--i": lines.indexOf(l) } as React.CSSProperties}>{l.line}</li>)}</ul>
        </div>
      ))}
    </section>
  );
  return (
    <section className={active === null ? "meet" : "meet focus"} style={{ "--n": lines.length } as React.CSSProperties} aria-label={labels.conversation}>
      <div className="field a" aria-hidden="true"><i /></div>
      <div className="field b" aria-hidden="true" />
      {side(sides[0], "a")}
      {side(sides[1], "b")}
      <section className="agreed">
        <h2>{labels.agreed}</h2>
        <ul>
          {lines.filter((l) => l.outcome).map((l, i) => (
            <li key={l.id} style={{ "--i": i } as React.CSSProperties}>
              <button aria-pressed={active === l.id} onClick={() => setActive(active === l.id ? null : l.id)}>
                <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path pathLength={1} d="M3 10.500l4.500 5L17 5" fill="none" stroke="#FFC93C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span>{l.outcome}</span>
              </button>
            </li>
          ))}
        </ul>
        <p>{labels.demoHint}</p>
      </section>
    </section>
  );
}
