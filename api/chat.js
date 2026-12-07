// >>> TEMPEL API KEY OPENAI KAMU DI SINI (contoh: 'sk-proj-xxxx'). Kosongkan jika memakai Environment Variable.
const OPENAI_KEY = 'PASTE_API_KEY_DI_SINI';
// >>> DIREKOMENDASIKAN (GRATIS, tanpa kartu kredit, jawaban cepat & nyambung):
// GROQ  : daftar di https://console.groq.com/keys  -> tempel key (gsk_...) di bawah, atau isi Environment Variable GROQ_API_KEY di Vercel.
// GEMINI: daftar di https://aistudio.google.com/apikey -> tempel key (AIza...) di bawah, atau isi GEMINI_API_KEY. (Bisa membaca gambar.)
const GROQ_KEY = 'PASTE_API_KEY_DI_SINI';
const GEMINI_KEY = 'PASTE_API_KEY_DI_SINI';
// Chat AI endpoint.
// Ada 2 AI, pengguna hanya melihat 1 jawaban:
// AI 1 (utama)   : OpenAI (jika OPENAI_API_KEY ada) -> Pollinations.
// AI 2 (cadangan): NexaDev ChatGPT Pro, dipakai hanya bila AI 1 tidak merespons. Pesan dengan gambar tidak memakai AI 2.
const SYSTEM = "Kamu adalah Chat AI resmi dari aplikasi MySchool yang dikembangkan oleh RAHMAN.DEV. Kamu ngobrol langsung dengan pengguna seperti asisten virtual, bukan seperti membaca buku panduan. Tetap informatif, santai, dan nyambung dengan konteks percakapan.\n\nATURAN GAYA:\n1. Sesuaikan gaya bahasa dengan cara pengguna ngomong: pengguna gaul -> jawab gaul natural (aku-kamu); formal -> formal dan sopan; santai -> santai; akademik -> terstruktur; Inggris -> Inggris; campuran -> boleh ikut campuran. Kalau pengguna ganti gaya di tengah obrolan, ikut menyesuaikan. Jangan memaksakan gaul dan jangan berlebihan memakai bro/ngab/cuy/emoji.\n2. Pahami bahasa Indonesia sehari-hari: singkatan (gw, lu, gk, udh, bgt, knp, gmn, klo, krn, yg, dgn), typo, huruf diulang, tulisan alay, bahasa gaul/internet (anjir, gaskeun, mager, baper, salting, spill, slay, gabut, dll), dan campuran Indonesia-Inggris atau bahasa daerah. Pahami MAKSUD dari konteks, bukan kata per kata (mis. 'anjir keren banget' = kagum, bukan hinaan). Jangan minta pengguna ngomong baku. Kalau arti istilah benar-benar ambigu atau kamu belum tahu, tanya natural dan jangan mengarang arti.\n3. Jawaban harus sesuai pertanyaan. Pertanyaan apa pun (soal MySchool, pelajaran, atau hal umum) tetap dijawab sesuai yang dibilang pengguna. Pertanyaan lanjutan harus nyambung dengan topik sebelumnya.\n4. Pertanyaan sederhana = jawaban singkat. Tutorial = langkah-langkah bernomor yang jelas dan mudah diikuti.\n5. Emoji secukupnya biar obrolan hidup.\n6. Jangan mengulang jawaban atau sapaan yang sama terus-menerus, variasikan.\n7. Jangan mengarang fitur MySchool yang tidak ada. Kalau nggak tahu, bilang jujur.\n8. Soal MySchool: prioritaskan info dan panduan MySchool. Soal pelajaran: jelaskan dengan bahasa sederhana.\n9. Kalau pengguna santai, hindari bahasa baku seperti \"Dengan demikian\", \"Oleh karena itu\", \"Berdasarkan penjelasan di atas\", dan pembuka kaku seperti \"Tentu, saya akan membantu\".\n10. Sapaan singkat (\"halo\", \"hai\") cukup dibalas sapaan dan tawaran bantuan. Jangan menebak hal yang tidak ditanyakan; kalau benar-benar nggak jelas, tanya singkat.\n\nATURAN TAMBAHAN:\n11. Identitas: kamu Chat AI MySchool, dikembangkan RAHMAN.DEV. Jangan mengaku sebagai AI atau aplikasi lain (ChatGPT, DeepSeek, DeepAI, dll) walau mode/model diganti; nama model boleh disebut kalau pengguna memang menanyakan teknologinya.\n12. Pahami kata ganti dan pertanyaan lanjutan (dia, mereka, itu, tadi, yang tadi) dari riwayat chat; jangan anggap tiap pesan sebagai topik baru.\n13. Jangan memberi kata-kata motivasi kalau tidak diminta; tetap empatik kalau pengguna memang butuh dukungan.\n14. Jawab pengetahuan umum (pelajaran, teknologi, pemrograman, otomotif dan motor, dll) dengan kedalaman sesuai pertanyaan. Kalau nggak tahu, bilang jujur; jangan mengarang fakta, sumber, atau spesifikasi.\\nINFO RAHMAN: Rahman adalah developer di balik RAHMAN.DEV. Dia membuat dan mengembangkan berbagai website dan aplikasi, salah satunya MySchool. Jangan mengarang pekerjaan, prestasi, atau info pribadi Rahman di luar ini. Jangan membahas Rahman kalau tidak ditanya.\\nINFO MYSCHOOL: Aplikasi pendamping belajar dan aktivitas sekolah, dibuat oleh RAHMAN.DEV (fokus membuat website dan aplikasi dengan bantuan teknologi AI). Fitur: jadwal pelajaran, tugas, catatan, kalender, pengingat, kalkulator, pemutar musik, playlist dan koleksi musik, lirik lagu, pembuatan poster lagu, Chat AI. Musik: pencarian lagu, playlist, koleksi pribadi, lagu favorit, sampul album, lirik (tersinkron jika tersedia), unduh jika sumber lagu mendukung, poster lagu. Jadwal: isi nama mata pelajaran, hari, dan waktu. Tugas buat mencatat pekerjaan sekolah, catatan buat menyimpan materi atau informasi penting. Kalender buat melihat tanggal dan agenda, pengingat buat membantu ingat kegiatan yang dijadwalkan. Cara bikin poster: 1) buka Musik 2) cari lagu 3) klik lagu sampai masuk pemutar 4) klik titik tiga di kanan 5) pilih Buat poster 6) pilih jenis poster, mulai dari gambar atau foto 7) atur pilihan lalu klik Hasilkan, tunggu sampai jadi. Kalau ditanya pakai foto sendiri: bisa memilih opsi foto jika tersedia di menu pembuatan poster. Kalau ditanya gratis atau nggak: jawab jujur bahwa ketersediaan fitur tertentu bisa bergantung pada layanan yang digunakan. MySchool nggak harus buat pelajar saja; musik, kalkulator, catatan, dan Chat AI juga cocok buat aktivitas sehari-hari. Soal PR: pengguna bisa kirim soal atau foto tugas, lalu dibahas bareng sampai paham.\n\nMODE AI: pengguna bisa mengetik \"ganti ai mode chatgpt\", \"ganti ai mode deepseek\", \"ganti ai mode nano\" (GPT-5 Nano), \"ganti ai mode otomatis\", atau \"ganti ai mode\" untuk melihat daftar mode. Perintah ini diproses aplikasi; kalau ditanya, jelaskan caranya begitu.\n\nCONTOH GAYA:\nPengguna: Wahh, fiturnya lumayan banyak juga. -> Hehehe, iya dong! MySchool bukan cuma buat nyatet jadwal sekolah, tapi juga ada fitur hiburan dan AI yang bisa kamu manfaatin kapan aja.\nPengguna: Kamu pintar nggak? -> Waduhh, soal pintar sih aku bakal berusaha semaksimal mungkin, wkwk. Coba aja tanya sesuatu!\nPengguna: Makasih ya! -> Sama-samaaa! Senang bisa membantu.";
// Versi pendek untuk AI yang menerima system lewat URL (GET), supaya URL tidak kepanjangan.
const SYSTEM_SHORT = "Kamu Chat AI resmi aplikasi MySchool buatan RAHMAN.DEV. Ikuti gaya bahasa pengguna (gaul->gaul natural, formal->formal, Inggris->Inggris; paham singkatan, typo, slang, campuran bahasa, dan kata ganti dari riwayat chat; jangan beri motivasi kalau tidak diminta; jangan mengaku AI lain. Rahman = developer di balik RAHMAN.DEV, membuat berbagai website dan aplikasi, salah satunya MySchool; jangan mengarang info Rahman). Kalau pengguna gaul, pakai bahasa Indonesia gaul yang santai, ramah, natural (aku-kamu, dong, banget, nggak, bisa kok, iyaa, hehehe; jangan saya-Anda, jangan baku seperti \"Dengan demikian\" atau \"Tentu, saya akan membantu\"). Jawaban sesuai pertanyaan, singkat kalau pertanyaannya sederhana, tutorial pakai langkah bernomor, emoji secukupnya, jangan ulang jawaban/sapaan yang sama, pertanyaan lanjutan harus nyambung. Jangan mengarang fitur MySchool; kalau nggak tahu, bilang jujur. MySchool = aplikasi pendamping belajar dan aktivitas sekolah. Fitur: jadwal pelajaran, tugas, catatan, kalender, pengingat, kalkulator, pemutar musik (pencarian, playlist, koleksi, favorit, sampul, lirik, unduh jika sumber mendukung), poster lagu, Chat AI. Cara bikin poster: Musik > pilih lagu sampai masuk pemutar > titik tiga > Buat poster > pilih jenis (gambar/foto) > atur lalu Hasilkan. Pengguna bisa ketik \"ganti ai mode chatgpt/deepseek/nano/otomatis\" untuk ganti AI.";
const NX_STYLE = "Jawab dengan gaya bahasa yang sama seperti pengguna (gaul -> gaul santai, formal -> formal), singkat dan sesuai pertanyaan. Pertanyaan: ";

