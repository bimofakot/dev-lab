Diarsipkan 2026-12. Sumber utama sekarang: `.specify/memory/constitution.md` dan `specs/`.

# PRODUCT REQUIREMENT DOCUMENT (PRD v2.0)
## Massbim Dev Lab (`lab.massbim.my.id`)

- **Pemilik & Pengelola:** **massbim dev** (Monogram **MS**, Bimo Praharbiyanto) — ekosistem `massbim.my.id`
- **Aset Logo Resmi:** `/assets/logo-ms-dragon.png` (`public/assets/logo-ms-dragon.png`)
- **Mode Pengembangan:** *Solo Builder / Lean & Sharp* (3 Rilis Bertahap)
- **Bahasa Utama:** Narasi & penjelasan menggunakan **Bahasa Indonesia**; istilah sistem & teknis menggunakan **Bahasa Inggris standar industri** (*Endpoint, Payload, Header, Status Code, Query Parameter, Path Parameter, Bearer Token, Rate Limiting, Idempotency-Key, Webhooks, Schema, Migration, Foreign Key*).
- **Lisensi Ganda (*Dual-Licensing*):**
  - **Kode Mesin Aplikasi** (`apps/web`, `apps/api`): **MIT License**
  - **Materi Kurikulum & Artikel Edukasi** (`curriculum/`): **CC BY-SA 4.0**

---

## 1. Ringkasan Audit & Penyesuaian Arsitektur

1. **Pemisahan Rilis Tajam (3 Rilis):**
   - **Rilis 1** berfokus pada pengalaman belajar inti (*Landing Hub*, *Track 1: 8 Bab / 31 langkah saat ini, menjadi 33 setelah 2 misi baru di Bab 3 dan Bab 7*, *Request Workbench*, *Multi-Schema & Webhook Sandbox*, *Built-In Interactive Blog*, `Ctrl + K` *Command Palette*, progres lokal `massbim_lab_v3` + Ekspor/Impor JSON).
   - **Rilis 2** mengaktifkan *serverless backend* Cloudflare (**Hono + D1 + Drizzle + Better Auth** Google & GitHub OAuth) untuk akun, *Union-Merge Sync*, *Spaced Repetition* ("Asah Ingatan 3 Menit"), kepatuhan **UU PDP**, dan verifikasi sertifikat publik `/verify/:certificateCode`.
   - **Rilis 3** memperluas materi berikutnya (**SQL, lalu Git**: *SQL & Database Lab* WASM dan *Git & Terminal Workflow Lab*; *Linux CLI* belum diputuskan), *Web Security* & *TypeScript*, *IndexedDB/PWA* untuk biner WASM, `/cohort/:code`, `/studio` & *Git-based CMS*, `/contributors`, `/admin`, `/roadmap`, dan `/status`.
2. **Item PRD Lama yang Disederhanakan / Dihapus:**
   - **Dihapus — `COOP / COEP` selektif:** Tidak dibutuhkan oleh REST API Lab maupun SQLite WASM *single-thread*; mencegah bentrok dengan komentar **Giscus** dan aset eksternal.
   - **Disederhanakan — *Dynamic OG PNG* di Workers Free Tier:** Diganti OG statis per halaman/jalur + *Share Card* `1200×630` di sisi *browser* agar tidak melewati batas CPU `10 ms` Free Tier.
   - **Disederhanakan — *Magic Link Email*:** Rilis 2 memulai otentikasi dengan Google & GitHub OAuth.
   - **Disederhanakan — Validasi XP Kriptografis (`solution_proof`):** Diganti validasi *server* terhadap `track_slug` & `item_code` resmi + *rate limiting*.

---

## 2. Sistem Desain & Identitas Visual (`MS — massbim dev`)

- **Arah Karakter Visual (*Hybrid Adaptif* — mengikuti pengaturan perangkat, dengan tombol pengganti):**
  - **Editorial Studio (*Daylight Studio*, `#F8FAFC`):** Bersih, hangat, kontras `>= 4.5:1` untuk halaman depan, peta kurikulum, dan blog.
  - **Pro Workbench (*Midnight Lab*, `#0B0E14`):** Tangga permukaan netral (`#0B0E14` → `#131822` → `#1B2230`) dengan garis *hairline* presisi tanpa *glow* neon berlebihan.
