<div align="center">
  <img src="public/assets/logo-ms-dragon.png" alt="Logo Massbim Dev Lab" width="88" />
  <h1>dev-lab — Massbim Dev Lab</h1>
  <p>
    <strong>Laboratorium pembelajaran REST API, HTTP, keamanan OWASP API, dan keandalan produksi interaktif berbahasa Indonesia.</strong>
  </p>
  <p>
    <a href="https://lab.massbim.my.id">Website Resmi</a> •
    <a href="catatan/PRD_v2.md">Arsip PRD v2.0</a> •
    <a href="CONTRIBUTING.md">Panduan Kontribusi</a>
  </p>
  <br />
  <img src="docs/assets/dev-lab-preview.gif" alt="Pratinjau Interaktif Massbim Dev Lab (Daylight Studio, Midnight Lab Workbench, Webhook Simulator, dan Peta Track 1)" width="880" />
</div>

---

## Ringkasan Proyek

**Massbim Dev Lab** (`lab.massbim.my.id`) dirancang agar developer Indonesia dapat belajar cara kerja API secara *hands-on* langsung di peramban—tanpa perlu repot instalasi Postman, setup backend lokal, atau login terlebih dahulu pada Rilis 1.

Seluruh studi kasus memakai skenario nyata di ekosistem lokal: **Kasir Warung Digital (POS)**, **Pembayaran QRIS & Virtual Account**, **Pelacakan Resi Logistik**, hingga **Antrean Klinik Digital**.

### Sorotan Fitur Rilis 1 (`v2.0.0`)

- **Track 1 — REST API & HTTP Lab (8 Bab / 33 langkah: 6 fondasi + 27 misi):**
  - **Bab 1 (6 Fondasi Visual + Micro-Drill):** Perjalanan DNS/TLS/HTTP, penamaan resource REST, larangan PII di URL, Headers vs Body, JSON & ISO 8601 WIB, serta Status Code & RFC 9457.
  - **Bab 2–8 (27 Misi Praktik Berjenjang):** Dari `GET` dasar, *Field Mask*, *Offset vs Cursor Pagination*, `POST`/`PATCH`/`DELETE`, `202 Accepted` *polling*, konflik *state* `409 Conflict`, `Bearer Token` & `Refresh Flow`, *OpenAPI* & *CORS Preflight*, audit **OWASP API Top 10** (*BOLA/IDOR*, *Broken Function Auth*, *Mass Assignment*), keandalan ala Stripe (`ETag 304`, `429 Rate Limit`, `Idempotency-Key`, *Webhook signature + anti-replay + idempotensi*), hingga **2 Misi Capstone Incident Debugging**—seluruhnya didefinisikan sebagai data JSON di `content/rest-api/missions/*.json` dengan penilaian berbasis jejak langkah.