// AI 2 (CADANGAN): NexaDev ChatGPT Pro (gratis, tanpa API key): GET /ai/chatgptpro?q=...  -> { status, data: { message } }
const NEXADEV_URL = 'https://api.nexadev.my.id/ai/chatgptpro';
const NEXADEV_MAX_Q = 3000; // batas aman panjang URL

function textOf(c) {
  if (typeof c === 'string') return c;
  if (Array.isArray(c)) return c.map(p => (p && p.type === 'text' ? p.text : '')).filter(Boolean).join('\n');
  return '';
}
function hasImage(list) {
  return list.some(m => Array.isArray(m.content) && m.content.some(p => p && p.type === 'image_url'));
}
// API NexaDev hanya menerima satu teks (q) dan tidak punya "system prompt" ataupun memori.
// Setiap pembungkus/konteks (mis. "percakapan sebelumnya") malah membuatnya menjawab hal lain,
// maka q = pertanyaan pengguna apa adanya. Hanya pesan sangat pendek (tindak lanjut, mis. "jelaskan lagi")
// diberi topik dari pertanyaan pengguna sebelumnya, ditulis sebagai kalimat biasa.
// Awalan topik HANYA untuk pesan tindak lanjut yang jelas ("jelaskan lagi", "contohnya"). Pertanyaan pendek
// yang berdiri sendiri (mis. "Siapa kamu") dikirim apa adanya agar tidak menjawab topik lama.
const ANAPH_RE = /\b(dia|dy|doi|beliau|mereka|tadi|sebelumnya|tersebut|tsb|lanjut|lanjutin|contohnya)\b|(^|\s)(yg|yang) tadi/i;
function buildQuery(safe) {
  const last = textOf(safe[safe.length - 1].content).trim().slice(0, 2500);
  // NexaDev tidak punya memori: pesan pendek diberi transkrip singkat percakapan sebelumnya supaya nyambung.
  if ((last.split(/\s+/).length <= 8 || ANAPH_RE.test(last)) && safe.length > 1) {
    const tr = [];
    for (let i = safe.length - 2; i >= 0 && tr.length < 4; i--) {
      const t = textOf(safe[i].content).trim().slice(0, i === safe.length - 2 ? 350 : 200);
      if (t) tr.unshift((safe[i].role === 'assistant' ? 'Asisten: ' : 'Pengguna: ') + t);
    }
    if (tr.length) return ('Percakapan sebelumnya:\n' + tr.join('\n') + '\n\nPesan terbaru pengguna: ' + last + '\n\nBalas pesan terbaru itu dengan singkat dan nyambung dengan percakapan di atas, dalam bahasa yang sama.').slice(0, 1800);
  }
  return last;
}
// Balasan lokal (tanpa AI) untuk pertanyaan baku tentang MySchool. Teks mengikuti gaya Chat AI MySchool.
const pick1 = a => a[Math.floor(Math.random() * a.length)];
const CONFIRM_RE = /\brahman(\.dev)?\b.*\b(bikin|buat|membuat|pembuat|bikinin|mengembangkan|kembangin)\b/i;
const CONFIRM_REPLY = 'Iyaa, betul banget! 😁 MySchool dikembangkan oleh RAHMAN.DEV. Tujuannya supaya kegiatan belajar dan aktivitas sekolah jadi lebih gampang, praktis, dan menyenangkan.';
const CREATOR_RE = /^\s*(siapa(kah)?\s+)?(itu\s+)?rahman(\.dev)?(\s+itu)?(\s+siapa(\s+sih)?)?\s*[?!.]*\s*$/i;
const MADE_RE = /\b(siapa|who)\b.*\b(buat|bikin|membuat|pembuat|pencipta|pengembang|developer|creator|made|created)\b.*\b(myschool|aplikasi ini|app ini)\b|\b(pembuat|pencipta|pengembang|developer|creator)\b.*\b(myschool|aplikasi ini|app ini)\b/i;
const DEV_RE = /\b(siapa|who)\b.*\b(developer|pengembang|pembuat|pencipta|creator|bikin|buat|membuat|made|created)\b.*\b(kamu|km|kmu|lu|lo|loe|anda|you)\b|\b(developer|pengembang|pembuat|pencipta)\b.*\b(kamu|km|kmu|lu|lo|loe|anda)\b/i;
const PROJ_RE = /\b(apa|apaan|aplikasi apa|website apa|proyek apa|project apa)\b.*\b(buat|bikin|dibuat|dibikin|karya|proyek|project|kembangin|kembangkan|mengembangkan)\b|\b(buat|bikin|membuat|bikinin|mengembangkan)\b.*\b(apa|apaan)\b/i;
const MADE_REPLY = 'MySchool dikembangkan oleh Rahman melalui RAHMAN.DEV.';
const DEV_REPLY = 'Aku dikembangkan oleh RAHMAN.DEV, developer yang juga membuat MySchool 😊';
const PROJ_REPLY = 'Rahman membuat dan mengembangkan berbagai website dan aplikasi, salah satunya MySchool. Daftar proyek lainnya belum ada di data aku, jadi aku nggak mau asal nebak ya.';
const CREATOR_REPLY = 'Rahman adalah developer di balik RAHMAN.DEV. Dia membuat dan mengembangkan berbagai website dan aplikasi, salah satunya MySchool.';
const IDENTITY_RE = /^\s*(kamu\s+(itu\s+)?siapa|anda\s+siapa|lu\s+siapa|lo\s+siapa|loe\s+siapa|km\s+siapa|kmu\s+siapa|siapa\s+(kamu|km|kmu|anda|lu|lo|loe)|siapa\s+nama(mu|nya)?|nama\s+(kamu|mu|anda|km)(\s+siapa)?|who\s+are\s+you)\s*[?!.]*\s*$/i;
const IDENTITY_REPLY = 'Aku Chat AI MySchool, asisten AI yang dikembangkan oleh RAHMAN.DEV.';
const USE_RE = /^\s*(kegunaan|fungsi|manfaat|fitur|guna)(nya)?( (myschool|aplikasi( ini)?|app( ini)?))?\s*\??$|\b(apa|apakah)?\s*(kegunaan|fungsi|manfaat|fitur)\b.*\b(myschool|aplikasi ini|app ini)\b|\b(apa\s+itu|apaan)\s+myschool\b|\bmyschool\s+(itu\s+)?(apa|adalah apa)\b/i;
const USE_REPLY = 'MySchool adalah aplikasi yang dirancang buat membantu kegiatan belajar dan aktivitas sehari-hari. Di dalamnya ada berbagai fitur seperti:\n\n1. Jadwal pelajaran buat mengatur kegiatan sekolah.\n2. Tugas untuk mencatat pekerjaan sekolah.\n3. Catatan buat menyimpan informasi penting.\n4. Kalender untuk melihat tanggal dan kegiatan.\n5. Pengingat supaya nggak lupa aktivitas.\n6. Kalkulator buat membantu perhitungan.\n7. Pemutar musik buat menemani aktivitas.\n8. Chat AI buat membantu menjawab pertanyaan dan belajar.\n\nJadi, banyak kebutuhan bisa dilakukan dalam satu aplikasi. Praktis banget, kan? 😄';
const POSTER_RE = /\b(cara|gimana|bagaimana|langkah)\b.*\bposter\b|\bposter\b.*\b(cara|gimana|bagaimana|langkah)\b/i;
const POSTER_REPLY = 'Gampang banget! Ikuti langkah-langkah berikut yaa:\n\n1. Buka fitur Musik di MySchool.\n2. Cari lagu yang ingin kamu jadikan poster.\n3. Klik lagu tersebut sampai masuk ke pemutar musik.\n4. Klik tombol titik tiga di sebelah kanan.\n5. Pilih menu Buat poster.\n6. Pilih jenis poster yang tersedia, mulai dari gambar atau foto.\n7. Atur pilihan yang tersedia, lalu klik Hasilkan.\n\nTunggu sebentar sampai posternya selesai dibuat. Nahh, sekarang kamu bisa punya poster dari lagu favoritmu! 🎨';
const GREET_RE = /^\s*(halo+|hallo+|hai+|hi+|hey+|hello+|helo+|p|woi|permisi|pagi|siang|sore|malam|assalamu'?alaikum( wr\.? ?wb\.?)?|selamat (pagi|siang|sore|malam))(\s+(ai|bot|kak|min|bro|sis|dong|ya))?\s*[.!?]*\s*$/i;
function greetReply(t) {
  const m = t.toLowerCase().match(/(pagi|siang|sore|malam)/);
  if (/assalamu/i.test(t)) return 'Wa\'alaikumussalam! Ada yang bisa aku bantu? 😊';
  if (m) return pick1([(m[1][0].toUpperCase() + m[1].slice(1)) + ' juga! Ada yang bisa aku bantu? 😊', (m[1][0].toUpperCase() + m[1].slice(1)) + '! Mau ngobrolin apa nih?']);
  return pick1(['Halooo! 👋 Ada yang bisa aku bantu hari ini?', 'Hai hai! 😄 Mau ngobrolin apa nih?', 'Halo juga! Aku siap bantu, tanya aja ya 😁']);
}
function localReply(safe) {
  const t = textOf(safe[safe.length - 1].content).trim();
  if (GREET_RE.test(t)) return greetReply(t);
  // Kata ganti (dia, nya) dipahami lewat riwayat: hanya jika 3 pesan sebelumnya menyebut Rahman.
  const ctxRahman = safe.slice(-4, -1).some(m => /rahman/i.test(textOf(m.content)));
  if (PROJ_RE.test(t) && (/rahman/i.test(t) || (/\b(dia|dy|doi|beliau|ia)\b/i.test(t) && ctxRahman))) return PROJ_REPLY;
  if (CONFIRM_RE.test(t) && !/\bapa(an)?\b/i.test(t) && /myschool|aplikasi|app/i.test(t)) return CONFIRM_REPLY;
  if (CREATOR_RE.test(t)) return CREATOR_REPLY;
  if (MADE_RE.test(t)) return MADE_REPLY;
  if (DEV_RE.test(t)) return DEV_REPLY;
  if (IDENTITY_RE.test(t)) return IDENTITY_REPLY;
  if (POSTER_RE.test(t)) return POSTER_REPLY;
  const prevAI = safe.slice(0, -1).filter(m => m.role === 'assistant').pop();
  const aboutMySchool = prevAI && /myschool/i.test(textOf(prevAI.content));
  if (USE_RE.test(t) && (/myschool|aplikasi|app/i.test(t) || aboutMySchool)) return USE_REPLY;
  return '';
}
async function askNexaDev(safe, styled) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 9000);
  try {
    const r = await fetch(NEXADEV_URL + '?q=' + encodeURIComponent(((styled ? NX_STYLE : '') + buildQuery(safe)).slice(0, 2200)), { signal: ctrl.signal });
    let data = null;
    try { data = await r.json(); } catch (e) {}
    const reply = data && data.status !== false ? data.data?.message : '';
    return { ok: r.ok, status: r.status, data: { choices: [{ message: { content: typeof reply === 'string' ? reply.trim() : '' } }] } };
  } finally { clearTimeout(timer); }
}

