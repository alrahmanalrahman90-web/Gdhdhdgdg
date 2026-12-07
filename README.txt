MySchool - Paket Hosting Vercel

ISI PAKET
- index.html : aplikasi MySchool
- api/spotify.js : fungsi Vercel, proxy Spotify: putar (NexaDev spotify v2, cadangan IROHA), impor playlist (NexaDev spotifypl), cari lagu (IROHA)
- api/img.js : proxy sampul (untuk kartu lagu gambar/video)
- api/lyrics.js : fungsi Vercel untuk lirik (LRCLIB dkk.)
- vercel.json : konfigurasi Vercel

CARA DEPLOY
1. Ekstrak ZIP ini dan unggah isinya ke Vercel (Framework Preset: Other, tanpa Build Command, Output Directory: ./).
2. Buka URL HTTPS yang diberikan Vercel. Tanpa API key / environment variable.

MUSIK (SPOTIFY)
- UPDATE NexaDev: action=download kini memakai https://api.nexadev.my.id/api/spotify (audio penuh dari data.url, cuplikan 'preview' tidak dipakai), otomatis cadangan ke IROHA bila gagal. action=playlist (baru) memakai /api/spotifypl: judul, artis, album, durasi, dan sampul tiap lagu langsung terisi (tanpa pencocokan ulang), awalan "Artis - " pada judul dibuang. Jika API playlist gagal, impor kembali membaca halaman embed Spotify seperti sebelumnya. Pencarian tetap lewat IROHA (NexaDev tidak punya endpoint cari).
- Sumber musik sekarang Spotify lewat IROHA API (https://api.iroha-api.web.id/docs). Semua permintaan lewat /api/spotify (menghindari CORS, memvalidasi input, menormalkan respons).
- Cari musik: action=search. Hasil dipisah Original / DJ / Remix / Cover, tanpa duplikat; judul persis dan nama artis diprioritaskan. Judul, artis, album, durasi, dan sampul diambil dari Spotify.
- Putar: action=download mengembalikan URL audio, diputar lewat <audio> sebagai audio penuh (tanpa video). Jika URL tidak bisa dimuat/diputar browser, atau audio hanya cuplikan (<60% durasi lagu), otomatis dipakai pemutar Spotify resmi (embed) + tombol "Buka di Spotify". Lirik hanya untuk pemutaran audio langsung.
- Tambah lagu (menu Tambah dari Spotify): tempel tautan lagu/album/playlist Spotify, atau ketik judul. Playlist/album dibaca dari halaman embed Spotify (lewat proxy CORS publik, bisa diganti di "Lanjutan").
- Data lama aman: lagu, playlist, favorit, dan pengaturan yang sudah tersimpan tidak dihapus. Lagu lama (dari YouTube) dicocokkan otomatis ke Spotify di latar belakang (judul + artis + versi + durasi harus cocok; jika tidak ketemu tampil pesan dan lagu tidak diganti lagu lain). Judul, artis, favorit, dan playlist tetap; sampul diganti sampul Spotify.
- YouTube IFrame API, pencarian YouTube, server Piped, dan mode Video sudah dihapus. File /api/search dan /api/video tidak dipakai lagi.
- Batasan: URL audio berasal dari layanan pihak ketiga (IROHA API); ketersediaan dan masa berlaku URL tidak dijamin. Periksa syarat layanan Spotify/IROHA bila dipakai komersial. File MP3/M4A dari HP tetap diputar lokal.

LIRIK TERSINKRON
- Di layar pemutar, geser sampul album ke samping untuk membuka lirik; geser lagi untuk kembali ke sampul. Saat pemutar dibuka, yang tampil selalu sampul.
- Lirik bertimestamp (format LRC) diambil dari LRCLIB (lrclib.net, gratis, tanpa API key) lewat /api/lyrics (fungsi Vercel), dengan cadangan langsung ke LRCLIB. Judul, artis, dan durasi dicocokkan; bila tidak cocok atau tidak ada, tampil "Lirik belum tersedia". Tidak ada lirik yang dikarang.
- Baris aktif ikut posisi lagu (au.currentTime), jadi tetap sinkron saat maju/mundur. Ketuk satu baris untuk melompat ke bagian itu. Geser lirik naik/turun secara manual memunculkan tombol "Sinkron ulang".
- Lagu dari Spotify embed tidak mendukung lirik (tidak ada posisi waktu).

VIDEO MUSIK & SAMPUL PER LAGU
- /api/video (fungsi Vercel) mencari video YouTube di sisi server, lalu aplikasi memilih video musik asli berdasarkan judul + artis + durasi (kanal Topic/Topik, lirik, audio, remix, live dibuang) dan memeriksa video boleh disematkan. Jika video musik asli tidak ada, mode Video menampilkan pesan "Video musik asli tidak ditemukan", bukan gambar.
- Sampul tiap lagu diambil dari video lagu itu sendiri sehingga berbeda per lagu. Seluruh koleksi dicocokkan ulang otomatis di latar belakang sekali setelah update ini.

LIRIK (lanjutan)
- Lirik, urutan sumber: (1) LRCLIB bertimestamp, (2) LRCLIB lirik biasa, (3) lyrics.ovh lirik biasa (lewat /api/lyrics?e=ovh). Lirik biasa ditampilkan apa adanya dengan keterangan "tanpa sinkronisasi waktu"; tidak ada sinkronisasi palsu. Judul harus persis sama, artis harus cocok, durasi dicek; lagu versi DJ/remix/cover/live tidak memakai lirik biasa dari versi lain.
- Better Lyrics (sumber lirik TERAKHIR, bertimestamp): lewat /api/lyrics?e=bl ke lyrics-api.boidu.dev (GET /getLyrics?s=&a=&d=), respons TTML diurai di aplikasi (lyTtml). Terjemahan/transliterasi/vokal latar dibuang. API ini tidak mengirim judul/artis, jadi hasilnya diterima hanya bila durasi lirik masuk akal terhadap durasi lagu (>=35% dan <= durasi+3 dtk) dan minimal 4 baris; versi DJ/remix/cover tidak memakainya. Label "Sumber: Better Lyrics" tampil kecil di pojok kiri bawah lirik.
  PERHATIAN: skema respons Better Lyrics belum bisa diuji dari sandbox (parser menerima TTML mentah atau JSON yang memuat string TTML). Layanan ini dibuat untuk ekstensi Better Lyrics; pembuatnya menyatakan sebagian endpoint sengaja dibatasi agar tidak disalahgunakan, dan sumber datanya diduga berformat Apple Music TTML, sehingga lisensi lirik tidak jelas. API ber-lisensi GPL v3 (atribusi: Better Lyrics / Boidushya, github.com/better-lyrics/api). Gunakan atas tanggung jawab sendiri, terutama bila aplikasi dipakai komersial. Untuk mematikan: hapus blok "cadangan TERAKHIR" di lyFind() (index.html).


CHAT AI (FITUR BARU)
- Menu Pengaturan sekarang memiliki Chat AI. Tampilan chat memiliki kolom pesan dan tombol + untuk Kamera, Foto, dan File.
- Foto dapat dikirim sebagai lampiran gambar. File teks (TXT/MD/CSV/JSON) ikut dikirim sebagai teks; format lain dilampirkan namanya tetapi belum diekstrak otomatis.
- Chat AI: tanpa OPENAI_API_KEY memakai layanan gratis Pollinations (tanpa key). Jika OPENAI_API_KEY dipasang di Vercel, OpenAI dipakai lebih dulu.
- Endpoint server: /api/chat (model gpt-4o-mini). API key disimpan di server dan tidak ditanam di HTML. Perhatikan biaya pemakaian API sesuai akun penyedia.

PERBAIKAN CHAT AI (LAMPIRAN & SUARA)
- Lampiran file di Chat AI kini tampil sebagai kartu (kotak) berukuran sama dengan pratinjau foto: label jenis file (ZIP, HTML, PDF, dst.) di dalam kotak, nama file di bawahnya, dan tombol X bulat di pojok kanan atas. Kartu yang sama dipakai di gelembung pesan terkirim.
- Tombol "Dengarkan" tidak lagi memakai suara Google bawaan browser. Suara dibuat lewat /api/tts (api/tts.js) memakai suara perempuan OpenAI (default "coral", cadangan "nova"), memakai OPENAI_API_KEY yang sama dengan Chat AI. Opsional: environment variable TTS_VOICE untuk mengganti suara (mis. nova, shimmer).
- Ketuk "Berhenti" untuk menghentikan suara. Suara juga otomatis berhenti saat keluar dari halaman Chat AI, memulai chat baru, mengirim pesan baru, atau menutup halaman.
- Suara: tanpa OPENAI_API_KEY memakai suara neural Microsoft perempuan Indonesia (id-ID-GadisNeural, opsional EDGE_VOICE); butuh deploy Vercel (npm install ws otomatis). Bila server gagal/dibuka lokal, otomatis pakai suara perangkat.


TAMBAHAN AI CHAT (NEXADEV)
- /api/chat kini memakai NexaDev ChatGPT Pro (GET https://api.nexadev.my.id/ai/chatgptpro?q=...) sebagai sumber jawaban pertama untuk pesan teks, tanpa API key. Riwayat chat digabung ke satu pertanyaan (maks ~3000 karakter).
- Pesan yang berisi foto tidak lewat NexaDev (hanya menerima teks); otomatis memakai OpenAI/Pollinations. Jika NexaDev gagal/timeout, otomatis lanjut ke OpenAI lalu Pollinations.
- Chat AI juga langsung dari index.html: pesan teks memanggil NexaDev dari browser (jalan walau index.html dibuka sebagai file tunggal, tanpa Vercel). Jika gagal atau ada foto, lanjut ke /api/chat (butuh Vercel).
- AI dari tools.html (ChatGPT Pro NexaDev, /ai/chatgptpro) dipindahkan ke Chat AI: panggilan langsung dari browser; jika diblokir CORS otomatis lewat proxy CORS (corsproxy.io, allorigins, codetabs, thingproxy, cors.eu.org) seperti di tools.html; rute yang berhasil diingat. Parser jawaban sama dengan tools.html (data.message/text/answer/result).


CHAT AI (AGAR LANGSUNG CEPAT & NYAMBUNG)
- AI gratis tanpa key (Pollinations/NexaDev) lambat dan sering ngawur. Untuk jawaban cepat (1-2 detik) dan tepat, pasang SATU key gratis (tanpa kartu kredit):
  1) Groq   : https://console.groq.com/keys  -> Create API Key. Di Vercel: Settings > Environment Variables > GROQ_API_KEY.
  2) Gemini : https://aistudio.google.com/apikey  -> Create API key. Di Vercel: GEMINI_API_KEY (bisa membaca gambar).
  Atau tempel key langsung di api/chat.js (GROQ_KEY / GEMINI_KEY). Lalu Redeploy.
