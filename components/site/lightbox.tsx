"use client";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";

type Item = { id: number; image: string; title: string; description: string };
type Props = { items: Item[]; labels: { open: string; close: string; previous: string; next: string } };

// Fotoğrafa basınca kare büyüyerek açılır; ok tuşları gezdirir, Escape kapatır.
export function Lightbox({ items, labels }: Props) {
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const thumbs = useRef<(HTMLImageElement | null)[]>([]);
  const current = items[index];

  function morph(before: () => void, change: () => void, after: () => void) {
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return change();
    before();
    document.startViewTransition(change).finished.finally(after);
  }
  const mark = (i: number, name: string) => { const el = thumbs.current[i]; if (el) el.style.viewTransitionName = name; };

  function open(i: number) {
    morph(() => mark(i, "foto"), () => {
      mark(i, "");
      flushSync(() => setIndex(i));
      dialog.current?.showModal();
    }, () => {});
  }
  function close() {
    const i = index;
    let animated = false;
    morph(() => { animated = true; }, () => { dialog.current?.close(); if (animated) mark(i, "foto"); }, () => mark(i, ""));
  }
  const step = (by: number) => setIndex((index + by + items.length) % items.length);

  return (
    <>
      {items.map((x, i) => (
        <figure key={x.id}>
          <button className="frame" onClick={() => open(i)} aria-label={`${labels.open}: ${x.title}`}>
            <img ref={(el) => { thumbs.current[i] = el; }} className={x.image ? "photo" : "photo none"} src={x.image || "/brand/mark.svg"} alt={x.title} loading="lazy" />
          </button>
          <figcaption><strong>{x.title}</strong>{x.description}</figcaption>
        </figure>
      ))}
      {current && (
        <dialog ref={dialog} className="lightbox" aria-label={current.title}
          onCancel={(e) => { e.preventDefault(); close(); }}
          onClick={(e) => { if (e.target === e.currentTarget) close(); }}
          onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}>
          <img src={current.image || "/brand/mark.svg"} alt={current.title} />
          <p aria-live="polite"><strong>{current.title}</strong> {current.description}</p>
          <div>
            <button className="button" onClick={() => step(-1)}>{labels.previous}</button>
            <button className="button" onClick={() => step(1)}>{labels.next}</button>
            <button className="button" onClick={close}>{labels.close}</button>
          </div>
        </dialog>
      )}
    </>
  );
}
