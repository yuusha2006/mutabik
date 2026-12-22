"use server";
import { assistantOpen, chat, type Turn } from "@/lib/assistant";
import { clientHash } from "@/lib/auth";
import { query } from "@/lib/db";
import { isLang } from "@/lib/i18n";

export type Reply = { text: string } | { error: "tooMany" | "unavailable" };

// Ücretsiz kota tek bir ziyaretçide bitmesin diye hem kişi başı hem de site geneli sınır var.
const PER_PERSON_HOURLY = 20;
const SITE_DAILY = 150;

// Tarayıcıdan gelen veri olduğu gibi kabul edilmez.
function readTurns(input: unknown): Turn[] | null {
  if (!Array.isArray(input) || input.length === 0 || input.length > 11) return null;
  const turns: Turn[] = [];
  for (const [i, turn] of input.entries()) {
    const role = i % 2 === 0 ? "user" : "assistant";
    if (turn?.role !== role || typeof turn.content !== "string" || !turn.content.trim() || turn.content.length > 6000) return null;
    turns.push({ role, content: turn.content });
  }
  return turns.at(-1)!.role === "user" ? turns : null;
}

export async function askAssistant(lang: string, input: Turn[]): Promise<Reply> {
  const turns = readTurns(input);
  if (!isLang(lang) || !turns || !(await assistantOpen())) return { error: "unavailable" };

  const ip = await clientHash();
  await query("delete from assistant_uses where created_at < now() - interval '1 day'");
  await query("insert into assistant_uses (ip_hash) values ($1)", [ip]);
  const [{ mine, all }] = await query(
    `select count(*) filter (where ip_hash = $1 and created_at > now() - interval '1 hour')::int as mine, count(*)::int as all
     from assistant_uses`, [ip]);
  if (mine > PER_PERSON_HOURLY || all > SITE_DAILY) return { error: "tooMany" };

  try {
    return { text: await chat(turns, lang) };
  } catch (error) {
    // Konuşma metni günlüğe yazılmaz.
    const { name = "", status } = error as { name?: string; status?: number };
    console.error("Asistan yanıt veremedi:", name, status ?? "");
    // 429: Google'ın ücretsiz kotası doldu.
    return { error: status === 429 ? "tooMany" : "unavailable" };
  }
}