- **Request Workbench & Stateful Virtual Router:**
  - Mendukung 6 HTTP Method (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS`), interpolasi variabel `{{base_url}}`, generator kode 4 bahasa (`cURL`, `fetch`, `Axios`, `Python`), *timing waterfall*, serta *Anti-SSRF* dan *Anti-Prototype Pollution*.
- **Free Sandbox & Webhook Simulator:**
  - Eksperimen bebas lintas skema (*UMKM POS*, *QRIS Payment*, *Logistics Resi*) plus simulator pengiriman webhook dan verifikasi `HMAC-SHA256` dengan proteksi *replay* 300 detik.
- **Knowledge Hub & Blog Interaktif:**
  - 8 artikel pendamping berformat 3 kolom dengan tombol **"Coba Request Ini di Lab"** (tautan *deep-link* payload `lz-string`), *Quick Concept Check*, glosarium interaktif, umpan **RSS 2.0** (`/blog/rss.xml`) + **Sitemap XML** lengkap, dan integrasi **Giscus** (GitHub Discussions) lengkap dengan *fallback* rapi.
- **Dunia Kodepolis, Maskot Ping & Alur Mulai Ramah:**
  - 8 bab memiliki kawasan suasana **Kodepolis** (*Gerbang Kodepolis* sampai *Puncak Observatorium*), pendamping vektor **Ping** dengan tagline *"Praktik dulu, paham kemudian"*, sapaan ramah *"kamu"*, simulator hero nyata berbasis `VirtualRouter`, serta alur pengguna baru (*Baru mulai dari nol* vs *Sudah pernah pakai API* dengan kuis kondisional 5 soal).
- **Privasi, Progres, Pangkat, Target Harian & 10 Lencana (`massbim_lab_v3`):**
  - Progres, XP skala `10/20/30` (+5 percobaan pertama, setengah XP untuk *Isi Contoh*), pangkat berbasis bab tuntas (**Pendatang**–**Arsitek**), *streak* harian lokal (maks 2 *Streak Freeze*), target harian opsional 3 tingkat (*Santai 1* / *Rutin 2* / *Fokus 3*), 10 lencana kemahiran & temuan, riwayat 25 request terakhir, dan variabel disimpan lokal di browser serta dapat diekspor/diimpor sebagai berkas cadangan JSON tervalidasi **Zod**.
- **Tema Otomatis Perangkat & Pengalih 3 Mode:**
  - **Daylight Studio** dan **Midnight Lab** otomatis mengikuti preferensi sistem (`prefers-color-scheme`) lewat skrip eksternal `/theme-init.js` patuh CSP, lengkap dengan pengalih 3 mode (`Sistem` / `Daylight` / `Midnight`) dan pencarian instan `Ctrl + K`.

---

## Teknologi Utama

- **Frontend:** React 19, TypeScript, React Router v7, Vite 8
- **Styling & Ikon:** Tailwind CSS v4, Lucide React
- **Validasi & Utilitas:** Zod, `lz-string`, Web Crypto API (HMAC-SHA256)

---

## Menjalankan Secara Lokal

Prasyarat: **Node.js 22** (mengacu pada `.nvmrc`) dan **npm**.

```bash
# 1. Kloning repositori
git clone https://github.com/bimofakot/dev-lab.git
cd dev-lab

# 2. Instal dependensi
npm install

# 3. (Opsional) Salin konfigurasi hanya jika ingin mengaktifkan komentar Giscus
cp .env.example .env

# 4. Jalankan server pengembangan (port 3000)
npm run dev
```

Skrip verifikasi dan pengujian yang tersedia:

```bash
npm run lint    # Pemeriksaan TypeScript (tsc --noEmit)
npm run build   # Build produksi Vite ke folder dist/
npm test        # Menjalankan tes otomatis Vitest (validasi data & penilaian misi)
```

### Alur Pengembangan & Rilis (`main` → PR → `production`)

- **`main`** adalah *branch* utama tempat pengembangan harian berlangsung dan menghasilkan *preview deployment* di Cloudflare Pages.
- **`production`** adalah *branch* produksi yang melayani `lab.massbim.my.id`. Perubahan hanya masuk melalui Pull Request dari `main` ke `production` setelah seluruh pemeriksaan CI (`npm run lint`, `npm run build`, `npm test`) lulus, tanpa *force push*.

---

## Struktur Direktori Inti

```text
├── .specify/memory/
│   └── constitution.md          # Aturan tertinggi proyek
├── specs/                       # Spesifikasi, rencana, dan daftar tugas per fitur
├── catatan/
│   ├── PRD_v2.md                # Arsip PRD v2.0 (sumber utama sekarang di Spec Kit)
│   └── catatan-sinkronisasi.md  # Catatan alur kerja & ringkasan perubahan
├── content/
│   └── rest-api/missions/       # 27 definisi misi berbasis JSON (*.json) tervalidasi Zod
├── docs/assets/                 # Aset pratinjau dokumentasi
├── public/                      # Aset statis, logo, _headers, _redirects, sitemap, rss.xml
├── src/
│   ├── components/              # UI primitives, modal (Ctrl+K, Backup), workbench, simulator hero
│   ├── context/                 # LabContext (tema, storage massbim_lab_v3, sandbox virtualState)
│   ├── data/                    # Fondasi Bab 1, skema & pemuat misi JSON, artikel blog, glosarium
│   ├── engine/                  # Virtual Router stateful, grader berbasis data, jejak langkah (trail)
│   ├── pages/                   # Landing, Track, Mission, Sandbox, Blog, Support & 404
│   └── utils/                   # Keamanan (Anti-Prototype Pollution, HMAC, lz-string) & storage
├── tests/                       # Tes otomatis Vitest (skema, grader, trail, router, & 27 misi)
└── .env.example                 # Template variabel lingkungan opsional
```

---

## Peta Jalan Rilis

- **Rilis 1 (Aktif — `v2.0.0`):** Core Lab, Track 1 (8 Bab / 33 langkah: 6 fondasi + 27 misi), Request Workbench, Sandbox & Webhook Simulator, Blog Interaktif, `Ctrl + K`, dan Cadangan JSON lokal.
- **Rilis 2 (Berikutnya):** Sinkronisasi awan (Cloudflare Workers + D1), Google & GitHub OAuth, Spaced Repetition (*Asah Ingatan 3 Menit*), Sertifikat verifikabel `/verify/:certificateCode`, serta kepatuhan penuh UU PDP.
- **Rilis 3 (Jangka Menengah):** Ekspansi materi berikutnya yaitu **SQL, lalu Git** (SQL WASM dan *Git & Terminal Workflow*), sementara **Linux CLI** masih berstatus *belum diputuskan*; selain itu mencakup Web Security/TypeScript, mode kohort kelas, serta studio pembuat misi komunitas.

---

## Lisensi Ganda (Dual Licensing)

- **Kode Sumber Aplikasi & Simulator Engine:** Lisensi **[MIT](LICENSE)**.
- **Materi Kurikulum, Studi Kasus & Artikel Blog:** Lisensi **[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)**.

Dibangun dan dikelola oleh **Bimo Praharbiyanto ([massbim dev](https://lab.massbim.my.id))**.
