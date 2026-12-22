import "server-only";
import { cache } from "react";
import sanitizeHtml from "sanitize-html";
import { query, type Row } from "./db";
import type { Lang, PageKey } from "./i18n";

export const t = (row: Row | undefined, field: string, lang: Lang): string => row?.[`${field}_${lang}`] ?? "";

export const getSettings = cache(async () =>
  Object.fromEntries((await query("select key, value from settings")).map((r) => [r.key, r.value])) as Record<string, string>);

export const getPages = cache(async () => query("select * from pages order by sort, id"));
export const getPage = async (key: PageKey) => (await getPages()).find((p) => p.key === key);
export const getServices = () => query("select * from services order by sort, id");
export const getTeam = () => query("select * from team order by sort, id");
export const getGallery = () => query("select * from gallery order by sort, id");
export const getDemo = () => query("select * from demo order by sort, id");
export const getQuestions = () => query("select * from questions order by sort, id");
export const getArticles = () => query("select * from articles where published order by created_at desc, id desc");
export const getArticle = cache(async (lang: Lang, slug: string) =>
  (await query(`select * from articles where published and slug_${lang} = $1`, [slug]))[0]);

export const cleanHtml = (html: string) =>
  sanitizeHtml(html, {
    allowedTags: ["p", "h2", "h3", "strong", "em", "s", "a", "ul", "ol", "li", "blockquote", "br", "hr",
      "table", "thead", "tbody", "tr", "th", "td"],
    allowedAttributes: { a: ["href"], th: ["colspan", "rowspan"], td: ["colspan", "rowspan"], ol: ["start"] },
    allowedSchemes: ["http", "https", "mailto", "tel"],
  });

export function youtubeId(url: string) {
  return url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{11})/)?.[1] ?? null;
}
