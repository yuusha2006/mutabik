import { hashPassword } from "./password";
import type { Query } from "./db";

// Yalnızca boş veritabanına bir kez yazılır. Sonrasında tüm içerik panelden yönetilir.

async function insert(q: Query, table: string, rows: Record<string, unknown>[]) {
  for (const row of rows) {
    const keys = Object.keys(row);
    await q(
      `insert into ${table} (${keys.join(", ")}) values (${keys.map((_, i) => `$${i + 1}`).join(", ")})`,
      Object.values(row),
    );
  }
}

const settings = {
  name: "Mutabık",
  slogan_tr: "Toplantıdan herkes aynı kararla çıksın.",
  slogan_en: "Everyone leaves with the same decision.",
  address_tr: "Büyükdere Caddesi, Maslak, Sarıyer / İstanbul",
  address_en: "Büyükdere Avenue, Maslak, Sarıyer / Istanbul",
  phone: "+90 (212) 555 01 42",
  email: "merhaba@mutabik.example",
  map_query: "Maslak, Sarıyer, İstanbul",
  video_url: "",
};

const pages = [
  {
    key: "home", nav_tr: "Anasayfa", nav_en: "Home",
    title_tr: "Toplantıdan herkes aynı kararla çıksın.", title_en: "Everyone leaves with the same decision.",
    intro_tr: "Mutabık toplantınızı dinler, konuşulanları yazıya döker ve verilen kararları sorumlusuyla birlikte listeler. Siz not tutmayı bırakıp konuşmaya katılırsınız.",
    intro_en: "Mutabık listens to your meeting, writes down what was said and lists each decision with the person responsible. You stop taking notes and join the conversation.",
  },
  {
    key: "about", nav_tr: "Kurumsal", nav_en: "About",
    title_tr: "Kararların unutulmadığı toplantılar için", title_en: "For meetings where decisions stick",
    intro_tr: "Mutabık, iş toplantıları için geliştirilen bir yapay zekâ asistanıdır. Adını, bir konuda aynı görüşe varmak anlamına gelen kelimeden alır.",
    intro_en: "Mutabık is an AI assistant built for work meetings. Its name is the Turkish word for being in agreement.",
    body_tr: `<p>Bir toplantının değeri, bittikten sonra ne yapıldığıyla ölçülür. Oysa çoğu ekipte herkes odadan farklı bir özetle ayrılır: biri tarihi cuma diye hatırlar, diğeri pazartesi. Mutabık bu farkı kapatmak için tasarlandı.</p>
<p>Asistan konuşmayı kaydeder, konuşmacıları ayırır ve karar cümlelerini işaretler. Toplantı biterken katılımcılar kısa listeyi görür, düzeltir ve onaylar. Onaylanmayan hiçbir madde karar sayılmaz.</p>
<h2>Bir toplantı nasıl ilerler?</h2>
<ol><li>Takvim davetine Mutabık'ı ekleyin veya toplantı odasında telefonunuzdan kaydı başlatın.</li><li>Asistan tüm katılımcılara kayıt yapıldığını bildirir ve gündemi ekrana getirir.</li><li>Konuşma sürerken kararlar, görevler ve açık kalan sorular ayrı ayrı toplanır.</li><li>Katılımcılar listeyi gözden geçirir, gerekirse düzeltir ve onaylar.</li><li>Onaylanan özet herkese aynı anda gönderilir.</li></ol>
<h2>Çalışma ilkelerimiz</h2>
<ul><li>Kayıt, katılımcılara haber verilmeden başlamaz.</li><li>Her karar, söylendiği cümleye bağlı kalır.</li><li>Son söz asistanın değil, katılımcılarındır.</li><li>Kayıtları silme yetkisi toplantı sahibindedir.</li></ul>
<h2>Paketlerin özellik karşılaştırması</h2>
<table><tbody><tr><th>Özellik</th><th>Başlangıç</th><th>Ekip</th><th>Kurum</th></tr><tr><td>Aylık toplantı süresi</td><td>5 saat</td><td>60 saat</td><td>Sınırsız</td></tr><tr><td>Türkçe ve İngilizce yazıya dökme</td><td>Var</td><td>Var</td><td>Var</td></tr><tr><td>Karar ve görev listesi</td><td>Var</td><td>Var</td><td>Var</td></tr><tr><td>Takvim bağlantısı</td><td>1 takvim</td><td>Tüm ekip</td><td>Tüm kurum</td></tr><tr><td>Görev hatırlatmaları</td><td>Yok</td><td>Var</td><td>Var</td></tr><tr><td>Arşivde arama</td><td>Son 30 gün</td><td>Son 1 yıl</td><td>Süresiz</td></tr><tr><td>Yetki ve saklama kuralları</td><td>Yok</td><td>Yok</td><td>Var</td></tr></tbody></table>`,
    body_en: `<p>A meeting is worth what happens after it. Yet in most teams everyone leaves the room with a different summary: one person remembers Friday, another remembers Monday. Mutabık was designed to close that gap.</p>
<p>The assistant records the conversation, tells speakers apart and marks the sentences that contain decisions. As the meeting ends, participants see a short list, correct it and approve it. Nothing counts as a decision until it is approved.</p>
<h2>How does a meeting work?</h2>
<ol><li>Add Mutabık to the calendar invitation, or start recording from your phone in the meeting room.</li><li>The assistant tells every participant that recording is on and brings up the agenda.</li><li>While people talk, decisions, tasks and open questions are collected separately.</li><li>Participants review the list, correct it where needed and approve it.</li><li>The approved summary goes to everyone at the same time.</li></ol>
<h2>Our working principles</h2>
<ul><li>Recording never starts without telling participants.</li><li>Every decision stays linked to the sentence it came from.</li><li>Participants have the last word, not the assistant.</li><li>The meeting owner can delete recordings.</li></ul>
<h2>Feature comparison of the plans</h2>
<table><tbody><tr><th>Feature</th><th>Starter</th><th>Team</th><th>Enterprise</th></tr><tr><td>Meeting time per month</td><td>5 hours</td><td>60 hours</td><td>Unlimited</td></tr><tr><td>Turkish and English transcription</td><td>Yes</td><td>Yes</td><td>Yes</td></tr><tr><td>Decision and task list</td><td>Yes</td><td>Yes</td><td>Yes</td></tr><tr><td>Calendar connection</td><td>1 calendar</td><td>Whole team</td><td>Whole company</td></tr><tr><td>Task reminders</td><td>No</td><td>Yes</td><td>Yes</td></tr><tr><td>Archive search</td><td>Last 30 days</td><td>Last year</td><td>No time limit</td></tr><tr><td>Permission and retention rules</td><td>No</td><td>No</td><td>Yes</td></tr></tbody></table>`,
  },
  {
    key: "features", nav_tr: "Özellikler", nav_en: "Features",
    title_tr: "Özellikler ve kullanım senaryoları", title_en: "Features and use cases",
    intro_tr: "Toplantıdan önce hazırlık, toplantı sırasında kayıt, toplantıdan sonra takip.",
    intro_en: "Preparation before the meeting, notes during it, follow-up after it.",
  },
  {
    key: "team", nav_tr: "Ekibimiz", nav_en: "Team",
    title_tr: "Mutabık'ı geliştiren ekip", title_en: "The team behind Mutabık",
    intro_tr: "Dil teknolojisi, ürün tasarımı ve veri güvenliği aynı masada.",
    intro_en: "Language technology, product design and data security at one table.",
  },
  {
    key: "gallery", nav_tr: "Galeri", nav_en: "Gallery",
    title_tr: "Mutabık toplantıda", title_en: "Mutabık in the meeting room",
    intro_tr: "Hazırlıktan karar takibine, asistanın iş gününde yer aldığı anlar.",
    intro_en: "Moments from the working day, from preparation to following up decisions.",
  },
  {
    key: "articles", nav_tr: "Makaleler", nav_en: "Articles",
    title_tr: "Daha iyi toplantılar üzerine", title_en: "On running better meetings",
    intro_tr: "Gündem hazırlama, karar alma ve takip hakkında uygulanabilir yazılar.",
    intro_en: "Practical writing about agendas, decisions and follow-up.",
  },
  {
    key: "contact", nav_tr: "İletişim", nav_en: "Contact",
    title_tr: "Ekibinizin toplantılarını konuşalım", title_en: "Let's talk about your team's meetings",
    intro_tr: "Sorunuzu yazın veya tanıtım görüşmesi isteyin.",
    intro_en: "Send a question or ask for an introduction call.",
  },
];

