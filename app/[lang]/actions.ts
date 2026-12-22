"use server";
import { clientHash } from "@/lib/auth";
import { query } from "@/lib/db";

export type ContactState = { status: "idle" | "sent" | "invalid" | "tooMany" };

export async function sendMessage(_: ContactState, form: FormData): Promise<ContactState> {
  const read = (key: string) => String(form.get(key) ?? "").trim();
  const [name, email, message] = [read("name"), read("email"), read("message")];
  // Gizli alanı yalnızca botlar doldurur.
  if (read("website")) return { status: "sent" };
  if (!name || name.length > 120 || email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 10 || message.length > 5000)
    return { status: "invalid" };
  const ip = await clientHash();
  const [{ count }] = await query(
    "select count(*)::int as count from messages where ip_hash = $1 and created_at > now() - interval '1 hour'", [ip]);
  if (count >= 5) return { status: "tooMany" };
  await query("insert into messages (name, email, message, ip_hash) values ($1, $2, $3, $4)", [name, email, message, ip]);
  return { status: "sent" };
}
