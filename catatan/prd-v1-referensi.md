# PRODUCT REQUIREMENT DOCUMENT (PRD)
## Massbim Dev Lab (`lab.massbim.my.id`)

- **Pemilik & Pengelola:** **massbim dev** (Monogram **MS**, Bimo Praharbiyanto) — ekosistem `massbim.my.id`
- **Mode Perencanaan:** Mode Diri Sendiri (*Solo Builder / Lean & Sharp*)
- **Bahasa Utama:** Narasi & penjelasan menggunakan Bahasa Indonesia yang jelas dan profesional; istilah sistem & teknis menggunakan Bahasa Inggris standar industri (contoh: *Endpoint*, *Payload*, *Header*, *Status Code*, *Query Parameter*, *Path Parameter*, *Bearer Token*, *Rate Limiting*, *Idempotency-Key*, *Webhooks*, *Schema*, *Migration*, *Branch*, *Merge Conflict*, *Foreign Key*)
- **Lisensi Ganda (*Dual-Licensing*):**
  - **Kode Mesin Aplikasi** (`apps/web`, `apps/api`): **MIT License**
  - **Materi Kurikulum & Artikel Edukasi** (`curriculum/`): **CC BY-SA 4.0**

---

## Ringkasan Audit Mendalam & Penyesuaian Arsitektur (Putaran 1–7 + Referensi Industri)

Sebelum masuk ke spesifikasi rinci, berikut adalah seluruh temuan audit dan perbaikan yang disatukan ke dalam dokumen ini agar platform siap dibangun secara tuntas tanpa hambatan teknis atau pengalaman yang terasa kaku:

1. **Mitigasi Batas *Edge Runtime* & Kuota Cloudflare Workers + D1 (`Free Tier`):**
   - Menjaga eksekusi *request path* tetap ringan (inisialisasi konteks *db* & *auth* per *request*, pemisahan konfigurasi CLI migrasi/skema vs *runtime* Worker, penggunaan `ctx.waitUntil` untuk tugas latar belakang yang tepat, serta penjagaan ukuran bundel/efisiensi CPU & memori).
   - Mencegah pemborosan kuota penulisan harian D1 (`100.000 rows written/day`, *reset* `00:00 UTC`, batas ukuran DB & kueri per pemanggilan) dengan mengagregasi telemetri (`curriculum_telemetry`), menggunakan *batching* (`db.batch()`), indeks kolom terarah, serta *edge caching* untuk data publik/sertifikat.
2. **Isolasi *Cross-Origin* yang Selektif (`COOP` / `COEP` vs Giscus & Aset):**
   - Menerapkan isolasi ketat hanya pada rute laboratorium/sandbox/worker yang membutuhkan lingkungan khusus, sedangkan halaman blog/komentar (**Giscus**) dan aset gambar eksternal (WebP via GitHub/CDN) tetap selaras agar tidak terblokir.
3. **Prinsip Materi Universal, Melimpah & Bertingkat Tajam (*Step-by-Step*):**
   - Materi tidak terpusat pada satu contoh tunggal, melainkan *domain-agnostic* dengan rotasi skenario lintas konteks (*e-commerce*, *fintech/payment* seperti *QRIS / Virtual Account*, *booking/ticketing* seperti reservasi jadwal lapangan/kamar, *logistics/tracking* seperti cek tarif ongkir & pelacakan resi, *auth/IAM*, *observability*, dll.).
   - Disusun banyak dan berurutan *step-by-step* dari tingkat paling mudah (*fondasi visual & micro-drill satu konsep*) hingga tingkat tinggi (*validasi & edge cases*, *keamanan/caching/concurrency/rate limit/idempotency*, lalu *investigasi insiden & capstone*).
4. **Pengalaman *Lab* Modern yang Hidup & Berkarakter (Bukan *AI Slop* Generik):**
   - Menggabungkan *engineering visual craft* (*Daylight Studio* `#f8fafc` dengan *dot-grid* & *hairline border* halus serta *Midnight Lab* `#060911` dengan pendaran radial *cyan* terukur, animasi aliran paket/interaksi fungsional, serta `prefers-reduced-motion`) dengan arsitektur kode bersih (*Strict TypeScript*, validasi **Zod**, pemisahan *layer* modular, pengujian **Vitest** & **Playwright**).
   - Menyediakan *preset* skenario dan tombol *Reset / Seed Data* di *workbench* & *sandbox* agar pengguna dapat bereksperimen bebas tanpa takut merusak keadaan latihan.
