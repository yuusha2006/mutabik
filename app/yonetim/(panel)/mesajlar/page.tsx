import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteMessage, markMessage } from "../../actions";

export default async function Page() {
  await requireUser();
  const rows = await query("select * from messages order by created_at desc, id desc limit 200");
  return (
    <>
      <h1>Mesajlar</h1>
      <p className="lead">İletişim formundan gelenler.</p>
      {rows.length === 0 && <p className="empty">Henüz mesaj yok. İletişim formu doldurulduğunda burada görünür.</p>}
      <ul className="messages">
        {rows.map((m) => (
          <li key={m.id} className={m.is_read ? "" : "unread"}>
            <header>
              <strong>{m.name}</strong><a href={`mailto:${m.email}`}>{m.email}</a>
              <time>{new Date(m.created_at).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "medium", timeStyle: "short" })}</time>
            </header>
            <p>{m.message}</p>
            <footer>
              <form action={markMessage.bind(null, m.id, !m.is_read)}><button className="link">{m.is_read ? "Okunmadı yap" : "Okundu yap"}</button></form>
              <DeleteButton action={deleteMessage.bind(null, m.id)} question="Bu mesaj kalıcı olarak silinsin mi?" />
            </footer>
          </li>
        ))}
      </ul>
    </>
  );
}
