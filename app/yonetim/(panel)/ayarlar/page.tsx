import { requireUser } from "@/lib/auth";
import { settingFields } from "@/lib/collections";
import { getSettings } from "@/lib/content";
import { SettingsForm } from "@/components/admin/forms";

export default async function Page() {
  await requireUser();
  return <><h1>Site bilgileri</h1><p className="lead">Marka, slogan, iletişim bilgileri ve tanıtım videosu.</p><SettingsForm fields={settingFields} values={await getSettings()} /></>;
}