- Tanpa key, aplikasi tetap memakai AI gratis sebagai cadangan (kualitas bisa kurang).
- Sapaan (halo, hai, selamat pagi, dll.) dibalas langsung tanpa menunggu AI.

- AI gratis ke-3: AxAI GPT-5 Nano (api.axai.my.id), ikut aturan gaya gaul karena mendukung system prompt. Urutan tanpa key: AxAI + Pollinations bersamaan, NexaDev cadangan.


AI KE-4 (DEEPSEEK) & SUARA GAUL
- Ditambah AI gratis ke-4: DeepSeek lewat NexaDev (GET https://api.nexadev.my.id/ai/deepsek?text=... -> { status, author, result }). Tanpa API key.
- API ini tidak punya system prompt, jadi gaya bahasa Indonesia gaul + riwayat chat singkat disisipkan ke dalam teks (text). Pesan berisi foto tidak memakai DeepSeek.
- Urutan tanpa key (api/chat.js): AxAI GPT-5 Nano + Pollinations bersamaan, DeepSeek menyusul (+3 detik), NexaDev cadangan terakhir (+6 detik). Jawaban pertama yang valid dipakai; pengguna hanya melihat satu jawaban.
- Jalur langsung dari browser (index.html) kini: AxAI -> Pollinations -> DeepSeek -> NexaDev.
- Suara jawaban AI (api/tts.js): teks gaul dibersihkan sebelum dibacakan (emoji dibuang, "wkwk" dibaca "hehehe", btw/yg/gk/udh dll. dilafalkan wajar), tempo +5%.


FOTO DI CHAT AI (1 FILE ZIP, TANPA ENV VERCEL)
- Foto sudah otomatis dikecilkan di HP (maks 1280px, JPEG) sebelum dikirim, supaya tidak melewati batas 4,5 MB request Vercel. Timeout AI untuk pesan berisi foto dinaikkan jadi 22 detik (teks tetap 9 detik).
- Pesan berisi foto hanya dijawab AI yang bisa membaca gambar: Gemini / OpenAI (bila key ditempel di api/chat.js) atau Pollinations (tanpa key). DeepSeek, NexaDev, AxAI hanya teks.
- Tanpa Environment Variable: tempel key langsung di api/chat.js pada GEMINI_KEY (atau GROQ_KEY / OPENAI_KEY), lalu commit ke GitHub. Vercel otomatis deploy ulang.
- PERINGATAN: key di dalam file ikut tersimpan di GitHub. Pakai repo PRIVATE. Di repo publik, key bisa dicuri atau otomatis dinonaktifkan oleh penyedia.


PERBAIKAN 3 DES 2026
- Putar lagu lebih cepat: /api/spotify download kini memakai NexaDev dan IROHA bersamaan (yang pertama berhasil dipakai).
- Cari lagu: hanya Spotify (iTunes dihapus); hasil harus memuat semua kata kunci di judul/artis/album, jadi lagu luar yang tidak nyambung tidak muncul.
- Poster GAMBAR: tanpa lirik (gaya Lirik disembunyikan). Poster VIDEO: suara wajib ada (jika audio gagal diambil, muncul pesan, bukan video bisu) dan lirik mengikuti jam audio.
- "Gambar sampul" > Foto saya: yang diganti sampul (kotak), latar tetap dari sampul lagu.
- Ekualiser/gaya suara: audio lewat /api/audio (same-origin, mendukung Range) sehingga efek bisa memproses suara tanpa mengunduh seluruh lagu.
- Volume: touch-action none, step halus, isi slider ikut bergeser di menu titik tiga.
- Lirik di pemutar diperkecil (satu baris di atas durasi boleh 2 baris).


--- v13 (radio, impor playlist, alamat server) / v12: Mesin musik ala Auvalys ---
Pencarian & putar lagu kini lewat YouTube Music (api/ytm.js: klien WEB_REMIX + IOS_PRODUCER/ANDROID_VR). Jika audio YouTube gagal, otomatis dialihkan ke jalur Spotify lama. Tanpa API key; cukup deploy ulang ke Vercel.


--- v14 (Beranda mood) ---
Tab Home Musik kini punya pilihan suasana ala Auvalys: Galau, Santai, Semangat, Rohani, Campursari, Dangdut, Koplo. Lagu dimuat lewat pencarian yang sama (YouTube Music, cadangan Spotify), tanpa API key baru. Ketuk lagu untuk memutar, atau "Putar semua" untuk membuat playlist suasana.


--- v15 (tema Auvalys) ---
Menu Musik memakai tema Auvalys sebagai bawaan (warna, font, chip, mini player bulat). Lagu bawaan lama (Satu atau Dua, Goyang Dumang, Mutiara, Not You, Kewer Kewer, Keong Racun) dihapus otomatis dari semua tipe saat aplikasi dibuka. Musik hanya berfungsi lewat alamat Vercel (https), bukan file lokal.


--- v16 ---
Warna menu Musik ikut tema MySchool. "Pilih suasana" diganti rak lagu di Home (Lagu populer, Pop Indonesia terbaru, Galau, Santai, Dangdut & Koplo, Semangat, Rohani, Campursari). Sheet "Tambah musik" didesain ulang. Logo musik di header.