5. **Penjadwalan *Spaced Repetition* Terstruktur & Integritas Kredensial:**
   - Menambahkan kolom penjadwalan ulasan (`next_review_at`, `review_stage`, `interval_days`) untuk fitur **"Asah Ingatan / Latihan Kilat 3 Menit"**.
   - Mengunci *snapshot* `recipient_name` pada sertifikat terbit, menyediakan verifikasi publik `/verify/:certificateCode`, serta menjaga kompatibilitas progres/sertifikat lama lewat `curriculum_version` dan `deprecated_aliases`.

---

## Tahap 1 — Pra-PRD (Brief, Sitemap & Wireframe Teks)

### 1.1 Website Brief / One-Pager

| Dimensi | Spesifikasi |
| :--- | :--- |
| **Nama & Identitas** | **Massbim Dev Lab** (`lab.massbim.my.id`) oleh **massbim dev** (`MS`, Bimo Praharbiyanto) dalam ekosistem `massbim.my.id`. |
| **Posisi Produk** | *Interactive browser-based engineering lab & technical knowledge hub* untuk melatih konsep sistem backend, API, dan rekayasa perangkat lunak secara langsung tanpa instalasi lokal. |
| **Masalah yang Diselesaikan** | Pembelajar sering terjebak pada bacaan teori pasif atau hambatan *setup* lokal, kurang terbiasa menghadapi skenario produksi nyata, dan belum memiliki bukti praktik yang mudah diverifikasi. |
| **Solusi Utama** | Ruang praktik interaktif 100% di peramban dengan narasi Bahasa Indonesia dan istilah teknis standar industri, studi kasus lokal Indonesia + skenario universal lintas domain, *3-Level Socratic Hints*, *Smart Live Diff*, *Built-In Interactive Blog*, *Spaced Repetition*, dan sertifikat terverifikasi publik. |
| **Target Pengguna** | Pelajar/mahasiswa IT, *career switcher*, *junior/mid developer*, serta kontributor/mentor/dosen komunitas. |
| **Cakupan MVP (Fase 1–3)** | *Landing Hub*, peta *Track 1 (REST API & HTTP Lab)* (8 modul fondasi visual + 6 level / 18 misi bertingkat), *Request Workbench* penuh (*Zero-DB URL Share* terkompresi `lz-string` maks 4 KB, *Anti-SSRF Virtual Router*, *Anti-Prototype Pollution*), *Multi-Schema & Webhook Sandbox*, *Built-In Blog + Reading Drawer*, pencarian `Ctrl + K`, autentikasi terpadu & *Onboarding* 3 langkah, *Union-Merge Sync* ke D1, *Spaced Repetition*, ekspor/hapus data UU PDP, dan sertifikat PDF + verifikasi `/verify/:certificateCode`. |
| **Di Luar Cakupan MVP (Fase 4 / Lanjutan)** | *Track 2–5* (SQL WASM, Git Workflow, Web Security, TypeScript & Async), *Git-Based Visual CMS* + `/studio` internal + *CLI scaffolding* + *CI validation* penuh, *cohort* `/cohort/:code`, serta dasbor `/admin` lanjutan—seluruhnya terpetakan pada Roadmap 4 Fase. |

### 1.2 Sitemap & Hierarki Halaman

- **Halaman Utama & Pembelajaran:**
  - `/` — **Landing Hub** (*Smart Entry State*, *Hero* + simulator mini, *Goal-Based Entry Cards*, *Trust Micro-Copy*, ringkasan *Skill Tree* & artikel pilihan)
  - `/track/:trackSlug` — **Halaman Jalur & Peta Kurikulum** (*8 Foundation Modules* + *Skill Tree* Level 1–6 + prasyarat + akses *Sandbox*)
  - `/track/:trackSlug/mission/:missionSlug` — **Halaman Misi & Request Workbench** (*Split-pane* desktop / *Mobile Tab Switcher* `<768px`, *Multi-Assertion Checklist*, *3-Level Socratic Hints* / *Mini API Spec*, *Request Builder*, *Response & Diff Inspector*, *Reading Drawer*)
  - `/sandbox` (terintegrasi dengan akses *Free Sandbox & Webhook Simulator*) — **Ruang Eksperimen Multi-Skema & Webhook**
