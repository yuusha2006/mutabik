import { requireUser } from "@/lib/auth";
import { collections } from "@/lib/collections";
import { query } from "@/lib/db";

export default async function Page() {
  await requireUser();
  const rows = await Promise.all(Object.entries(collections).map(async ([key, c]) => {
    const [{ count }] = await query(`select count(*)::int as count from ${c.table}`);
    return { key, c, count };
  }));
  return (
    <>
      <h1>İçerik</h1>
      <p className="lead">Düzenlemek istediğiniz bölümü seçin. Kaydettiğiniz değişiklik sitede hemen görünür.</p>
      <ul className="sections">
        {rows.map(({ key, c, count }) => (
          <li key={key}><a href={`/yonetim/${key}`}><strong>{c.label}</strong><span>{c.description}</span><em>{count} kayıt</em></a></li>
        ))}
      </ul>
    </>
  );
}
