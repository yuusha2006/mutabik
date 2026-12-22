import { randomUUID } from "node:crypto";
import { currentUser } from "@/lib/auth";

const MAX = 4 * 1024 * 1024;

// Dosya türü uzantıdan değil, içeriğin ilk baytlarından belirlenir.
function detect(b: Buffer) {
  if (b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return ["jpg", "image/jpeg"];
  if (b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return ["png", "image/png"];
  if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return ["webp", "image/webp"];
  return null;
}

export async function POST(request: Request) {
  if (!(await currentUser())) return Response.json({ error: "Oturumunuz kapanmış. Yeniden giriş yapın." }, { status: 401 });
  const file = (await request.formData()).get("file");
  if (!(file instanceof File)) return Response.json({ error: "Dosya seçilmedi." }, { status: 400 });
  if (file.size > MAX) return Response.json({ error: "Görsel 4 MB'tan küçük olmalı." }, { status: 413 });
  const bytes = Buffer.from(await file.arrayBuffer());
  const type = detect(bytes);
  if (!type) return Response.json({ error: "JPG, PNG veya WebP yükleyin." }, { status: 415 });
  const name = `${randomUUID()}.${type[0]}`;

  // Vercel, bağlı depo için BLOB_STORE_ID verir; eski yöntem BLOB_READ_WRITE_TOKEN kullanır.
  if (process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import("@vercel/blob");
    const blob = await put(`mutabik/${name}`, bytes, { access: "public", contentType: type[1] });
    return Response.json({ url: blob.url });
  }
  if (process.env.VERCEL) return Response.json({ error: "Görsel deposu bağlı değil. Vercel'de projeye bir Blob deposu bağlayın." }, { status: 500 });
  const { mkdir, writeFile } = await import("node:fs/promises");
  await mkdir("public/uploads", { recursive: true });
  await writeFile(`public/uploads/${name}`, bytes);
  return Response.json({ url: `/uploads/${name}` });
}
