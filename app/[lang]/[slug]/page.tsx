import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AboutPage, ArticlesPage, ContactPage, FeaturesPage, GalleryPage, TeamPage } from "@/components/site/pages";
import { pageMetadata } from "@/components/site/shell";
import { isLang, keyFromSlug } from "@/lib/i18n";

type Props = { params: Promise<{ lang: string; slug: string }> };
const views = { about: AboutPage, features: FeaturesPage, team: TeamPage, gallery: GalleryPage, articles: ArticlesPage, contact: ContactPage };

async function resolve(params: Props["params"]) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const key = keyFromSlug(lang, slug);
  if (!key || key === "home") notFound();
  return { lang, key };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, key } = await resolve(params);
  return pageMetadata(lang, key);
}

export default async function Page({ params }: Props) {
  const { lang, key } = await resolve(params);
  const View = views[key];
  return <View lang={lang} />;
}