const services = [
  {
    kind: "feature", title_tr: "Konuşmayı yazıya döker", title_en: "Transcribes the conversation",
    summary_tr: "Türkçe ve İngilizce konuşmaları, konuşmacıları ayırarak metne çevirir.",
    summary_en: "Turns Turkish and English speech into text and tells speakers apart.",
    body_tr: "<p>Toplantı sürerken her cümle konuşmacısının adıyla metne eklenir. Aynı toplantıda iki dil konuşulsa da akış bozulmaz. Şirketinize özgü ürün adlarını ve kısaltmaları sözlüğe ekleyerek yazımı iyileştirebilirsiniz.</p>",
    body_en: "<p>As the meeting goes on, each sentence is added to the text under the speaker's name. The flow holds even when two languages are spoken in the same meeting. Add your product names and abbreviations to the glossary to improve spelling.</p>",
  },
  {
    kind: "feature", title_tr: "Kararları ayıklar", title_en: "Picks out decisions",
    summary_tr: "Kararı, sorumlusunu ve tarihini konuşmanın içinden bulur.",
    summary_en: "Finds the decision, the owner and the date in the conversation.",
    body_tr: "<p>Mutabık, \"cuma gününe kadar ben hallederim\" gibi cümleleri göreve dönüştürür. Her madde kaynağı olan cümleye bağlıdır; bir anlaşmazlıkta tek dokunuşla o ana dönersiniz. Katılımcılar onaylamadan liste kesinleşmez.</p>",
    body_en: "<p>Mutabık turns sentences such as \"I'll handle it by Friday\" into tasks. Each item is linked to its source sentence, so one tap takes you back to that moment if people disagree. The list is not final until participants approve it.</p>",
  },
  {
    kind: "feature", title_tr: "Toplantıya hazırlar", title_en: "Prepares you for the meeting",
    summary_tr: "Önceki kararları ve açık işleri toplantıdan önce önünüze getirir.",
    summary_en: "Brings up earlier decisions and open tasks before you start.",
    body_tr: "<p>Takviminizdeki toplantıdan önce kısa bir hazırlık notu alırsınız: geçen sefer neye karar verildi, hangi işler tamamlandı, hangileri bekliyor. Asistan bu bilgilerle bir gündem taslağı önerir, siz düzenleyip davetlilerle paylaşırsınız.</p>",
    body_en: "<p>Before a meeting in your calendar you receive a short briefing: what was decided last time, what is done and what is still waiting. The assistant drafts an agenda from it; you edit it and share it with the attendees.</p>",
  },
  {
    kind: "feature", title_tr: "İşlerin takibini yapar", title_en: "Follows up on tasks",
    summary_tr: "Tarihi yaklaşan görevleri sorumlusuna hatırlatır.",
    summary_en: "Reminds owners when a task is coming due.",
    body_tr: "<p>Onaylanan görevler sorumlusunun takvimine düşer. Tarih yaklaştığında asistan hatırlatır ve durumu sorar. Tamamlanmayan işler bir sonraki toplantının gündemine kendiliğinden eklenir, böylece hiçbiri sessizce kaybolmaz.</p>",
    body_en: "<p>Approved tasks go into the owner's calendar. As the date approaches, the assistant sends a reminder and asks for the status. Unfinished work is added to the next agenda, so nothing quietly disappears.</p>",
  },
  {
    kind: "scenario", title_tr: "Haftalık ekip toplantısı", title_en: "Weekly team meeting",
    summary_tr: "Geçen haftanın işleriyle başlayın, yeni kararlarla bitirin.",
    summary_en: "Start with last week's tasks, finish with new decisions.",
    body_tr: "<p>Toplantı, bekleyen görevlerin listesiyle açılır. Herkes kendi maddesinin durumunu söyler, asistan listeyi günceller. Toplantıya katılamayan kişi, tüm kaydı izlemek yerine kendisini ilgilendiren kararları okur.</p>",
    body_en: "<p>The meeting opens with the list of pending tasks. Each person reports on their items and the assistant updates the list. Anyone who missed the meeting reads the decisions that concern them instead of watching the full recording.</p>",
  },
  {
    kind: "scenario", title_tr: "Müşteri görüşmesi", title_en: "Client meeting",
    summary_tr: "Verilen sözleri iki taraf için de netleştirin.",
    summary_en: "Make commitments clear for both sides.",
    body_tr: "<p>Müşterinin istekleri, sizin verdiğiniz tarihler ve cevap bekleyen sorular ayrı başlıklarda toplanır. Görüşme bittiğinde müşteriye gönderilecek özet hazırdır. İki taraf aynı metni onaylar.</p>",
    body_en: "<p>Client requests, the dates you gave and unanswered questions are collected under separate headings. A summary for the client is ready when the call ends. Both sides approve the same text.</p>",
  },
  {
    kind: "scenario", title_tr: "Yönetim toplantısı", title_en: "Management meeting",
    summary_tr: "Alınan her kararın geçmişini saklayın.",
    summary_en: "Keep the history of every decision.",
    body_tr: "<p>Altı ay önce neden o tedarikçinin seçildiğini mi merak ediyorsunuz? Arşivde konuyu aratın; kararın tarihini, gerekçesini ve toplantıda dile getirilen itirazları birlikte görün. Erişim yalnızca yetki verdiğiniz kişilere açıktır.</p>",
    body_en: "<p>Wondering why that supplier was chosen six months ago? Search the archive to see the date, the reasoning and the objections raised in the meeting. Only the people you authorise have access.</p>",
  },
];

