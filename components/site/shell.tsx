import type { Metadata } from "next";
import { getPage, getPages, getSettings, t } from "@/lib/content";
import { href, other, ui, type Lang, type PageKey } from "@/lib/i18n";
import { Header } from "./header";

export async function pageMetadata(lang: Lang, key: PageKey): Promise<Metadata> {
  const page = await getPage(key);
  const title = t(page, "title", lang);
  return {
    title: key === "home" ? { absolute: `${(await getSettings()).name}: ${ui[lang].kind}` } : title,
    description: t(page, "intro", lang),
    alternates: { languages: { tr: href("tr", key), en: href("en", key) } },
  };
}

export async function Shell({ lang, current, alt, children }: { lang: Lang; current: PageKey; alt?: string; children: React.ReactNode }) {
  const [pages, s] = await Promise.all([getPages(), getSettings()]);
  const links = pages.map((p) => ({ key: p.key as PageKey, label: t(p, "nav", lang), url: href(lang, p.key) }));
  return (
    <div className="site">
      <a className="skip" href="#icerik">{ui[lang].skip}</a>
      <Header lang={lang} name={s.name} links={links} current={current} alt={alt ?? href(other(lang), current)} />
      <main id="icerik">{children}</main>
      <footer className="foot">
        <div className="wrap">
          <div><strong>{t(s, "slogan", lang)}</strong><p>{s.name}: {ui[lang].kind}</p></div>
          <ul>{links.map((l) => <li key={l.key}><a href={l.url}>{l.label}</a></li>)}</ul>
          <p>{s.phone}<br /><a href={`mailto:${s.email}`}>{s.email}</a></p>
          <p className="wordmark" aria-hidden="true">{s.name}</p>
          <small>{ui[lang].project}</small>
        </div>
      </footer>
    </div>
  );
}
