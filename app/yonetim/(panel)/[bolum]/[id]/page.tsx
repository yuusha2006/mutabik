import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { collections } from "@/lib/collections";
import { query } from "@/lib/db";
import { href, type PageKey } from "@/lib/i18n";
import { ItemForm } from "@/components/admin/item-form";

type Props = { params: Promise<{ bolum: string; id: string }>; searchParams: Promise<{ eklendi?: string }> };

export default async function Page({ params, searchParams }: Props) {
  await requireUser();
  const { bolum, id } = await params;
  if (!Object.hasOwn(collections, bolum)) notFound();
  const c = collections[bolum];
  const isNew = id === "yeni";
  if (isNew ? !c.canCreate : !/^\d{1,9}$/.test(id)) notFound();
  let row: Record<string, any> = { published: true };
  if (isNew) {
    if (c.fields.some((f) => f.name === "sort"))
      row.sort = (await query(`select coalesce(max(sort), 0) + 1 as next from ${c.table}`))[0].next;
  } else {
    [row] = await query(`select * from ${c.table} where id = $1`, [Number(id)]);
    if (!row) notFound();
  }
  const target: Record<string, PageKey> = { galeri: "gallery", ozellikler: "features", ekip: "team", konusma: "home", asistan: "home", makaleler: "articles" };
  const view = isNew ? null : href("tr", bolum === "sayfalar" ? row.key : target[bolum], bolum === "makaleler" && row.published ? row.slug_tr : "");
  const values = Object.fromEntries(Object.entries(row).filter(([, v]) => !(v instanceof Date)));
  return (
    <>
      <header className="top">
        <div><a href={`/yonetim/${bolum}`}>{c.label}</a><h1>{isNew ? `${c.single} ekle` : row[c.titleField]}</h1></div>
        {view && <a className="button quiet" href={view} target="_blank">Sitede gör</a>}
      </header>
      <ItemForm section={bolum} id={isNew ? null : Number(id)} fields={c.fields} values={values} canDelete={c.canCreate && !isNew}
        notice={(await searchParams).eklendi ? "Eklendi. Değişiklik sitede yayında." : undefined} />
    </>
  );
}