const team = [
  { name: "Defne Aksoylu", role_tr: "Kurucu ve ürün yöneticisi", role_en: "Founder and product manager",
    bio_tr: "Ürünün hangi soruna çözüm getireceğine karar verir. Her yeni özelliği önce kendi ekibinin toplantılarında dener.",
    bio_en: "Decides which problems the product should solve. Tries every new feature in the team's own meetings first." },
  { name: "Kerem Yalınsoy", role_tr: "Yapay zekâ mühendisi", role_en: "AI engineer",
    bio_tr: "Türkçe konuşmanın yazıya dökülmesi ve karar cümlelerinin ayırt edilmesi üzerinde çalışır.",
    bio_en: "Works on transcribing spoken Turkish and recognising the sentences that carry decisions." },
  { name: "Elif Tunaboy", role_tr: "Deneyim tasarımcısı", role_en: "Experience designer",
    bio_tr: "Toplantı sırasında dikkat dağıtmayan ekranlar tasarlar. Kullanıcı görüşmelerini yürütür.",
    bio_en: "Designs screens that do not distract during a meeting. Runs the user interviews." },
  { name: "Mert Gündoğar", role_tr: "Veri güvenliği sorumlusu", role_en: "Data security lead",
    bio_tr: "Kayıtların nasıl saklanacağını, kimin erişeceğini ve ne zaman silineceğini belirler.",
    bio_en: "Defines how recordings are stored, who can open them and when they are deleted." },
];