- **Artikel & Komunitas:**
  - `/blog` & `/blog/:slug` — **Built-In Interactive Blog** (*3-column layout* di desktop, *TOC* otomatis, `<GlossaryChip/>`, `<QuickConceptCheck/>`, *Last Verified* & peringatan >12 bulan, komentar **Giscus**)
  - `/contributors` — **Halaman Apresiasi Kontributor** (sinkronisasi data saat *build* ke `src/generated/contributors.json`)
  - `/cohort/:code` — **Mode Kelas / Komunitas Ringan** (maksimal 5 kelas aktif per akun)
- **Profil, Sertifikat, Akun & Transparansi:**
  - `/u/:username` — **Profil & Portofolio Publik** (*Publik* / *Privat*, daftar sertifikat, unduh PDF ulang, tautan `/verify/:code`)
  - `/verify/:certificateCode` — **Verifikasi Sertifikat Publik** (*snapshot* nama penerima, detail kelulusan, cetak bersih `@media print`, *Dynamic OG Image*)
  - `/login` & `/onboarding` — **Autentikasi Terpadu** (*Google OAuth*, *GitHub OAuth*, *Magic Link Email*, *Loss Aversion Banner*, pengaman *Open Redirect*) & **Kuesioner Personalisasi 3 Langkah** (dapat di-*skip*)
  - `/settings` & `/settings/contributor` — **Pengaturan Akun (4 Tab)** & **Dasbor Kreator/Kontributor** (*My Submissions*, `/preview/draft/:token`, statistik dampak)
  - `/studio` — **Visual CMS & Mission Builder** (*Live Split-Screen Preview*, sisip komponen, *"Salin JSON Siap Pull Request"*, maks 10 *draft* per akun)
  - `/admin` — **Dasbor Kesehatan Konten, Audit Log & Pemantauan Kuota D1** (khusus *maintainer*)
  - `/changelog`, `/roadmap`, `/status`, `/privacy`, `/terms`, serta `*` (**404 Not Found & 500 Error** interaktif)

### 1.3 Wireframe Teks per Halaman Utama

- **Halaman Utama (`/`):**
  - *Navbar:* Monogram `MS — massbim dev`, tautan navigasi (*Tracks*, *Blog*, *Contributors*, *Sandbox*), tombol pencarian `Ctrl + K`, pengalih tema (*Daylight Studio* / *Midnight Lab*), notifikasi (saat *login*), dan tombol *Masuk* / menu profil.
  - *Contextual Top Strip:* *Interactive Spotlight Bar* (jika `first_visit === true`, tanpa modal *pop-up* pengganggu) atau *Resume Card* 1-klik + kartu **"Asah Ingatan / Latihan Kilat 3 Menit"** (jika ada progres aktif).
  - *Hero:* Proposisi nilai & *Trust Micro-Copy* (*100% Gratis • Tanpa Instalasi di Laptop • Bahasa Indonesia + Istilah Standar Industri*) + simulator paket visual interaktif.
  - *Goal-Based Entry Cards:* Jalur *REST API & HTTP Lab*, *Diagnostic Quick Quiz (5 Soal)* (membuka akses hingga Level 3 jika lulus), dan *Built-In Interactive Blog* (`/blog`), diikuti pratinjau *Skill Tree*, artikel pilihan, dan *Footer* (*UU PDP*, *MIT + CC BY-SA 4.0*, tautan *Changelog/Roadmap/Status* & GitHub).