- **Palet Warna Resmi Logo `MS`:** Biru Kobalt/Laut (`#13529E`–`#1D6FC2`) untuk aksen utama mode terang; Cyan/Aqua (`#1BB3E0`–`#2BF0FB`) untuk sorotan interaktif mode gelap; serta warna semantik HTTP (`2xx` Emerald, `3xx` Sky, `4xx` Amber, `5xx` Rose) yang selalu berpasangan label teks.
- **Tipografi (2+1):** `Outfit` (Display), `Plus Jakarta Sans` (UI & bacaan `68ch`, `line-height: 1.75`), dan `JetBrains Mono` (`tabular-nums` untuk JSON, kode, latensi, XP).
- **Responsivitas:** *Desktop* (`>= 1280px`), Laptop standar (`768px–1279px` dengan **Mode Fokus**), dan Mobile (`< 768px` dengan *Mobile Tab Switcher*).

---

## 3. RILIS 1 — *Core Lab & Knowledge Hub*

### 3.1 Sitemap Rilis 1
- `/`: *Landing Hub* + *Explorable HTTP Flow Simulator* + *Placement Quiz* (5 soal opsional) + Kartu *Lanjutkan Belajar*.
- `/track/rest-api`: Peta Kurikulum Progresif 8 Bab / 31 langkah saat ini (menjadi 33 setelah 2 misi baru di Bab 3 dan Bab 7) bermotif sirkuit `○───○`.
- `/track/rest-api/mission/:missionSlug`: Fondasi *Micro-Drill* (Bab 1) atau *Request Workbench* penuh + *Reading Drawer* (Bab 2–8).
- `/sandbox`: *Multi-Schema Free Sandbox* (UMKM/POS, QRIS/VA, Logistik Resi) + *Webhook Simulator* (`X-Signature-256` + *timestamp* anti-replay).
- `/blog` & `/blog/:slug`: Artikel 3 kolom (*TOC*, konten, misi terkait), `<GlossaryChip/>`, `<QuickConceptCheck/>`, tombol **"Coba Request Ini di Lab"**, *Last Verified* (>12 bulan), & *Giscus* dengan *fallback* rapi.
- `/changelog`, `/privacy`, `/terms`, dan `*` (Halaman HTTP `404 Not Found` interaktif).

### 3.2 Kurikulum Track 1 — REST API & HTTP Lab (8 Bab / 31 langkah saat ini, menjadi 33 setelah 2 misi baru)
1. **Bab 1 — Cara Kerja Web & Anatomi HTTP (6 Fondasi Visual):** Client/Server/DNS/HTTPS; REST & *Resource Naming*; Anatomi URL & Larangan PII di URL; *Headers* vs *Body* & `X-Request-ID`; JSON & ISO 8601 WIB/UTC; Status Code (`2xx`–`5xx`) & **RFC 9457**.
2. **Bab 2 — Mengambil Data (`GET`) & Navigasi Koleksi (5 Misi):** `GET` dasar + *Field Masks*; *Path Parameter* + `404`; *Query Filter* & *Multi-Sort*; *Offset Pagination*; *Cursor Pagination* (`starting_after`, `has_more`).
3. **Bab 3 — Mengubah Data & Proses Asinkron (5 Misi saat ini, +1 misi baru pada pembaruan kurikulum berikutnya):** `POST` (`201 Created`); Validasi `400` vs `422` (RFC 9457); `PATCH` vs `PUT`; `DELETE` (`204`) + verifikasi `GET`; *Long-Running Task* (`202 Accepted` + *polling*).
4. **Bab 4 — Autentikasi, Otorisasi & Variabel (4 Misi):** `X-API-Key` + Variabel `{{base_url}}`; *Chained Login* + `Bearer {{token}}`; `401` vs `403`; *Refresh Token Flow*.
5. **Bab 5 — Kontrak OpenAPI, Versioning & CORS (3 Misi):** *Mini OpenAPI Contract* & `415`; *API Versioning* (`/v1` vs `/v2`, `Deprecation`, `410 Gone`); *CORS & Preflight (`OPTIONS`)*.
6. **Bab 6 — Keamanan API Nyata (*OWASP API Top 10 / PortSwigger*) (3 Misi):** Audit *BOLA/IDOR* (`API1`); *Broken Function Level Authorization* (`API5`); *Mass Assignment & Excessive Data Exposure* (`API3`) + jejak endpoint lama (`API9`).
7. **Bab 7 — Keandalan Produksi (*Stripe-Grade*) (3 Misi saat ini, +1 misi baru pada pembaruan kurikulum berikutnya):** *HTTP Caching* (`ETag` / `304`); *Rate Limiting* (`429` + `Retry-After`); `Idempotency-Key` (termasuk bentrok parameter `422`) + *Webhook Simulator*.
8. **Bab 8 — Capstone: *Incident Debugging* (2 Misi Terpadu):** 2 investigasi masalah produksi menyeluruh lintas konsep Bab 1–7.