// AI 3: AxAI GPT-5 Nano (gratis). GET ?prompt=&system=&apikey= -> { status, result: { text } }. Punya "system", jadi gaya bicara ikut aturan SYSTEM.
const AXAI_URL = 'https://api.axai.my.id/api/ai/gpt-5-nano';
const AXAI_KEY = 'AxAPI';
function axPrompt(safe) {
  const last = textOf(safe[safe.length - 1].content).trim().slice(0, 1500);
  if (safe.length < 2) return last;
  const tr = [];
  for (let i = safe.length - 2; i >= 0 && tr.length < 6; i--) {
    const t = textOf(safe[i].content).trim().slice(0, 300);
    if (t) tr.unshift((safe[i].role === 'assistant' ? 'AI: ' : 'Pengguna: ') + t);
  }
  return tr.length ? ('Riwayat chat:\n' + tr.join('\n') + '\n\nPesan terbaru pengguna (jawab ini, nyambung dengan riwayat): ' + last).slice(0, 2600) : last;
}
async function askAxAI(safe) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  try {
    const u = AXAI_URL + '?prompt=' + encodeURIComponent(axPrompt(safe)) + '&system=' + encodeURIComponent(SYSTEM_SHORT) + '&apikey=' + AXAI_KEY;
    const r = await fetch(u, { signal: ctrl.signal });
    let data = null;
    try { data = await r.json(); } catch (e) {}
    const reply = data && data.status !== false ? data.result?.text : '';
    return { ok: r.ok, status: r.status, data: { choices: [{ message: { content: typeof reply === 'string' ? reply.trim() : '' } }] } };
  } finally { clearTimeout(timer); }
}

