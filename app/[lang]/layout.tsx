import type { Metadata } from "next";
import { Familjen_Grotesk, Instrument_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { Assistant } from "@/components/site/assistant";
import { assistantOpen } from "@/lib/assistant";
import { getQuestions, getSettings, t } from "@/lib/content";
import { isLang } from "@/lib/i18n";
import "../tokens.css";
import "./site.css";
import "./motion.css";

const display = Familjen_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--display" });
const text = Instrument_Sans({ subsets: ["latin", "latin-ext"], variable: "--text" });

export const dynamic = "force-dynamic";
// Asistanın yanıtı yarım dakikayı geçebilir; sunucu işlevi erken kapanmasın.
export const maxDuration = 60;
type Props = { children: React.ReactNode; params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Omit<Props, "children">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const s = await getSettings();
  return { title: { default: s.name, template: `%s | ${s.name}` }, description: t(s, "slogan", lang), icons: { icon: "/brand/favicon.svg", apple: "/brand/apple-icon.png" } };
}

export default async function Layout({ children, params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const questions = (await getQuestions()).map((q) => ({ id: q.id, question: t(q, "question", lang), answer: t(q, "answer", lang) }));
  return (
    <html lang={lang} className={`${display.variable} ${text.variable}`}>
      <body>
        {children}
        <Assistant lang={lang} questions={questions.filter((q) => q.question && q.answer)} live={await assistantOpen()} />
      </body>
    </html>
  );
}
