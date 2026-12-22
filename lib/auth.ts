import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { query } from "./db";

const COOKIE = "mutabik_oturum";
const MAX_AGE = 60 * 60 * 8;

function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 32) throw new Error("AUTH_SECRET en az 32 karakter olmalı. `npm run setup` çalıştırın.");
  return value;
}

// Parola özeti imzaya girer: parola değişince eski oturumlar geçersiz olur.
const sign = (payload: string, passwordHash: string) =>
  createHmac("sha256", secret()).update(`${payload}.${passwordHash}`).digest("base64url");

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function startSession(user: { id: number; password_hash: string }) {
  const payload = `${user.id}.${Date.now() + MAX_AGE * 1000}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload, user.password_hash)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function currentUser() {
  const [id, expires, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!signature || !/^\d+$/.test(id) || !(Number(expires) > Date.now())) return null;
  const [user] = await query("select id, username, password_hash from users where id = $1", [Number(id)]);
  if (!user || !safeEqual(signature, sign(`${id}.${expires}`, user.password_hash))) return null;
  return user as { id: number; username: string; password_hash: string };
}

export async function requireUser() {
  const user = await currentUser();
  if (!user) redirect("/yonetim/giris");
  return user;
}

export async function clientHash() {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "yerel";
  return createHash("sha256").update(ip + secret()).digest("hex");
}
