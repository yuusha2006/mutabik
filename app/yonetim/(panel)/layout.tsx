import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { AdminNav } from "@/components/admin/nav";
import { logout } from "../actions";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const [{ unread }] = await query("select count(*)::int as unread from messages where not is_read");
  return (
    <div className="shell">
      <aside>
        <a className="brand" href="/yonetim"><img src="/brand/mark.svg" alt="" width={32} height={32} />Mutabık</a>
        <AdminNav unread={unread} />
        <div className="account">
          <a href="/tr" target="_blank">Siteyi aç</a>
          <a href="/yonetim/hesap">{user.username}</a>
          <form action={logout}><button className="link">Çıkış yap</button></form>
        </div>
      </aside>
      <main>{children}</main>
    </div>
  );
}