- **Halaman Misi & Request Workbench (`/track/:trackSlug/mission/:missionSlug`):**
  - *Top Bar:* *Breadcrumb*, XP & pangkat (*Novice Explorer* → *API Architect*), tombol buka *Reading Drawer*, tombol *"Reset Misi Ini ke Kondisi Awal"*, dan tombol *"Laporkan Kendala / Usulkan Perbaikan"*.
  - *Panel Kiri:* Narasi kasus nyata, *Inline Glossary Chips*, *Multi-Assertion Checklist*, dan bantuan bertingkat (*Quick-Fill* di Level 1–2; *3-Level Socratic Hints* di Level 3–4; *Mini API Spec* di Level 5–6).
  - *Panel Kanan Atas (`Request Builder`):* *Method* (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), *Endpoint*, tombol *Kirim* (`Ctrl + Enter`), tab *Params* (sinkron dua arah), *Auth*, *Headers*, *Body (JSON)* dengan validasi *real-time* & *anti-prototype pollution*, serta *Code Snippet* (*cURL*, *JS fetch*, *Axios*, *Python requests*).
  - *Panel Kanan Bawah (`Response & Diff Inspector`):* *Status code*, latensi (`ms`), ukuran respons, tab *Body*, *Headers*, *Waterfall Timing*, *Smart Live Diff*, *Human-Readable Error Explainer*, *Production Takeaway* saat lulus, tombol *"Salin Link Konfigurasi"* (`?payload=...` terkompresi `lz-string`, maks 4 KB), dan *Kartu Pencapaian Siap Bagikan* (`1200x630`).
  - *Mobile (`<768px`):* Tab `[1. Instruksi] | [2. Editor/Request] | [3. Hasil]` dengan indikator titik hijau saat respons baru masuk.
- **Halaman Artikel Blog (`/blog/:slug`):**
  - *Tata Letak 3 Kolom (Desktop):* *TOC* otomatis di kiri; konten MDX (`max-width: 68ch`, `line-height: 1.75`) di tengah dengan `<GlossaryChip/>`, `<QuickConceptCheck/>`, daftar penulis/kolaborator, tanggal terbit, *Last Verified* (peringatan otomatis jika usia >12 bulan), dan diskusi **Giscus**; kartu misi terkait di kanan.

---

## Tahap 2 — Inti PRD

### 2.1 Peran Pengguna & Matriks Hak Akses

| Peran | Aktivasi / Masuk | Hak Akses | Batasan |
| :--- | :--- | :--- | :--- |
| **Guest** | Akses langsung tanpa akun | 8 Modul Fondasi Visual + *Concept Check*, Misi Level 1–2 (6 misi awal), *Free Sandbox* mode dasar (1 skema, tanpa simpan), baca `/blog` & *Reading Drawer*, pencarian `Ctrl + K`, simpan progres lokal (`massbim_lab_v3`) | Tidak dapat membuka Misi Level 3–6, menyimpan *snippet* ke *cloud*, menerbitkan sertifikat, atau membuat *cohort* |
| **Learner** | *Google OAuth*, *GitHub OAuth* (`user:email`), atau *Magic Link Email* via `/login` + `/onboarding` (3 langkah, dapat di-*skip*) | Semua akses *Guest* + Misi Level 3–6, *Sandbox* multi-skema & simpan *snippet*, *Union-Merge Sync* lintas perangkat, *Daily Streak* & *Spaced Repetition* tersinkron, sertifikat PDF + `/verify/:certificateCode`, profil `/u/:username` (*Publik/Privat*), `/settings` (4 tab), join/kelola *cohort* (maks 5 kelas aktif) | Tidak dapat mempublikasikan materi resmi langsung tanpa alur *review* |
| **Contributor** | Aktif via `/settings/contributor` (tautkan GitHub + setujui *DCO* 1-klik) | Semua hak *Learner* + mengajukan *draft* modul/misi/artikel via *Git-based CMS* / `/studio` (maks 10 *draft* per akun) / *CLI* / *PR*, melihat status di *My Submissions* & pratinjau `/preview/draft/:token`, tampil di `/contributors` | Berstatus `draft` / `in review` / `changes requested` hingga disetujui *Maintainer* |
| **Maintainer / Admin** | Akun terverifikasi *Maintainer* (**massbim dev**) | Semua hak *Contributor* + menyetujui/mempublikasikan ke `published`, kelola *feature flags* (`app_config`), memantau kesehatan konten, *audit log*, & kuota D1 di `/admin` | Wajib menjaga integritas *snapshot* sertifikat, keamanan, dan kepatuhan UU PDP |

### 2.2 Spesifikasi Fitur Utama & Alur Pengguna (*Core User Flows*)

1. **Alur Tamu Mencoba Lab hingga *Login* Mengamankan Progres:**
   - Pengunjung baru (`first_visit === true`) memulai dari *Hero* / *Spotlight Bar* atau 8 Modul Fondasi & Misi Level 1–2 → progres disimpan di `massbim_lab_v3` dan disiarkan ke tab lain via `BroadcastChannel` + `storage` event → saat mengakses Level 3–6 atau tombol masuk, *Loss Aversion Banner* menampilkan XP/modul tamu yang siap diamankan → pengguna masuk (*Google*, *GitHub*, atau *Magic Link*) → sistem menjalankan *Deterministic Union-Merge Sync* (`ON CONFLICT DO NOTHING`) dan memverifikasi XP di *server* → jika akun baru, masuk ke `/onboarding` (3 langkah, bisa di-*skip*) lalu melanjutkan belajar.