const gallery = [
  ["Gündem hazırlığı", "Preparing the agenda", "Toplantıdan önce açık işler gözden geçiriliyor.", "Reviewing open tasks before the meeting."],
  ["Haftalık ekip toplantısı", "Weekly team meeting", "Ekip geçen haftanın kararlarıyla başlıyor.", "The team starts with last week's decisions."],
  ["Uzaktan katılım", "Joining remotely", "Farklı şehirlerdeki ekip arkadaşları aynı özeti görüyor.", "Colleagues in other cities see the same summary."],
  ["Fikir çalışması", "Working on ideas", "Beyaz tahtadaki fikirler göreve dönüşüyor.", "Ideas on the whiteboard become tasks."],
  ["Müşteri görüşmesi", "Client meeting", "Verilen tarihler iki tarafın önünde netleşiyor.", "Dates are confirmed in front of both sides."],
  ["Birebir görüşme", "One-to-one", "Kısa görüşmelerin sözleri de kayda geçiyor.", "Short talks leave a record too."],
  ["Karar onayı", "Approving decisions", "Katılımcılar listeyi birlikte onaylıyor.", "Participants approve the list together."],
  ["Toplantı sonrası", "After the meeting", "Herkes kendi görevini biliyor.", "Everyone knows their own task."],
].map(([title_tr, title_en, description_tr, description_en]) => ({ kind: "photo", title_tr, title_en, description_tr, description_en }));

