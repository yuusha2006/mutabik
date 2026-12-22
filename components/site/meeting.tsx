"use client";
import { useState } from "react";

type Line = { id: number; speaker: string; line: string; outcome: string };
type Props = { lines: Line[]; labels: { conversation: string; agreed: string; demoHint: string } };

export function Meeting({ lines, labels }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const first = lines[0]?.speaker;
  const outcomes = lines.filter((l) => l.outcome);
  return (
    <div className="meeting">
      <section className={active === null ? "talk" : "talk focus"}>
        <h2>{labels.conversation}</h2>
        <ol>
          {lines.map((l, i) => (
            <li key={l.id} className={`${l.speaker === first ? "a" : "b"}${active === l.id ? " on" : ""}`} style={{ "--i": i } as React.CSSProperties}>
              <strong>{l.speaker}</strong>{l.line}
            </li>
          ))}
        </ol>
      </section>
      <section className="agreed">
        <h2>{labels.agreed}</h2>
        <ul>
          {outcomes.map((l, i) => (
            <li key={l.id} style={{ "--i": lines.length + i } as React.CSSProperties}>
              <button aria-pressed={active === l.id} onClick={() => setActive(active === l.id ? null : l.id)}>
                <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M3 10.500l4.500 5L17 5" fill="none" stroke="#FFC93C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span>{l.outcome}</span>
              </button>
            </li>
          ))}
        </ul>
        <p>{labels.demoHint}</p>
      </section>
    </div>
  );
}