2. **Alur Eksekusi Misi, *Spaced Repetition* & Sertifikat:**
   - Pengguna mengirim *request* (`Ctrl + Enter`) → *Virtual Router* mengevaluasi di memori *browser* tanpa `fetch()` jaringan sungguhan ke luar → *Multi-Assertion Checklist* & *Smart Live Diff* memperbarui hasil serta memicu `aria-live="polite"` → saat lulus, XP ditambahkan, *Production Takeaway* tampil, dan jadwal *Spaced Repetition* diperbarui untuk *"Asah Ingatan / Latihan Kilat 3 Menit"* → setelah syarat *track* terpenuhi, sertifikat PDF + halaman `/verify/:certificateCode` diterbitkan dengan `recipient_name` terkunci.
3. **Alur *Logout* di Komputer Bersama (*Shared PC / Lab Kampus Logout Hygiene*):**
   - Saat *Logout* ditekan, sesi dicabut, seluruh *key* progres akun aktif di `localStorage` langsung dibersihkan, dan status dikembalikan ke tamu kosong agar progres tidak ter-*merge* ke akun berikutnya di perangkat yang sama.
4. **Alur Kontribusi & Moderasi Konten:**
   - Kontributor menyusun materi via *CLI scaffolding* (`npm run new:article` / `npm run new:mission`), *Git-based Visual CMS* (*Pages CMS* / *Keystatic*), atau `/studio` → mengajukan PR dengan klausul *DCO* → MDX disanitasi (`rehype-sanitize` + *whitelist* komponen) & divalidasi skema Zod di CI → *Maintainer* meninjau dan mempublikasikan (`draft` → `review` → `published`).

### 2.3 Aturan Bisnis & Kasus Tepi (*Edge Cases*)

- **Gerbang Akses Bertahap & *Anti-Spoiler Guardrail*:** Fondasi + Level 1–2 terbuka untuk *Guest*; Level 3–6 untuk akun terdaftar. *Quick-Fill* hanya di Level 1–2; *3-Level Socratic Hints* (1. *Konsep* → 2. *Bagian yang dicek* → 3. *Contoh pola serupa*) di Level 3–4; *Mini API Spec* tanpa *auto-fill* di Level 5–6.
- **Integritas XP, *Account Linking* & Evolusi Kurikulum:** XP dihitung ulang deterministik di *server* dari `item_code` + `solution_proof`. Penautan akun lintas *provider* hanya dilakukan jika `emailVerified === true`. Perubahan misi/slug memakai `curriculum_version` dan `deprecated_aliases` agar progres dan sertifikat lama tetap sah. Minimal 1 metode *login* harus tetap aktif pada akun.
- **Keamanan & Batas Sistem:**
  - *Anti-SSRF Guard:* Dilarang melakukan `fetch()` jaringan sungguhan ke URL eksternal/lokal di simulator; evaluasi berjalan 100% di *Virtual Router* lokal.
  - *Anti-Prototype Pollution:* *Parser* JSON membuang kunci `__proto__`, `constructor`, dan `prototype`.
  - *Open Redirect Guard:* Parameter `?redirect=...` hanya menerima *path* internal berawalan `/`.
  - *Kuota Penyimpanan Lokal:* Riwayat *request* dibatasi maksimal 25 entri, *body* `>50 KB` dipotong, dan data besar dialihkan ke **IndexedDB** untuk mencegah `QuotaExceededError`.
  - *Batas Pelaporan Kendala:* Laporan *in-app* ke *GitHub New Issue* dibatasi maksimal `3x/jam` per pengguna/sesi.
  - *Web Worker Sandbox:* Eksekusi *worker* dibatasi `timeout 2.000 ms` (untuk modul *worker* / *track* lanjutan).

---

## Tahap 3 — Persiapan Teknis (UI Design, Data, Aset & SEO)

### 3.1 Panduan UI Design & Sistem Desain (WCAG 2.1 AA)