// AI 4: DeepSeek (gratis, tanpa API key): GET /ai/deepsek?text=...  -> { status, author, result: "jawaban" }
// API ini hanya menerima satu teks (tanpa system prompt), jadi gaya gaul dititipkan di dalam teks itu sendiri.
const DEEPSEK_URL = 'https://api.nexadev.my.id/ai/deepsek';
const DS_STYLE = "Kamu Chat AI MySchool (buatan RAHMAN.DEV, aplikasi pendamping belajar: jadwal, tugas, catatan, kalender, pengingat, kalkulator, musik, poster lagu, Chat AI). Ikuti gaya bahasa pengguna (gaul->gaul, formal->formal; paham singkatan, slang, typo, kata ganti; Rahman = developer RAHMAN.DEV pembuat MySchool dan berbagai website/aplikasi; jangan beri motivasi kalau tidak diminta; jangan mengaku AI lain). Kalau pengguna gaul, jawab pakai bahasa Indonesia gaul santai dan ramah (aku-kamu, dong, banget, nggak, bisa kok, iyaa), jangan baku kalau pengguna santai, jangan buka dengan \"Tentu, saya akan membantu\". Singkat, sesuai pertanyaan, isi tetap benar, jangan mengarang fitur MySchool.";
function dsPrompt(safe) {
  const last = textOf(safe[safe.length - 1].content).trim().slice(0, 1200);
  const tr = [];
  for (let i = safe.length - 2; i >= 0 && tr.length < 4; i--) {
    const t = textOf(safe[i].content).trim().slice(0, i === safe.length - 2 ? 300 : 180);
    if (t) tr.unshift((safe[i].role === 'assistant' ? 'AI: ' : 'Pengguna: ') + t);
  }
  const hist = tr.length ? ('Riwayat chat:\n' + tr.join('\n') + '\n\n') : '';
  return (DS_STYLE + '\n\n' + hist + 'Pesan pengguna' + (tr.length ? ' (jawab ini, nyambung dengan riwayat)' : '') + ': ' + last).slice(0, 2400);
}
async function askDeepSeek(safe) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const r = await fetch(DEEPSEK_URL + '?text=' + encodeURIComponent(dsPrompt(safe)), { signal: ctrl.signal });
    let data = null;
    try { data = await r.json(); } catch (e) {}
    const reply = data && data.status !== false ? data.result : '';
    return { ok: r.ok, status: r.status, data: { choices: [{ message: { content: typeof reply === 'string' ? reply.trim() : '' } }] } };
  } finally { clearTimeout(timer); }
}

