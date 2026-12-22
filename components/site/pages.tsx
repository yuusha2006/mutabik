import { cleanHtml, getArticles, getDemo, getGallery, getPage, getServices, getSettings, getTeam, t, youtubeId } from "@/lib/content";
import type { Row } from "@/lib/db";
import { href, other, ui, type Lang, type PageKey } from "@/lib/i18n";
import { ContactForm } from "./contact-form";
import { Meeting } from "./meeting";
import { Shell } from "./shell";

type P = { lang: Lang };

function Photo({ src, alt }: { src: string; alt: string }) {
  return src ? <img className="photo" src={src} alt={alt} loading="lazy" /> : <img className="photo none" src="/brand/mark.svg" alt="" />;
}

function Prose({ html }: { html: string }) {
  const safe = cleanHtml(html).replaceAll("<table>", '<div class="table-scroll"><table>').replaceAll("</table>", "</table></div>");
  return <div className="prose" dangerouslySetInnerHTML={{ __html: safe }} />;
}

// Panelde YouTube bağlantısı yoksa sitedeki tanıtım videosu oynar.
function Video({ url, title, lang }: { url: string; title: string; lang: Lang }) {
  const id = youtubeId(url);
  return id
    ? <iframe className="video" src={`https://www.youtube-nocookie.com/embed/${id}`} title={title} loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
    : <video className="video" src={`/video/tanitim-${lang}.mp4`} poster={`/video/tanitim-${lang}.webp`} aria-label={title} controls playsInline preload="none" />;
}

function Info({ s, lang }: { s: Row; lang: Lang }) {
  return (
    <dl className="info">
      <div><dt>{ui[lang].address}</dt><dd>{t(s, "address", lang)}</dd></div>
      <div><dt>{ui[lang].phone}</dt><dd><a href={`tel:${s.phone.replace(/[^+\d]/g, "")}`}>{s.phone}</a></dd></div>
      <div><dt>{ui[lang].email}</dt><dd><a href={`mailto:${s.email}`}>{s.email}</a></dd></div>
    </dl>
  );
}

function Facts({ row, lang }: { row: Row; lang: Lang }) {
  const tags = t(row, "tags", lang).split(",").map((x) => x.trim()).filter(Boolean).join(", ");
  return (
    <dl className="facts">
      <div><dt>{ui[lang].category}</dt><dd>{t(row, "category", lang)}</dd></div>
      {tags && <div><dt>{ui[lang].tags}</dt><dd>{tags}</dd></div>}
    </dl>
  );
}

async function Inner({ lang, page: key, children }: P & { page: PageKey; children: React.ReactNode }) {
  const page = await getPage(key);
  const body = t(page, "body", lang);
  return (
    <Shell lang={lang} current={key}>
      <header className="wrap page-head"><h1>{t(page, "title", lang)}</h1><p className="lead">{t(page, "intro", lang)}</p></header>
      {body && key !== "about" && <div className="wrap" style={{ paddingBottom: "3rem" }}><Prose html={body} /></div>}
      {children}
    </Shell>
  );
}

export async function HomePage({ lang }: P) {
  const [home, about, features, gallery, contact, s, services, photos, demo] = await Promise.all([
    getPage("home"), getPage("about"), getPage("features"), getPage("gallery"), getPage("contact"), getSettings(), getServices(), getGallery(), getDemo()]);
  const u = ui[lang];
  const body = t(home, "body", lang);
  const aboutStart = t(about, "body", lang).match(/<p>[\s\S]*?<\/p>/)?.[0] ?? "";
  return (
    <Shell lang={lang} current="home">
      <section className="hero wrap">
        <h1>{t(home, "title", lang)}</h1>
        <div className="hero-grid">
          <div><p className="lead">{t(home, "intro", lang)}</p><a className="button" href={href(lang, "features")}>{u.see}</a></div>
          <Meeting labels={{ conversation: u.conversation, agreed: u.agreed, demoHint: u.demoHint }}
            lines={demo.map((d) => ({ id: d.id, speaker: d.speaker, line: t(d, "line", lang), outcome: t(d, "outcome", lang) }))} />
        </div>
      </section>
      {body && <section className="wrap"><Prose html={body} /></section>}
      <section className="block tint"><div className="wrap">
        <h2>{t(features, "title", lang)}</h2>
        <ul className="rows">
          {services.filter((x) => x.kind === "feature").map((x) => <li key={x.id}><h3>{t(x, "title", lang)}</h3><p>{t(x, "summary", lang)}</p></li>)}
        </ul>
        <a className="more" href={href(lang, "features")}>{u.allFeatures}</a>
      </div></section>
      <section className="block"><div className="wrap split">
        <Photo src={about?.image} alt={t(about, "title", lang)} />
        <div><h2>{u.about}</h2><p className="lead">{t(about, "intro", lang)}</p><Prose html={aboutStart} /><a className="more" href={href(lang, "about")}>{u.aboutMore}</a></div>
      </div></section>
      <section className="block tint"><div className="wrap"><h2>{u.video}</h2><Video url={s.video_url} title={u.video} lang={lang} /></div></section>
      <section className="block"><div className="wrap">
        <h2>{t(gallery, "nav", lang)}</h2>
        <div className="strip">{photos.filter((x) => x.kind === "photo").slice(0, 5).map((x) => <Photo key={x.id} src={x.image} alt={t(x, "title", lang)} />)}</div>
        <a className="more" href={href(lang, "gallery")}>{u.allPhotos}</a>
      </div></section>
      <section className="block contact-band"><div className="wrap split">
        <div><h2>{t(contact, "nav", lang)}</h2><p className="lead">{t(contact, "intro", lang)}</p><p style={{ marginTop: "1.5rem" }}><a className="button" href={href(lang, "contact")}>{u.write}</a></p></div>
        <Info s={s} lang={lang} />
      </div></section>
    </Shell>
  );
}