- **Tema Ganda:** *Daylight Studio* (`#f8fafc`, *dot-grid canvas*, *hairline border* halus, kontras teks minimum `4.5:1`) dan *Midnight Lab* (`#060911`, pendaran radial *cyan* halus).
- **Tipografi:** *Plus Jakarta Sans* untuk UI, narasi, dan bacaan artikel (`max-width: 68ch`, `line-height: 1.75`); *JetBrains Mono* (`tabular-nums`) untuk angka latensi (`ms`), XP, *status code*, dan blok JSON/kode.
- **Komponen Standar (`src/components/ui/`):** `Button`, `Badge`, `HttpMethodBadge`, `StatusCodePill`, `GlossaryChip`, `Drawer`, `Modal`, `EmptyState`, `SkeletonLoader` (anti-CLS), *Toast Notification* (dengan tombol **Undo 5 detik**), dan `<ErrorBoundary>` terisolasi.
- **Responsivitas & Aksesibilitas:** *Split-pane* & *3-column layout* di layar lebar; *Mobile Tab Switcher* (`<768px`) `[1. Instruksi] | [2. Editor/Request] | [3. Hasil]` dengan indikator titik hijau saat respons baru masuk; *Skip to Content*, *Focus Trap* + `Esc`, `@media (prefers-reduced-motion: reduce)`, `aria-live="polite"`, dan `@media print` untuk sertifikat & artikel blog.

### 3.2 Arsitektur Frontend, Backend & Penyimpanan Data

- **Frontend (`apps/web`):** *Client-side router* (React Router / Wouter) + `public/_redirects` (`/* /index.html 200`), *Route-Level Code Splitting* (`React.lazy` + `<Suspense>`, target bundel awal `<60 kB gzipped`, pemuatan *on-demand* modul berat seperti `sql.js` WASM), dan **PWA** (`vite-plugin-pwa`) untuk belajar *offline* lalu *sync* saat *online*.
- **Penyimpanan Lokal (`massbim_lab_v3` & `IndexedDB`):** Objek berbasis `trackSlug:itemCode` (contoh: `'rest-api:foundation-01'`, `'rest-api:mission-1.1'`) dengan migrasi otomatis satu kali dari format lama, fitur *"Salin Kode Cadangan Progres"*, jadwal *Spaced Repetition* (`next_review_at`, `review_stage`, `interval_days`), sinkronisasi *BroadcastChannel* + `storage` event, dan *Shared PC Logout Hygiene*.
- **Backend (`apps/api` — Hono di Cloudflare Workers):** Struktur modular (`routes/`, `controllers/`, `services/`, `db/`, `middlewares/`, `utils/`), validasi **Zod**, *Hono RPC*, CORS dinamis (`lab.massbim.my.id`, `localhost:5173`, `*.massbim-lab.pages.dev`), *Feature Flags* (`app_config`), *Cloudflare Turnstile & Rate Limiting*, serta *Security Headers* (`public/_headers`).
- **Otentikasi & Database (`Better Auth` + `Cloudflare D1` + `Drizzle ORM` — `drizzle-orm/sqlite-core`):**
  - Mendukung *GitHub OAuth*, *Google OAuth*, dan *Magic Link Email* (via *Resend* / *Cloudflare Email Workers*) dengan *trusted email account linking* (`emailVerified: true`) dan *Global Session Revocation*.
  - Relasi dengan `ON DELETE CASCADE` untuk data pengguna:
    1. `users` (`id`, `email`, `username`, `display_name`, `avatar_url`, `github_username`, `role`, `is_public_profile`, `preferences_json`, `created_at`)
    2. `user_onboarding_profiles` (`user_id`, `current_role`, `learning_goal`, `interested_tracks_json`, `referral_source`, `completed_at`)
    3. `accounts` & `sessions` (dikelola **Better Auth**)
    4. `user_progress` (`id`, `user_id`, `track_slug`, `item_code`, `xp_earned`, `next_review_at`, `review_stage`, `interval_days`, `completed_at` — `UNIQUE(user_id, track_slug, item_code)`)
    5. `user_saved_snippets` (`id`, `user_id`, `track_slug`, `title`, `request_json`, `updated_at`)
    6. `certificates` (`id`, `certificate_code`, `user_id`, `track_slug`, `recipient_name` [*immutable snapshot*], `total_xp`, `issued_at`)
    7. `cohorts` & `cohort_members` (maks 5 kelas aktif per akun)
    8. `curriculum_telemetry` (agregat anonim per misi untuk menghemat kuota tulis D1)
    - Ditambah tabel operasional/konfigurasi: `app_config` dan `admin_audit_logs`.
