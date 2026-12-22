export type Field = {
  name: string;
  label: string;
  type: "text" | "textarea" | "html" | "image" | "video" | "number" | "boolean" | "select";
  localized?: boolean;
  required?: boolean;
  help?: string;
  options?: [string, string][];
};

export type Collection = {
  table: string;
  label: string;
  single: string;
  description: string;
  titleField: string;
  order: string;
  canCreate: boolean;
  fields: Field[];
};

const sort: Field = { name: "sort", label: "Sıra", type: "number", help: "Küçük sayı önce görünür." };
const image: Field = { name: "image", label: "Görsel", type: "image" };

// Panel ekranları bu tanımdan üretilir. Tablo ve sütun adları yalnızca buradan gelir.
export const collections: Record<string, Collection> = {
  sayfalar: {
    table: "pages", label: "Sayfalar", single: "Sayfa", titleField: "nav_tr", order: "sort, id", canCreate: false,
    description: "Menü adları, sayfa başlıkları ve sayfa metinleri.",
    fields: [
      { name: "nav", label: "Menüdeki adı", type: "text", localized: true, required: true },
      { name: "title", label: "Sayfa başlığı", type: "text", localized: true, required: true },
      { name: "intro", label: "Giriş metni", type: "textarea", localized: true },
      { name: "body", label: "Sayfa içeriği", type: "html", localized: true },
      image,
    ],
  },
  makaleler: {
    table: "articles", label: "Makaleler", single: "Makale", titleField: "title_tr", order: "created_at desc, id desc", canCreate: true,
    description: "Blog yazıları, kategorileri ve etiketleri.",
    fields: [
      { name: "title", label: "Başlık", type: "text", localized: true, required: true },
      { name: "slug", label: "Adres", type: "text", localized: true, help: "Boş bırakırsanız başlıktan oluşturulur." },
      { name: "excerpt", label: "Kısa özet", type: "textarea", localized: true },
      { name: "body", label: "Yazı", type: "html", localized: true },
      { name: "category", label: "Kategori", type: "text", localized: true, required: true },
      { name: "tags", label: "Etiketler", type: "text", localized: true, help: "Virgülle ayırın." },
      image,
      { name: "published", label: "Sitede yayınla", type: "boolean" },
    ],
  },
  galeri: {
    table: "gallery", label: "Galeri", single: "Galeri öğesi", titleField: "title_tr", order: "sort, id", canCreate: true,
    description: "Fotoğraflar ve videolar.",
    fields: [
      { name: "kind", label: "Tür", type: "select", options: [["photo", "Fotoğraf"], ["video", "Video"]] },
      { name: "title", label: "Başlık", type: "text", localized: true, required: true },
      { name: "description", label: "Açıklama", type: "textarea", localized: true },
      image,
      { name: "video", label: "YouTube bağlantısı", type: "video", help: "Türü Video seçtiyseniz doldurun." },
      sort,
    ],
  },
  ozellikler: {
    table: "services", label: "Özellikler", single: "Özellik", titleField: "title_tr", order: "sort, id", canCreate: true,
    description: "Asistanın özellikleri ve kullanım senaryoları.",
    fields: [
      { name: "kind", label: "Tür", type: "select", options: [["feature", "Özellik"], ["scenario", "Kullanım senaryosu"]] },
      { name: "title", label: "Başlık", type: "text", localized: true, required: true },
      { name: "summary", label: "Kısa tanıtım", type: "textarea", localized: true, help: "Anasayfada görünür." },
      { name: "body", label: "Açıklama", type: "html", localized: true },
      image, sort,
    ],
  },
  ekip: {
    table: "team", label: "Ekip", single: "Ekip üyesi", titleField: "name", order: "sort, id", canCreate: true,
    description: "Ekip sayfasındaki kişiler.",
    fields: [
      { name: "name", label: "Ad soyad", type: "text", required: true },
      { name: "role", label: "Unvan", type: "text", localized: true, required: true },
      { name: "bio", label: "Kısa bilgi", type: "textarea", localized: true },
      { ...image, label: "Fotoğraf" }, sort,
    ],
  },
  konusma: {
    table: "demo", label: "Örnek toplantı", single: "Konuşma satırı", titleField: "line_tr", order: "sort, id", canCreate: true,
    description: "Anasayfanın girişindeki örnek konuşma ve ondan çıkan kararlar.",
    fields: [
      { name: "speaker", label: "Konuşan", type: "text", required: true },
      { name: "line", label: "Söylediği cümle", type: "textarea", localized: true, required: true },
      { name: "outcome", label: "Çıkan karar", type: "text", localized: true, help: "Bu cümleden karar çıkmıyorsa boş bırakın." },
      sort,
    ],
  },
  asistan: {
    table: "questions", label: "Asistan soruları", single: "Soru", titleField: "question_tr", order: "sort, id", canCreate: true,
    description: "Sağ alttaki asistan penceresinde görünen hazır sorular ve yanıtları.",
    fields: [
      { name: "question", label: "Soru", type: "text", localized: true, required: true },
      { name: "answer", label: "Yanıt", type: "textarea", localized: true, required: true, help: "Liste için her satıra \"- \" ile başlayın." },
      sort,
    ],
  },
};

export const settingFields: { key: string; label: string; help?: string }[] = [
  { key: "name", label: "Marka adı" },
  { key: "slogan_tr", label: "Slogan (Türkçe)" },
  { key: "slogan_en", label: "Slogan (İngilizce)" },
  { key: "address_tr", label: "Adres (Türkçe)" },
  { key: "address_en", label: "Adres (İngilizce)" },
  { key: "phone", label: "Telefon" },
  { key: "email", label: "E-posta" },
  { key: "map_query", label: "Haritada aranacak yer", help: "Google Maps'te aradığınız gibi yazın." },
  { key: "video_url", label: "Tanıtım videosu", help: "YouTube bağlantısı. Boş bırakırsanız sitedeki hazır tanıtım videosu gösterilir." },
];

export function slugify(text: string) {
  const map: Record<string, string> = { ı: "i", ş: "s", ğ: "g", ç: "c", ö: "o", ü: "u" };
  return text.toLocaleLowerCase("tr").replace(/[ışğçöü]/g, (c) => map[c])
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
