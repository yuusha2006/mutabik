import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { LoginForm } from "@/components/admin/forms";

export default async function Page() {
  if (await currentUser()) redirect("/yonetim");
  return (
    <main className="login">
      <img src="/brand/mark.svg" alt="" width={56} height={56} />
      <h1>Mutabık yönetim paneli</h1>
      <LoginForm />
    </main>
  );
}
