export type Lang = "tr" | "en";
export const isLang = (value: string): value is Lang => value === "tr" || value === "en";
export const other = (lang: Lang): Lang => (lang === "tr" ? "en" : "tr");

export type PageKey = "home" | "about" | "features" | "team" | "gallery" | "articles" | "contact";

export const slugs: Record<PageKey, Record<Lang, string>> = {
  home: { tr: "", en: "" },
  about: { tr: "kurumsal", en: "about" },
  features: { tr: "ozellikler", en: "features" },
  team: { tr: "ekibimiz", en: "team" },
  gallery: { tr: "galeri", en: "gallery" },
  articles: { tr: "makaleler", en: "articles" },
  contact: { tr: "iletisim", en: "contact" },
};

export const pageKeys = Object.keys(slugs) as PageKey[];
export const href = (lang: Lang, key: PageKey, extra = "") =>
  `/${[lang, slugs[key][lang], extra].filter(Boolean).join("/")}`;
export const keyFromSlug = (lang: Lang, slug: string) => pageKeys.find((k) => k !== "home" && slugs[k][lang] === slug);

// Yalnızca arayüz metinleri. Sayfa içeriği panelden gelir.
export const ui = {
  tr: {
    skip: "İçeriğe geç", menu: "Menü", close: "Kapat", language: "Dil",
    readMore: "Devamını oku", enlarge: "Büyüt", previous: "Önceki", next: "Sonraki", allFeatures: "Tüm özellikleri gör", allPhotos: "Galeriye git", allArticles: "Makalelere dön",
    aboutMore: "Mutabık'ı tanıyın", write: "Bize yazın", see: "Özellikleri incele",
    conversation: "Toplantıda konuşulan", agreed: "Mutabık kalınan", demoHint: "Bir maddeye dokunun, hangi cümleden çıktığını görün.",
    scenarios: "Kullanım senaryoları", features: "Özellikler", video: "Tanıtım videosu", about: "Hakkımızda", kind: "İş ve toplantı asistanı",
    category: "Kategori", tags: "Etiketler", address: "Adres", phone: "Telefon", email: "E-posta", map: "Harita",
    name: "Adınız", message: "Mesajınız", send: "Mesajı gönder", sending: "Gönderiliyor",
    sent: "Mesajınız ulaştı. En kısa sürede yanıtlayacağız.",
    invalid: "Adınızı, geçerli bir e-posta adresini ve en az 10 karakterlik bir mesaj yazın.",
    tooMany: "Kısa sürede çok fazla mesaj gönderildi. Bir saat sonra yeniden deneyin.",
    missing: "Bu sayfa bulunamadı.", empty: "Henüz içerik eklenmedi.", project: "Bu site bir öğrenci projesidir. Mutabık kurgusal bir üründür.",
    assistant: {
      title: "İş ve toplantı asistanı", open: "İş ve toplantı asistanını aç", close: "Asistanı kapat",
      hello: "Merhaba. Aşağıdan bir soru seçin ya da kendi sorunuzu yazın. Toplantı notunuzu yapıştırırsanız kararları çıkarırım.",
      helloReady: "Merhaba. İş toplantılarıyla ilgili bir soru seçin.",
      input: "Sorunuzu veya notunuzu yazın", send: "Gönder", pending: "Yazıyor…",
      privacy: "Yazdıklarınız Google Gemini'ye gönderilir, Google çalışanlarınca okunabilir ve ürün geliştirmede kullanılabilir. Kişisel veya gizli bilgi yazmayın. 18 yaş ve üzeri içindir.",
      tooMany: "Kullanım sınırına ulaşıldı. Hazır sorulardan seçebilir veya daha sonra yeniden yazabilirsiniz.",
      unavailable: "Yanıt alınamadı. Yeniden gönderin veya hazır sorulardan birini seçin.",
    },
  },
  en: {
    skip: "Skip to content", menu: "Menu", close: "Close", language: "Language",
    readMore: "Read more", enlarge: "Enlarge", previous: "Previous", next: "Next", allFeatures: "See all features", allPhotos: "Open the gallery", allArticles: "Back to articles",
    aboutMore: "Get to know Mutabık", write: "Write to us", see: "Explore features",
    conversation: "Said in the meeting", agreed: "Agreed", demoHint: "Tap an item to see the sentence it came from.",
    scenarios: "Use cases", features: "Features", video: "Introduction video", about: "About us", kind: "Work and meeting assistant",
    category: "Category", tags: "Tags", address: "Address", phone: "Phone", email: "Email", map: "Map",
    name: "Your name", message: "Your message", send: "Send message", sending: "Sending",
    sent: "Your message has arrived. We will reply as soon as we can.",
    invalid: "Enter your name, a valid email address and a message of at least 10 characters.",
    tooMany: "Too many messages in a short time. Try again in an hour.",
    missing: "This page could not be found.", empty: "Nothing has been added yet.", project: "This site is a student project. Mutabık is a fictional product.",
    assistant: {
      title: "Work and meeting assistant", open: "Open the work and meeting assistant", close: "Close the assistant",
      hello: "Hello. Pick a question below or write your own. Paste your meeting notes and I will list the decisions.",
      helloReady: "Hello. Pick a question about work meetings.",
      input: "Write your question or notes", send: "Send", pending: "Writing…",
      privacy: "What you write is sent to Google Gemini, may be read by human reviewers and used to improve Google products. Do not enter personal or confidential information. For ages 18 and over.",
      tooMany: "The usage limit has been reached. Pick a ready question or write again later.",
      unavailable: "No reply was received. Send it again or pick a ready question.",
    },
  },
} as const;