### 3.3 Mekanik Keamanan & Penyimpanan Lokal Rilis 1
- *Virtual Router* lokal *stateful* per sesi + tombol *Reset*, 100% *Anti-SSRF* (nol `fetch()` ke jaringan keluar), dan *Anti-Prototype Pollution* (membersihkan `__proto__`, `constructor`, `prototype`).
- Bantuan bertingkat: *Micro-Drill* (Bab 1), *Quick-Fill* (Bab 2–3), *3-Level Socratic Hints* (Bab 4–6), *Mini OpenAPI Contract* (Bab 7–8).
- *Share Config URL* terkompresi `lz-string` maks 4 KB, *Code Snippet* (`cURL`, `fetch`, `Axios`, `Python`), pencarian `Ctrl + K`, `massbim_lab_v3` (`trackSlug:itemCode`, maks 25 riwayat, potong *body* >25 KB), serta Ekspor/Impor JSON Cadangan tervalidasi **Zod**.

---

## 4. RILIS 2 — *Akun, Cloudflare Backend, Cloud Sync & Sertifikat Publik*

- **Backend & DB:** **Hono** di Cloudflare Workers + **Cloudflare D1** (**Drizzle ORM** `drizzle-orm/sqlite-core`) + **Better Auth** (Google & GitHub OAuth `user:email`, `emailVerified: true` *account linking*, *Global Session Revocation*, *Open Redirect Guard*, *Turnstile & Rate Limiting*).
- **Mitigasi Kuota D1 (`100.000 rows written/day`):** `db.batch()`, indeks kolom terarah, agregasi `curriculum_telemetry`, `ctx.waitUntil`, *Cloudflare Cache API* (`max-age=86400` untuk `/verify/:code`), serta *backup* mingguan D1 (`wrangler d1 export --remote`).
- **Skema D1 (`ON DELETE CASCADE`):** `users`, `user_onboarding_profiles`, `accounts`, `sessions`, `user_progress` (`next_review_at`, `review_stage`, `interval_days`), `user_saved_snippets`, `certificates` (`recipient_name` *immutable snapshot*), `curriculum_telemetry`, `app_config`, `admin_audit_logs`.
- **Fitur Rilis 2:** `/login`, `/onboarding` (3 langkah, bisa di-*skip*), *Loss Aversion Banner*, *Deterministic Union-Merge Sync* (`POST /api/me/progress/sync`), *Shared PC Logout Hygiene*, *BroadcastChannel*, **"Asah Ingatan / Latihan Kilat 3 Menit" (*Spaced Repetition*)**, `/u/:username`, `/settings` (4 tab), sertifikat PDF (`@media print`) + *Canvas Share Card* `1200×630` + `/verify/:certificateCode`, serta kepatuhan **UU PDP** (`GET /api/me/export` & `DELETE /api/me`).

---

## 5. RILIS 3 — *Ekspansi Multi-Track, Komunitas & CMS Kontributor*

- **Materi Berikutnya & Ekspansi:** **SQL, lalu Git** — yaitu *SQL & Database Lab* (`sql.js` WASM di *Web Worker* `timeout 2.000 ms`, mengaktifkan *IndexedDB* + **PWA** `vite-plugin-pwa`) dan *Git & Terminal Workflow Lab* (*Linux CLI* belum diputuskan); serta *Web Security & Forensics Lab* dan *Modern TypeScript & Async Lab*.
- **Kontributor, Kelas & Admin:** `CONTRIBUTING.md` (**DCO**), `STYLE_GUIDE.md`, *CLI scaffolding*, `/contributors`, `/settings/contributor`, `/studio` (*drafts* maks 10/akun + `/preview/draft/:token`), *Git-based Visual CMS* (*Pages CMS* / *Keystatic*), CI GitHub Actions (`tsc --noEmit`, `validate:curriculum`, `rehype-sanitize` MDX, Vitest, Playwright), `/cohort/:code` (`cohorts` & `cohort_members`, maks 5 kelas aktif/akun), `/admin`, `/roadmap`, dan `/status`.