export async function AboutPage({ lang }: P) {
  const page = await getPage("about");
  return (
    <Inner lang={lang} page="about">
      <div className="wrap about-photo" style={{ paddingBottom: "5rem" }}>
        <Photo src={page?.image} alt={t(page, "title", lang)} />
        <Prose html={t(page, "body", lang)} />
      </div>
    </Inner>
  );
}

export async function FeaturesPage({ lang }: P) {
  const services = await getServices();
  const u = ui[lang];
  return (
    <Inner lang={lang} page="features">
      {([["feature", u.features], ["scenario", u.scenarios]] as const).map(([kind, title]) => (
        <section key={kind} className={kind === "scenario" ? "block tint" : "block"}><div className="wrap">
          <h2>{title}</h2>
          {services.filter((x) => x.kind === kind).map((x) => (
            <article className="service" key={x.id}>
              <Photo src={x.image} alt={t(x, "title", lang)} />
              <div><h3>{t(x, "title", lang)}</h3><Prose html={t(x, "body", lang)} /></div>
            </article>
          ))}
        </div></section>
      ))}
    </Inner>
  );
}

export async function TeamPage({ lang }: P) {
  const team = await getTeam();
  return (
    <Inner lang={lang} page="team">
      <div className="wrap people" style={{ paddingBottom: "5rem" }}>
        {team.map((x) => (
          <article key={x.id}><Photo src={x.image} alt={x.name} /><h2>{x.name}</h2><p className="role">{t(x, "role", lang)}</p><p>{t(x, "bio", lang)}</p></article>
        ))}
      </div>
    </Inner>
  );
}

export async function GalleryPage({ lang }: P) {
  const [items, s] = await Promise.all([getGallery(), getSettings()]);
  const u = ui[lang];
  const caption = (x: Row) => <figcaption><strong>{t(x, "title", lang)}</strong>{t(x, "description", lang)}</figcaption>;
  const photos = items.filter((x) => x.kind === "photo");
  const videos = items.filter((x) => x.kind === "video");
  return (
    <Inner lang={lang} page="gallery">
      <div className="wrap gallery" style={{ paddingBottom: "5rem" }}>
        {photos.map((x) => <figure key={x.id}><Photo src={x.image} alt={t(x, "title", lang)} />{caption(x)}</figure>)}
        {videos.map((x) => <figure key={x.id} className="film"><Video url={x.video} title={t(x, "title", lang)} lang={lang} />{caption(x)}</figure>)}
        {videos.length === 0 && (
          <figure className="film"><Video url={s.video_url} title={u.video} lang={lang} /><figcaption><strong>{u.video}</strong>{t(s, "slogan", lang)}</figcaption></figure>
        )}
      </div>
    </Inner>
  );
}

export async function ArticlesPage({ lang }: P) {
  const rows = await getArticles();
  return (
    <Inner lang={lang} page="articles">
      <div className="wrap posts" style={{ paddingBottom: "5rem" }}>
        {rows.length === 0 && <p>{ui[lang].empty}</p>}
        {rows.map((x) => (
          <article className="post" key={x.id}>
            <Photo src={x.image} alt={t(x, "title", lang)} />
            <div><h2><a href={href(lang, "articles", t(x, "slug", lang))}>{t(x, "title", lang)}</a></h2><p>{t(x, "excerpt", lang)}</p><Facts row={x} lang={lang} /></div>
          </article>
        ))}
      </div>
    </Inner>
  );
}

export async function ArticlePage({ lang, row }: P & { row: Row }) {
  const to = other(lang);
  return (
    <Shell lang={lang} current="articles" alt={href(to, "articles", t(row, "slug", to))}>
      <article className="wrap" style={{ paddingBlock: "3.5rem 5rem" }}>
        <header className="article">
          <h1>{t(row, "title", lang)}</h1>
          <Facts row={row} lang={lang} />
          <Photo src={row.image} alt={t(row, "title", lang)} />
        </header>
        <div style={{ marginTop: "2.5rem" }}><Prose html={t(row, "body", lang)} /></div>
        <a className="more" href={href(lang, "articles")}>{ui[lang].allArticles}</a>
      </article>
    </Shell>
  );
}

export async function ContactPage({ lang }: P) {
  const s = await getSettings();
  return (
    <Inner lang={lang} page="contact">
      <div className="wrap contact" style={{ paddingBottom: "5rem" }}><ContactForm lang={lang} /><Info s={s} lang={lang} /></div>
      <iframe className="map" title={ui[lang].map} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
        src={`https://www.google.com/maps?q=${encodeURIComponent(s.map_query)}&hl=${lang}&z=14&output=embed`} />
    </Inner>
  );
}