const articles = [
  {
    title_tr: "Toplantı kararları neden unutulur?", title_en: "Why are meeting decisions forgotten?",
    slug_tr: "toplanti-kararlari-neden-unutulur", slug_en: "why-are-meeting-decisions-forgotten",
    excerpt_tr: "Sorun çoğu zaman hafıza değil, kararın hiç açıkça söylenmemiş olması.",
    excerpt_en: "The problem is often not memory. The decision was never clearly stated.",
    category_tr: "Karar Yönetimi", category_en: "Decision Making",
    tags_tr: "toplantı, karar, takip", tags_en: "meeting, decision, follow-up",
    body_tr: `<p>Toplantı bitti, herkes başını salladı. İki gün sonra aynı konu yeniden açıldı. Bu durum genellikle ilgisizlikten değil, kararın cümleye dökülmemesinden kaynaklanır.</p>
<h2>\"Bakarız\" bir karar değildir</h2><p>\"Bunu bir düşünelim\" veya \"hallederiz\" gibi ifadeler odadaki herkese farklı bir şey anlatır. Kararı üç soruyla sınayın: Ne yapılacak? Kim yapacak? Ne zaman bitecek? Birinin cevabı yoksa elinizde karar değil, niyet vardır.</p>
<h2>Son beş dakikayı ayırın</h2><p>Kararları toplantının sonunda yüksek sesle okuyun. Yanlış anlaşılan bir maddeyi o anda düzeltmek bir cümle sürer. Aynı düzeltme bir hafta sonra yeni bir toplantı gerektirebilir.</p>
<h2>Kararı kaynağıyla saklayın</h2><p>Yalnızca sonucu yazmak yetmez. Kararın hangi gerekçeyle alındığını da not edin. Koşullar değiştiğinde ekip, tartışmaya baştan başlamak yerine gerekçenin hâlâ geçerli olup olmadığına bakar.</p>`,
    body_en: `<p>The meeting ended and everyone nodded. Two days later the same topic was open again. This usually happens because the decision was never put into words, not because people did not care.</p>
<h2>\"We'll see\" is not a decision</h2><p>Phrases like \"let's think about it\" or \"we'll sort it out\" mean something different to everyone in the room. Test a decision with three questions: What will be done? Who will do it? When will it be finished? If one has no answer, you have an intention.</p>
<h2>Reserve the last five minutes</h2><p>Read the decisions aloud at the end. Correcting a misunderstanding takes one sentence at that point. A week later, the same correction may need another meeting.</p>
<h2>Keep the reason with the decision</h2><p>Writing down the outcome is not enough. Note why the decision was made. When conditions change, the team can check whether the reason still holds instead of starting the discussion again.</p>`,
  },
  {
    title_tr: "İyi bir gündem nasıl hazırlanır?", title_en: "How do you prepare a good agenda?",
    slug_tr: "iyi-bir-gundem-nasil-hazirlanir", slug_en: "how-to-prepare-a-good-agenda",
    excerpt_tr: "Başlık yerine soru yazın, her maddeye bir sahip ve süre verin.",
    excerpt_en: "Write questions instead of topics, and give each item an owner and a time.",
    category_tr: "Toplantı Hazırlığı", category_en: "Meeting Preparation",
    tags_tr: "gündem, planlama, verimlilik", tags_en: "agenda, planning, productivity",
    body_tr: `<p>\"Bütçe\" bir gündem maddesi gibi görünür ama kimseye ne hazırlayacağını söylemez. \"Eğitim bütçesini yüzde kaç artırıyoruz?\" ise toplantının nerede biteceğini baştan belli eder.</p>
<h2>Maddeleri soru olarak yazın</h2><p>Soru biçimindeki bir madde, cevaplandığında kapanır. Katılımcılar hangi bilgiyi getireceklerini bilir ve konu dağıldığında geri dönülecek nokta hazırdır.</p>
<h2>Her maddeye sahip ve süre verin</h2><ul><li>Maddeyi kimin sunacağını yazın.</li><li>Gerçekçi bir süre belirleyin.</li><li>Bilgi verme, tartışma ve karar maddelerini ayırın.</li></ul>
<h2>Sıralamayı enerjiye göre yapın</h2><p>Karar gerektiren konuları başa alın. Yalnızca bilgi vermek için yazılan maddeler çoğu zaman bir e-postayla çözülür. Gündemi en az bir gün önce gönderin ki katılımcılar toplantıya düşünmüş olarak gelsin.</p>`,
    body_en: `<p>\"Budget\" looks like an agenda item, but it does not tell anyone what to prepare. \"By what percentage do we raise the training budget?\" makes the end point clear from the start.</p>
<h2>Write items as questions</h2><p>A question is closed once it has an answer. Attendees know what information to bring, and there is a point to return to when the talk drifts.</p>
<h2>Give each item an owner and a time</h2><ul><li>Write down who will present the item.</li><li>Set a realistic duration.</li><li>Separate items for information, discussion and decision.</li></ul>
<h2>Order items by energy</h2><p>Put the topics that need a decision first. Items that only share information can often be an email. Send the agenda at least a day ahead so people arrive having thought about it.</p>`,
  },
];

