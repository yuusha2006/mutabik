"use client";
import Link from "next/link";
import { useState } from "react";
import { ui, type Lang, type PageKey } from "@/lib/i18n";

type Props = { lang: Lang; name: string; links: { key: PageKey; label: string; url: string }[]; current: PageKey; alt: string };

export function Header({ lang, name, links, current, alt }: Props) {
  const [open, setOpen] = useState(false);
  const own = links.find((l) => l.key === current)?.url ?? `/${lang}`;
  return (
    <header className="head" onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}>
      <div className="wrap">
        <Link className="logo" href={`/${lang}`}><img src="/brand/mark.svg" alt="" />{name}</Link>
        <nav id="menu" className={open ? "nav open" : "nav"} aria-label={ui[lang].menu}>
          {links.map((l) => (
            <Link key={l.key} href={l.url} aria-current={l.key === current ? "page" : undefined} onClick={() => setOpen(false)}>{l.label}</Link>
          ))}
        </nav>
        <div className="lang" role="group" aria-label={ui[lang].language}>
          {/* Dil değişince html etiketinin dili de yenilensin diye tam sayfa yüklenir. */}
          <a href={lang === "tr" ? own : alt} hrefLang="tr" lang="tr" aria-label="Türkçe" aria-current={lang === "tr" || undefined}>TR</a>
          <a href={lang === "en" ? own : alt} hrefLang="en" lang="en" aria-label="English" aria-current={lang === "en" || undefined}>EN</a>
        </div>
        <button className="menu-button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          {open ? ui[lang].close : ui[lang].menu}
        </button>
      </div>
    </header>
  );
}
