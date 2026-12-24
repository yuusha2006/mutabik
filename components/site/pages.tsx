import { cleanHtml, getArticles, getDemo, getGallery, getPage, getServices, getSettings, getTeam, t, youtubeId } from "@/lib/content";
import type { Row } from "@/lib/db";
import { href, other, ui, type Lang, type PageKey } from "@/lib/i18n";
import { ContactForm } from "./contact-form";
import { Lightbox } from "./lightbox";
import { Meeting } from "./meeting";
import { Shell } from "./shell";
import { Words } from "./words";

type P = { lang: Lang };

function Photo({ src, alt }: { src: string; alt: string }) {
  return src ? <img className="photo" src={src} alt={alt} loading="lazy" /> : <img className="photo none" src="/brand/mark.svg" alt="" />;
}

// Sayfa başlığında alanla dairenin kesiştiği yer: logodaki yeşil alan ve onay işareti.
function Overlap() {
  return (
    <div className="overlap" aria-hidden="true">
      <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="#12694A" /><path pathLength={1} d="M32 45l11 12 21-26" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  );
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
    : <video className="video" src={`/video/tanitim-${lang}.mp4`} poster={`/video/kapak-${lang}.webp`} aria-label={title} controls playsInline preload="none" />;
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
      <header className={["features", "gallery", "contact"].includes(key) ? "page-head cool" : "page-head"}><Overlap /><div className="wrap"><h1><Words text={t(page, "title", lang)} /></h1><p className="lead">{t(page, "intro", lang)}</p></div></header>
      {body && key !== "about" && <div className="wrap page-body"><Prose html={body} /></div>}
      {children}
    </Shell>
  );
}

export async function HomePage({ lang }: P) {
  const [home, about, features, gallery, contact, s, services, photos, demo] = await Promise.all([
    getPage("home"), getPage("about"), getPage("features"), getPage("gallery"), getPage("contact"), getSettings(), getServices(), getGallery(), getDemo()]);
  const u = ui[lang];
  const body = t(home, "body", lang);
  const shots = photos.filter((x) => x.kind === "photo").slice(0, 8);
  const outcomes = demo.map((d) => t(d, "outcome", lang)).filter(Boolean);
  const band = Array.from({ length: Math.ceil(12 / Math.max(outcomes.length, 1)) }, () => outcomes).flat();
  const aboutStart = t(about, "body", lang).match(/<p>[\s\S]*?<\/p>/)?.[0] ?? "";
  return (
    <Shell lang={lang} current="home">
      <section className="hero"><div className="wrap">
        <h1><Words text={t(home, "title", lang)} /></h1>
        <div className="hero-side"><p className="lead">{t(home, "intro", lang)}</p><a className="button" href={href(lang, "features")}>{u.see}</a></div>
        <Meeting labels={{ conversation: u.conversation, agreed: u.agreed, demoHint: u.demoHint }}
          lines={demo.map((d) => ({ id: d.id, speaker: d.speaker, line: t(d, "line", lang), outcome: t(d, "outcome", lang) }))} />
      </div></section>
      {outcomes.length > 0 && <div className="ribbons" aria-hidden="true">{[0, 1].map((row) => <div key={row}><p>{band.map((x, i) => <span key={i}>{x}</span>)}</p></div>)}</div>}
      {body && <section className="wrap"><Prose html={body} /></section>}
      <section className="block"><div className="wrap">
        <h2><Words text={t(features, "title", lang)} /></h2>
        <ul className="deck">
          {services.filter((x) => x.kind === "feature").map((x, i) => (
            <li key={x.id} style={{ "--k": i } as React.CSSProperties}>
              <div><h3><a href={`${href(lang, "features")}#o${x.id}`}>{t(x, "title", lang)}</a></h3><p>{t(x, "summary", lang)}</p></div>
              <Photo src={x.image} alt="" />
            </li>
          ))}
        </ul>
        <a className="more" href={href(lang, "features")}>{u.allFeatures}</a>
      </div></section>
      <section className="block green"><div className="wrap about-band">
        <h2><Words text={u.about} /></h2>
        <p className="statement fill"><Words text={t(about, "intro", lang)} /></p>
        <Photo src={about?.image} alt={t(about, "title", lang)} />
        <div><Prose html={aboutStart} /><a className="more" href={href(lang, "about")}>{u.aboutMore}</a></div>
      </div></section>
      <section className="block"><div className="wrap"><h2><Words text={u.video} /></h2><div className="screen"><Video url={s.video_url} title={u.video} lang={lang} /></div></div></section>
      <section className="block blue">
        <div className="wrap"><h2><Words text={t(gallery, "nav", lang)} /></h2></div>
        {[shots.filter((_, i) => i % 2 === 0), shots.filter((_, i) => i % 2 === 1)].map((row, k) => (
          <div className="drift" key={k}><div>{row.map((x) => <Photo key={x.id} src={x.image} alt={t(x, "title", lang)} />)}</div></div>
        ))}
        <div className="wrap"><a className="more" href={href(lang, "gallery")}>{u.allPhotos}</a></div>
      </section>
      <section className="block burst"><div className="wrap contact-band">
        <div><h2><Words text={t(contact, "nav", lang)} /></h2><p className="statement">{t(contact, "intro", lang)}</p><a className="button" href={href(lang, "contact")}>{u.write}</a></div>
        <Info s={s} lang={lang} />
      </div></section>
    </Shell>
  );
}

export async function AboutPage({ lang }: P) {
  const page = await getPage("about");
  return (
    <Inner lang={lang} page="about">
      <div className="wrap page-body about-body">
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
        <section key={kind} className={kind === "scenario" ? "block yellow scenarios" : "block services"}><div className="wrap">
          <h2>{title}</h2>
          <div className="service-list">{services.filter((x) => x.kind === kind).map((x) => (
            <article className="service" key={x.id} id={`o${x.id}`}>
              <Photo src={x.image} alt={t(x, "title", lang)} />
              <div><h3>{t(x, "title", lang)}</h3><Prose html={t(x, "body", lang)} /></div>
            </article>
          ))}</div>
        </div></section>
      ))}
    </Inner>
  );
}

export async function TeamPage({ lang }: P) {
  const team = await getTeam();
  return (
    <Inner lang={lang} page="team">
      <div className="wrap page-body people">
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
      <div className="wrap page-body gallery">
        <Lightbox labels={{ open: u.enlarge, close: u.close, previous: u.previous, next: u.next }}
          items={photos.map((x) => ({ id: x.id, image: x.image, title: t(x, "title", lang), description: t(x, "description", lang) }))} />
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
      <div className="wrap page-body posts">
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
      <article>
        <header className="page-head article-head"><Overlap /><div className="wrap"><h1><Words text={t(row, "title", lang)} /></h1><Facts row={row} lang={lang} /></div></header>
        <div className="wrap article-body">
          <Photo src={row.image} alt={t(row, "title", lang)} />
          <Prose html={t(row, "body", lang)} />
          <a className="more" href={href(lang, "articles")}>{ui[lang].allArticles}</a>
        </div>
      </article>
    </Shell>
  );
}

export async function ContactPage({ lang }: P) {
  const s = await getSettings();
  return (
    <Inner lang={lang} page="contact">
      <div className="wrap page-body contact"><ContactForm lang={lang} /><Info s={s} lang={lang} /></div>
      <iframe className="map" title={ui[lang].map} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
        src={`https://www.google.com/maps?q=${encodeURIComponent(s.map_query)}&hl=${lang}&z=14&output=embed`} />
    </Inner>
  );
}