const demo = [
  { speaker: "Defne", line_tr: "Tanıtım tarihi hâlâ belli değil, bugün netleştirelim.", line_en: "We still have no launch date. Let's settle it today." },
  { speaker: "Kerem", line_tr: "Testler salı bitiyor. Perşembe çıkabiliriz.", line_en: "Testing ends on Tuesday. We can launch on Thursday.",
    outcome_tr: "Tanıtım perşembe günü yapılacak.", outcome_en: "The launch is on Thursday." },
  { speaker: "Defne", line_tr: "Uyar. Davet metnini çarşambaya ben yazarım.", line_en: "Works for me. I'll write the invitation by Wednesday.",
    outcome_tr: "Defne davet metnini çarşambaya kadar yazacak.", outcome_en: "Defne writes the invitation by Wednesday." },
  { speaker: "Kerem", line_tr: "Ben de kayıt sayfasını o gün açarım.", line_en: "I'll open the sign-up page the same day.",
    outcome_tr: "Kerem kayıt sayfasını çarşamba açacak.", outcome_en: "Kerem opens the sign-up page on Wednesday." },
];

export const questions = [
  {
    question_tr: "Mutabık ne yapar?", question_en: "What does Mutabık do?",
    answer_tr: "Toplantıda konuşulanları yazıya döker, verilen kararları bulur ve her birinin yanına sorumlusunu ve tarihini yazar.\n\nListe, katılımcılar onaylayınca kesinleşir. Ayrıntılar Özellikler sayfasında.",
    answer_en: "It writes down what is said in a meeting, finds the decisions, and puts the owner and the date next to each one.\n\nThe list becomes final once the participants approve it. See the Features page for details.",
  },
  {
    question_tr: "Toplantı gündemini nasıl hazırlarım?", question_en: "How do I prepare an agenda?",
    answer_tr: "Her maddeyi cevaplanacak bir soru olarak yazın. \"Bütçe\" yerine \"Reklam bütçesini artırıyor muyuz?\" deyin.\n\n30 dakikalık örnek:\n- 5 dk: Geçen toplantının açık görevleri\n- 15 dk: Asıl karar sorusu\n- 5 dk: İkinci konu\n- 5 dk: Kararları sesli tekrar etme\n\nGündemi en az bir gün önce paylaşın.",
    answer_en: "Write each item as a question to answer. Instead of \"Budget\", write \"Are we raising the ad budget?\"\n\nA 30-minute example:\n- 5 min: Open tasks from last time\n- 15 min: The main decision\n- 5 min: The second topic\n- 5 min: Say the decisions out loud\n\nShare the agenda at least a day ahead.",
  },
  {
    question_tr: "Kararları nasıl not almalıyım?", question_en: "How should I write down decisions?",
    answer_tr: "Her karar için üç şeyi yazın: ne yapılacak, kim yapacak, ne zaman bitecek.\n\nÖrnek:\n- Davet metni yazılacak. Defne, çarşamba.\n\nSorumlusu olmayan madde görev değildir. Onu \"açık soru\" olarak ayırın ve toplantı bitmeden sahibini sorun.",
    answer_en: "Write three things for each decision: what will be done, who will do it, and by when.\n\nExample:\n- Write the invitation. Defne, Wednesday.\n\nAn item without an owner is not a task. Mark it as an open question and ask who takes it before the meeting ends.",
  },
  {
    question_tr: "Takip e-postasını nasıl yazarım?", question_en: "How do I write a follow-up email?",
    answer_tr: "Aynı gün gönderin ve kısa tutun. Kopyalayabileceğiniz bir taslak:\n\nKonu: [Toplantı adı] kararları\n\nMerhaba,\nBugünkü toplantıda şunlara karar verdik:\n- [Karar]\n\nGörevler:\n- [Görev]: [kişi], [tarih]\n\nAçık kalan konu: [soru]\nYanlış veya eksik varsa yarına kadar yazın.",
    answer_en: "Send it the same day and keep it short. A draft you can copy:\n\nSubject: Decisions from [meeting]\n\nHello,\nIn today's meeting we decided:\n- [Decision]\n\nTasks:\n- [Task]: [person], [date]\n\nStill open: [question]\nIf anything is wrong or missing, reply by tomorrow.",
  },
  {
    question_tr: "Uzayan toplantıyı nasıl toparlarım?", question_en: "How do I bring a long meeting back on track?",
    answer_tr: "Konu dağıldığında şu soruyu sorun: \"Şu an hangi kararı vermeye çalışıyoruz?\"\n\n- Karar için bilgi eksikse, bilgiyi kimin getireceğini yazıp geçin.\n- Konu yalnızca iki kişiyi ilgilendiriyorsa ayrı görüşmeye bırakın.\n- Son beş dakikayı kararları tekrar etmeye ayırın.",
    answer_en: "When the talk drifts, ask: \"Which decision are we trying to make right now?\"\n\n- If information is missing, note who will bring it and move on.\n- If it concerns only two people, leave it to a separate talk.\n- Keep the last five minutes for repeating the decisions.",
  },
  {
    question_tr: "Bu toplantı gerçekten gerekli mi?", question_en: "Do we really need this meeting?",
    answer_tr: "Toplantı, birlikte karar verilecekse gereklidir. Yalnızca bilgi paylaşılacaksa bir mesaj yeter.\n\nÇağrıyı göndermeden önce bakın:\n- Sonunda hangi karar çıkacak?\n- O kararı verecek kişi katılıyor mu?\n- Herkes gerekli bilgiyi önceden aldı mı?\n\nBirine bile cevabınız yoksa toplantıyı erteleyin.",
    answer_en: "A meeting is needed when people must decide together. If you only need to share information, a message is enough.\n\nBefore you send the invitation, check:\n- Which decision will come out of it?\n- Is the person who makes that decision coming?\n- Did everyone get the information beforehand?\n\nIf any answer is missing, postpone the meeting.",
  },
];

const withImages = <T extends object>(rows: T[], prefix: string) => rows.map((row, i) => ({ ...row, image: `/images/${prefix}-${i + 1}.webp` }));
const ordered = <T extends object>(rows: T[]) => rows.map((row, i) => ({ ...row, sort: i + 1 }));

export async function seed(q: Query) {
  const { ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_USERNAME || !ADMIN_PASSWORD) throw new Error("ADMIN_USERNAME ve ADMIN_PASSWORD gerekli. `npm run setup` çalıştırın.");
  await insert(q, "users", [{ username: ADMIN_USERNAME, password_hash: hashPassword(ADMIN_PASSWORD) }]);
  await insert(q, "settings", Object.entries(settings).map(([key, value]) => ({ key, value })));
  await insert(q, "pages", ordered(pages.map((p) => (p.key === "about" ? { ...p, image: "/images/kurumsal.webp" } : p))));
  await insert(q, "services", ordered(withImages(services, "ozellik")));
  await insert(q, "team", ordered(withImages(team, "ekip")));
  await insert(q, "gallery", ordered(withImages(gallery, "galeri")));
  await insert(q, "articles", withImages(articles, "makale"));
  await insert(q, "demo", ordered(demo));
  await insert(q, "questions", ordered(questions));
}
