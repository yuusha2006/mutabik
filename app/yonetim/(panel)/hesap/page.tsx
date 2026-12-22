import { requireUser } from "@/lib/auth";
import { PasswordForm } from "@/components/admin/forms";

export default async function Page() {
  const user = await requireUser();
  return <><h1>Hesap</h1><p className="lead">{user.username} kullanıcısının parolası.</p><PasswordForm /></>;
}
