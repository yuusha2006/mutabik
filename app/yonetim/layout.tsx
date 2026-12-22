import type { Metadata } from "next";
import { Familjen_Grotesk, Instrument_Sans } from "next/font/google";
import "../tokens.css";
import "./admin.css";

const display = Familjen_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--display" });
const text = Instrument_Sans({ subsets: ["latin", "latin-ext"], variable: "--text" });

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Mutabık yönetim paneli",
  robots: { index: false, follow: false },
  icons: { icon: "/brand/favicon.svg", apple: "/brand/apple-icon.png" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="tr" className={`${display.variable} ${text.variable}`}><body>{children}</body></html>;
}
