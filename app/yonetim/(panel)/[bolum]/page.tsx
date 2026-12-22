import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { collections } from "@/lib/collections";
import { query } from "@/lib/db";

export default async function Page({ params }: { params: Promise<{ bolum: string }> }) {
  await requireUser();
  const { bolum } = await params;
  if (!Object.hasOwn(collections, bolum)) notFound();
  const c = collections[bolum];
  const rows = await query(`select * from ${c.table} order by ${c.order}`);
  const localized = c.fields.filter((f) => f.localized && f.required);
  const hasImage = c.fields.some((f) => f.type === "image");
  return (
    <>
      <header className="top">
        <div><h1>{c.label}</h1><p className="lead">{c.description}</p></div>
        {c.canCreate && <a className="button" href={`/yonetim/${bolum}/yeni`}>{c.single} ekle</a>}
      </header>
      {rows.length === 0 ? <p className="empty">Burada henüz kayıt yok.</p> : (
        <div className="scroll">
          <table>
            <thead><tr>{hasImage && <th>Görsel</th>}<th>Başlık</th><th>İngilizce</th><th>Durum</th></tr></thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  {hasImage && <td className="thumb">{row.image ? <img src={row.image} alt="" /> : <span>Yok</span>}</td>}
                  <td><a href={`/yonetim/${bolum}/${row.id}`}>{row[c.titleField]}</a></td>
                  <td>{localized.every((f) => row[`${f.name}_en`]) ? "Girildi" : "Eksik"}</td>
                  <td>{row.published === false ? "Taslak" : row.kind === "video" ? "Video, yayında" : row.kind === "scenario" ? "Senaryo, yayında" : "Yayında"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
