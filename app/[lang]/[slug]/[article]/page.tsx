import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticlePage } from "@/components/site/pages";
import { getArticle, t } from "@/lib/content";
import { isLang, slugs } from "@/lib/i18n";

type Props = { params: Promise<{ lang: string; slug: string; article: string }> };

async function resolve(params: Props["params"]) {
  const { lang, slug, article } = await params;
  if (!isLang(lang) || slug !== slugs.articles[lang]) notFound();
  const row = await getArticle(lang, article);
  if (!row) notFound();
  return { lang, row };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, row } = await resolve(params);
  return { title: t(row, "title", lang), description: t(row, "excerpt", lang) };
}

export default async function Page({ params }: Props) {
  const { lang, row } = await resolve(params);
  return <ArticlePage lang={lang} row={row} />;
}
