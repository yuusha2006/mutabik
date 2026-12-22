"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { clientHash, endSession, requireUser, startSession } from "@/lib/auth";
import { collections, settingFields, slugify } from "@/lib/collections";
import { cleanHtml, youtubeId } from "@/lib/content";
import { query } from "@/lib/db";
import { checkPassword, hashPassword } from "@/lib/password";

export type State = { error?: string; ok?: string };

const DUMMY = hashPassword("bulunmayan-kullanici");

export async function login(_: State, form: FormData): Promise<State> {
  const ip = await clientHash();
  const [{ count }] = await query(
    "select count(*)::int as count from login_attempts where ip_hash = $1 and created_at > now() - interval '15 minutes'", [ip]);
  if (count >= 8) return { error: "Çok fazla hatalı deneme yapıldı. 15 dakika sonra yeniden deneyin." };

  const [user] = await query("select * from users where username = $1", [String(form.get("username") ?? "").trim()]);
  const valid = checkPassword(String(form.get("password") ?? ""), user?.password_hash ?? DUMMY);
  if (!user || !valid) {
    await query("insert into login_attempts (ip_hash) values ($1)", [ip]);
    return { error: "Kullanıcı adı veya parola hatalı." };
  }
  await query("delete from login_attempts where ip_hash = $1", [ip]);
  await startSession(user as { id: number; password_hash: string });
  redirect("/yonetim");
}

export async function logout() {
  await endSession();
  redirect("/yonetim/giris");
}

function collection(section: string) {
  if (!Object.hasOwn(collections, section)) throw new Error("Bilinmeyen bölüm");
  return collections[section];
}

export async function saveItem(section: string, id: number | null, _: State, form: FormData): Promise<State> {
  await requireUser();
  const c = collection(section);
  if (id === null && !c.canCreate) return { error: "Bu bölüme yeni kayıt eklenemez." };

  const values: Record<string, unknown> = {};
  for (const field of c.fields) {
    for (const lang of field.localized ? ["tr", "en"] : [""]) {
      const column = lang ? `${field.name}_${lang}` : field.name;
      const raw = String(form.get(column) ?? "").trim();
      const label = lang ? `${field.label} (${lang === "tr" ? "Türkçe" : "İngilizce"})` : field.label;
      if (field.required && !raw) return { error: `${label} alanını doldurun.` };
      if (field.type === "html") values[column] = cleanHtml(raw);
      else if (field.type === "number") values[column] = Number.parseInt(raw, 10) || 0;
      else if (field.type === "boolean") values[column] = raw === "on";
      else if (field.type === "select") {
        if (!field.options!.some(([v]) => v === raw)) return { error: `${label} için geçerli bir seçenek belirleyin.` };
        values[column] = raw;
      } else if (field.type === "video") {
        if (raw && !youtubeId(raw)) return { error: "Geçerli bir YouTube bağlantısı girin." };
        values[column] = raw;
      } else if (field.type === "image") {
        if (raw && !/^(\/uploads\/|\/images\/|https:\/\/)/.test(raw)) return { error: "Görsel adresi geçersiz." };
        values[column] = raw;
      } else values[column] = raw;
    }
  }

  if (section === "makaleler") {
    for (const lang of ["tr", "en"]) {
      const slug = slugify(String(values[`slug_${lang}`] || values[`title_${lang}`]));
      if (!slug) return { error: "Adres en az bir harf veya rakam içermeli." };
      const taken = await query(`select 1 from articles where slug_${lang} = $1 and id <> $2`, [slug, id ?? 0]);
      if (taken.length) return { error: `"${slug}" adresini başka bir makale kullanıyor.` };
      values[`slug_${lang}`] = slug;
    }
  }

  const columns = Object.keys(values);
  const marks = columns.map((_, i) => `$${i + 1}`);
  if (id === null) {
    const [row] = await query(
      `insert into ${c.table} (${columns.join(", ")}) values (${marks.join(", ")}) returning id`, Object.values(values));
    revalidatePath("/", "layout");
    redirect(`/yonetim/${section}/${row.id}?eklendi=1`);
  }
  const updated = await query(
    `update ${c.table} set ${columns.map((k, i) => `${k} = ${marks[i]}`).join(", ")} where id = $${columns.length + 1} returning id`,
    [...Object.values(values), id]);
  if (!updated.length) return { error: "Bu kayıt silinmiş." };
  revalidatePath("/", "layout");
  return { ok: "Kaydedildi. Değişiklik sitede yayında." };
}

export async function deleteItem(section: string, id: number) {
  await requireUser();
  const c = collection(section);
  if (!c.canCreate) throw new Error("Bu bölümden kayıt silinemez");
  await query(`delete from ${c.table} where id = $1`, [id]);
  revalidatePath("/", "layout");
  redirect(`/yonetim/${section}`);
}

export async function saveSettings(_: State, form: FormData): Promise<State> {
  await requireUser();
  const video = String(form.get("video_url") ?? "").trim();
  if (video && !youtubeId(video)) return { error: "Tanıtım videosu için geçerli bir YouTube bağlantısı girin." };
  for (const { key } of settingFields) {
    await query("insert into settings (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value",
      [key, String(form.get(key) ?? "").trim()]);
  }
  revalidatePath("/", "layout");
  return { ok: "Kaydedildi. Değişiklik sitede yayında." };
}

export async function changePassword(_: State, form: FormData): Promise<State> {
  const user = await requireUser();
  const next = String(form.get("next") ?? "");
  if (!checkPassword(String(form.get("current") ?? ""), user.password_hash)) return { error: "Mevcut parola hatalı." };
  if (next.length < 10) return { error: "Yeni parola en az 10 karakter olmalı." };
  const password_hash = hashPassword(next);
  await query("update users set password_hash = $1 where id = $2", [password_hash, user.id]);
  await startSession({ id: user.id, password_hash });
  return { ok: "Parola değiştirildi. Diğer cihazlardaki oturumlar kapatıldı." };
}

export async function markMessage(id: number, read: boolean) {
  await requireUser();
  await query("update messages set is_read = $1 where id = $2", [read, id]);
  revalidatePath("/yonetim", "layout");
}

export async function deleteMessage(id: number) {
  await requireUser();
  await query("delete from messages where id = $1", [id]);
  revalidatePath("/yonetim", "layout");
}