- **Operasional, UU PDP & Backup:**
  - *Endpoint* utama: `GET /api/me`, `PATCH /api/me/preferences`, `POST /api/me/progress/sync` (*deterministic union-merge* dengan `ON CONFLICT DO NOTHING` & verifikasi XP di *server*), `GET/POST/DELETE /api/me/snippets`, `GET/DELETE /api/me/sessions`, `GET /api/me/export` (UU PDP), `DELETE /api/me` (UU PDP), serta rute verifikasi sertifikat ter-cache di *Cloudflare Cache API* (`max-age=86400`).
  - *Backup Mingguan Otomatis D1* via *GitHub Actions Cron Job* (`wrangler d1 export --remote`) dan analitik **Cloudflare Web Analytics** (tanpa *cookie*).

### 3.3 Kurikulum Multi-Track, Aset WebP & SEO

- **Track 1 — REST API & HTTP Lab (Prioritas Utama):**
  - *Bab 1 (8 Modul Fondasi Visual + Concept Check):* Arsitektur Client–API–Database, Siklus Request & Response, Anatomi JSON, Endpoint / Path Param / Query Param, HTTP Methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), Bedah Pesan HTTP, Kamus HTTP Status Code (`2xx`, `3xx`, `4xx`, `5xx`), dan REST API vs Webhooks.
  - *Bab 2 (6 Level / 18 Misi Praktik — Studi Kasus Lokal Indonesia & Pola Universal):*
    - *Level 1 (Explorer):* Dasar `GET`, *Path Parameter*, dan penanganan `404 Not Found`.
    - *Level 2 (Navigator):* *Query Parameter*, *multi-filter & sorting*, serta *pagination* (`page`, `limit`).
    - *Level 3 (Builder):* `POST` (`201 Created` & validasi `400`/`422`), `PATCH` vs `PUT`, dan `DELETE`.
    - *Level 4 (Security Specialist):* `X-API-Key`, *chained login* + `Authorization: Bearer <token>` (`401`), dan `403 Forbidden` vs `401 Unauthorized`.
    - *Level 5 (Performance & Caching):* *Content Negotiation* (`415`), `ETag` / `If-None-Match` (`304 Not Modified`), dan *API Versioning* (`/v1` vs `/v2`, `410 Gone`).
    - *Level 6 (Principal Architect):* *Rate Limiting* (`429` & `Retry-After`), `Idempotency-Key`, dan *Capstone Incident Debugging*.
  - *Bab 3:* *Multi-Schema Free Sandbox + Webhook Simulator* + sertifikat PDF berlogo **MS — massbim dev**.
- **Track Masa Depan (Modular Multi-Track):** *Track 2* (SQL & Database Lab — `sql.js` / SQLite WASM di *Web Worker*), *Track 3* (Git & Terminal Workflow Lab — *Virtual File System* & *Commit Graph*), *Track 4* (Web Security & Forensics Lab — *Headers*, *CORS*, *CSP*, audit celah umum), dan *Track 5* (Modern TypeScript & Async Lab — *Promise*, `async/await`, `fetch`, *Type Safety* di *Web Worker*).
- **Aset WebP, Dynamic OG & SEO:** Konversi aset gambar otomatis ke **WebP** di repositori aset GitHub (via CDN `jsDelivr`), *Dynamic OG Image* di *Cloudflare Pages Functions* (`functions/verify/[code].ts` & `functions/blog/[slug].ts`), serta `sitemap.xml`, `robots.txt`, `/blog/rss.xml`, dan `JSON-LD` (`WebApplication`, `Course`, `TechArticle`, `BreadcrumbList`).

---

## Tahap 4 — Roadmap 4 Fase & QA Checklist (`ops/QA_CHECKLIST.md`)

### 4.1 Urutan Eksekusi Bertahap (Roadmap 4 Fase)