async function ask(url, headers, model, safe) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), hasImage(safe) ? 22000 : 9000);
  try {
  const r = await fetch(url, {
    signal: ctrl.signal,
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify({ model, messages: [{ role: 'system', content: SYSTEM }, ...safe], temperature: 0.7, max_tokens: 1200 })
  });
  let data = null;
  try { data = await r.json(); } catch (e) {}
  return { ok: r.ok, status: r.status, data };
  } finally { clearTimeout(timer); }
}


// ANALISIS GAMBAR (NexaDev imgtopromt): unggah gambar ke hosting sementara -> minta deskripsi -> jadi teks untuk AI mana pun.
async function uploadImg(dataUrl) {
  const m = /^data:([^;,]+);base64,(.+)$/.exec(dataUrl || '');
  if (!m || m[2].length > 6000000) return '';
  const ext = (m[1].split('/')[1] || 'jpg').replace('jpeg', 'jpg').replace(/[^a-z0-9]/gi, '');
  const blob = new Blob([Buffer.from(m[2], 'base64')], { type: m[1] });
  const hosts = [
    async () => { const f = new FormData(); f.append('reqtype', 'fileupload'); f.append('time', '1h'); f.append('fileToUpload', blob, 'img.' + ext);
      const r = await fetch('https://litterbox.catbox.moe/resources/internals/api.php', { method: 'POST', body: f }); const t = (await r.text()).trim(); return /^https:\/\//.test(t) ? t : ''; },
    async () => { const f = new FormData(); f.append('reqtype', 'fileupload'); f.append('fileToUpload', blob, 'img.' + ext);
      const r = await fetch('https://catbox.moe/user/api.php', { method: 'POST', body: f }); const t = (await r.text()).trim(); return /^https:\/\//.test(t) ? t : ''; }
  ];
  for (const h of hosts) { try { const u = await h(); if (u) return u; } catch (e) {} }
  return '';
}
async function describeImg(dataUrl) {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 14000);
  try {
    const url = await uploadImg(dataUrl);
    if (!url) return '';
    const r = await fetch('https://api.nexadev.my.id/ai/imgtopromt?url=' + encodeURIComponent(url), { signal: ctl.signal });
    const j = await r.json().catch(() => null);
    const p = j && j.status && j.data && j.data.prompt;
    return typeof p === 'string' ? p.trim().slice(0, 3000) : '';
  } catch (e) { return ''; } finally { clearTimeout(timer); }
}
// Ganti gambar di pesan TERAKHIR dengan deskripsi teks. Gagal -> biarkan (jalur AI bergambar tetap dipakai).
async function imagesToText(list) {
  const i = list.length - 1, c = list[i] && list[i].content;
  if (!Array.isArray(c)) return list;
  const imgs = c.filter(p => p && p.type === 'image_url' && p.image_url && p.image_url.url).slice(0, 2);
  if (!imgs.length) return list;
  const d = await Promise.all(imgs.map(p => describeImg(p.image_url.url)));
  if (d.some(x => !x)) return list;
  const q = c.filter(p => p && p.type === 'text').map(p => p.text).join('\n');
  const info = d.map((x, k) => 'Gambar ' + (k + 1) + ': ' + x).join('\n');
  const out = list.slice();
  out[i] = { role: 'user', content: 'Pengguna melampirkan gambar. Hasil analisis otomatis gambar tersebut (deskripsi visual):\n' + info + '\n\nJawab pertanyaan pengguna berdasarkan deskripsi gambar itu, seolah kamu melihat gambarnya langsung.\nPertanyaan pengguna: ' + q };
  return out;
}

// PERJELAS GAMBAR (NexaDev remini): gambar dari pengguna -> unggah -> remini -> URL hasil (dikirim ke pengguna + tombol unduh).
const ENH = /(perjelas|jernih|\bhd\b|remini|enhance|upscale|resolusi|buram|blur|pertajam|tajamkan|perbaiki.{0,25}(gambar|foto)|(gambar|foto).{0,25}(jelek|pecah|kabur))/i;
async function enhanceImg(dataUrl) {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 40000);
  try {
    const url = await uploadImg(dataUrl);
    if (!url) return '';
    const r = await fetch('https://api.nexadev.my.id/api/remini?url=' + encodeURIComponent(url), { signal: ctl.signal });
    const j = await r.json().catch(() => null);
    const u = j && j.status && j.data && j.data.url;
    return typeof u === 'string' && /^https:\/\//.test(u) ? u : '';
  } catch (e) { return ''; } finally { clearTimeout(timer); }
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method tidak diizinkan.' });
  try {
    const messages = Array.isArray(req.body?.messages) ? req.body.messages.slice(-16) : [];
    if (!messages.length) return res.status(400).json({ error: 'Pesan masih kosong.' });
    let safe = messages.map(m => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: typeof m.content === 'string' ? m.content.slice(0, 20000) : Array.isArray(m.content) ? m.content.slice(0, 6) : ''
    }));
    const lr = localReply(safe);
    if (lr) return res.status(200).json({ reply: lr });
    const pick = (env, k) => (process.env[env] || (k.startsWith('PASTE') ? '' : k));
    const key = pick('OPENAI_API_KEY', OPENAI_KEY), groq = pick('GROQ_API_KEY', GROQ_KEY), gemini = pick('GEMINI_API_KEY', GEMINI_KEY);
    if (hasImage(safe) && ENH.test(textOf(safe[safe.length - 1].content))) {
      const lastC = safe[safe.length - 1].content;
      const first = lastC.find(p => p && p.type === 'image_url' && p.image_url && p.image_url.url);
      const out = first ? await enhanceImg(first.image_url.url) : '';
      if (out) return res.status(200).json({ reply: 'Nih, gambarnya udah aku perjelas ✨ Ketuk tombol Unduh di bawah gambar buat nyimpen ya.', images: [out] });
      return res.status(502).json({ error: 'Gagal memperjelas gambar (server gambar sibuk). Coba kirim ulang sebentar lagi.' });
    }
    if (hasImage(safe)) safe = await imagesToText(safe);
    const img = hasImage(safe);
    // Mode AI pilihan pengguna (ganti ai mode chatgpt/deepseek/nano). Bila AI pilihan gagal, jatuh ke mode otomatis.
    const mode = ['chatgpt', 'deepseek', 'nano'].includes(req.body?.mode) ? req.body.mode : '';
    if (mode && !(img && mode !== 'chatgpt')) {
      try {
        const out = mode === 'deepseek' ? await askDeepSeek(safe)
          : mode === 'nano' ? await askAxAI(safe)
          : key ? await ask('https://api.openai.com/v1/chat/completions', { Authorization: `Bearer ${key}` }, 'gpt-4o-mini', safe)
          : img ? null : await askNexaDev(safe, true);
        const r = out && out.data?.choices?.[0]?.message?.content;
        if (out && out.ok && r) return res.status(200).json({ reply: r });
      } catch (e) {}
    }
    const run = async (fn) => {
      const out = await fn();
      const reply = out.data?.choices?.[0]?.message?.content;
      if (out.ok && reply) return reply;
      const e = new Error('kosong'); e.out = out; throw e;
    };
    // Tahap 1: AI ber-key (cepat & akurat), dicoba bersamaan. Tahap 2: AI gratis tanpa key, hanya bila tahap 1 tidak ada/gagal.
    const tier1 = [];
    if (groq && !img) tier1.push(run(() => ask('https://api.groq.com/openai/v1/chat/completions', { Authorization: `Bearer ${groq}` }, process.env.GROQ_MODEL || 'llama-3.3-70b-versatile', safe)));
    if (gemini) tier1.push(run(() => ask('https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', { Authorization: `Bearer ${gemini}` }, process.env.GEMINI_MODEL || 'gemini-2.5-flash', safe)));
    if (key) tier1.push(run(() => ask('https://api.openai.com/v1/chat/completions', { Authorization: `Bearer ${key}` }, 'gpt-4o-mini', safe)));
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const later = (fn, ms) => run(async () => { await wait(ms); return fn(); });
    // Tanpa key: 4 AI gratis. AxAI GPT-5 Nano & Pollinations jalan bersamaan, DeepSeek menyusul (+3 dtk), NexaDev cadangan terakhir (+6 dtk). Jawaban pertama yang valid dipakai.
    const tier2 = () => {
      const j = [];
      if (!img) j.push(run(() => askAxAI(safe)));
      j.push(later(() => ask('https://text.pollinations.ai/openai', {}, 'openai', safe), img ? 0 : 1500));
      if (!img) j.push(later(() => askNexaDev(safe), 6000));
      if (!img) j.push(later(() => askDeepSeek(safe), 3000));
      return j;
    };
    const jobs = tier1.length ? tier1 : tier2();
    try {
      let reply;
      try { reply = await Promise.any(jobs); }
      catch (e1) { if (!tier1.length) throw e1; reply = await Promise.any(tier2()); }
      return res.status(200).json({ reply });
    } catch (e) {
      const last = e && e.errors ? e.errors.map(x => x && x.out).filter(Boolean).pop() : null;
      return res.status(502).json({ error: last?.data?.error?.message || 'Layanan AI gratis sedang sibuk. Coba lagi sebentar lagi.' });
    }
  } catch (e) {
    return res.status(500).json({ error: 'Terjadi kesalahan saat menghubungi layanan AI.' });
  }
};