1. **Fase 1 — Fondasi Frontend & Navigasi Bersih:** Atribut `authors` / kontributor, struktur *Content-as-Code* (`src/curriculum/`), *client-side router*, *Inline Glossary*, skema `localStorage` `massbim_lab_v3` + *BroadcastChannel* + *Shared PC Logout Hygiene*, pencarian terpadu `Ctrl + K`, dan *Built-In Blog* (`/blog` + *Reading Drawer*).
2. **Fase 2 — Penyempurnaan Track 1 (REST API & HTTP Lab):** 8 modul fondasi visual + *Concept Check*, 6 level / 18 misi bertingkat (konteks studi kasus Indonesia + *3-Level Socratic Hints* + *Multi-Assertion Checklist*), *Request Workbench* penuh + *URL Share*, *Multi-Schema & Webhook Sandbox*, dan sertifikat PDF berlogo **MS — massbim dev**.
3. **Fase 3 — Integrasi Backend Cloudflare Workers (Hono) + D1 (Drizzle ORM):** Skema D1 + *Better Auth* (Google, GitHub, Magic Link + *verified account linking*), kuesioner `/onboarding`, `/settings`, `/settings/contributor`, *Server-Side XP Verification*, *Union-Merge Sync*, halaman verifikasi publik `/verify/:code` + *Dynamic OG Image*, serta fitur ekspor/hapus akun UU PDP.
4. **Fase 4 — Ekspansi Multi-Track & Komunitas:** `CONTRIBUTING.md` (DCO), `STYLE_GUIDE.md`, *Git-Based Visual CMS* + `/studio` + *CLI scaffolding*, validasi CI GitHub Actions, mode kelas `/cohort/:code`, dasbor `/admin`, halaman `/changelog` & `/roadmap`, serta rilis bertahap *Track* SQL, Git, Web Security, dan TypeScript.

### 4.2 Daftar Verifikasi Kualitas (`ops/QA_CHECKLIST.md`)

- [ ] **Akses Tamu & *Zero-Friction Entry*:** Pengunjung baru melihat *Hero* + simulator mini + 1 *Spotlight Bar* (tanpa modal *pop-up* pemblokir), akses 8 modul fondasi & misi Level 1–2 terbuka penuh, serta *Trust Micro-Copy* tampil jelas.
- [ ] **Keamanan Simulator & Data:** Tidak ada `fetch()` jaringan sungguhan ke URL eksternal/lokal di *Request Workbench*; kunci `__proto__`, `constructor`, dan `prototype` dibersihkan; parameter `?redirect=` hanya menerima *path* internal berawalan `/`.
- [ ] **Progres Lokal, Multi-Tab & *Shared PC Hygiene*:** Format `massbim_lab_v3` (`trackSlug:itemCode`) dan migrasi satu kali berjalan normal; riwayat dibatasi 25 entri & `body > 50 KB` dipotong/dialihkan ke *IndexedDB*; perubahan tersinkron lintas tab; *Logout* membersihkan seluruh data progres akun aktif di *localStorage*.
- [ ] **Autentikasi, *Union-Merge Sync* & UU PDP:** *Google OAuth*, *GitHub OAuth*, dan *Magic Link Email* berfungsi dengan *account linking* berbasis `emailVerified: true`; *sync* memakai `ON CONFLICT DO NOTHING` dan verifikasi XP di *server*; `GET /api/me/export` dan `DELETE /api/me` berfungsi dengan *cascade* penuh.
- [ ] **Sertifikat, Verifikasi & Evolusi Kurikulum:** Sertifikat menyimpan *snapshot* `recipient_name`, tampil di `/verify/:certificateCode` dengan *edge cache* (`max-age=86400`), dan tetap kompatibel lewat `curriculum_version` serta `deprecated_aliases`.
- [ ] **UI, Responsivitas & Aksesibilitas:** *Daylight Studio* & *Midnight Lab* memenuhi kontras `>= 4.5:1`; *split-pane* & *3-column layout* di desktop dan *Mobile Tab Switcher* (`<768px`) berfungsi; *Skip to Content*, *Focus Trap* + `Esc`, `prefers-reduced-motion`, `aria-live="polite"`, dan `@media print` terverifikasi.
- [ ] **CI/CD, Konten & Operasional:** *Pre-commit hook* (`tsc --noEmit`), `npm run validate:curriculum` (Zod + *glossary* + *referenceSolution*), **Vitest**, **Playwright**, *rehype-sanitize* + *whitelist* MDX, *backup* mingguan D1 (`wrangler d1 export --remote`), serta pemantauan kuota D1/Workers aktif.