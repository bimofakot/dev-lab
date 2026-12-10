# QA Checklist Bertahap — Massbim Dev Lab (`lab.massbim.my.id`)

## Milestone Rilis 1 — Core Lab & Knowledge Hub (100% Browser)
- [ ] **Akses Tanpa Hambatan:** Pengunjung baru melihat *Hero* + simulator aliran HTTP interaktif + *Trust Micro-Copy*; seluruh 8 Bab (31 langkah saat ini, menjadi 33 setelah 2 misi baru di Bab 3 dan Bab 7), *Sandbox*, dan *Blog* dapat diakses tanpa login dan tanpa modal pemblokir.
- [ ] **Keamanan Simulator:** Nol `fetch()` jaringan keluar di *Workbench*/*Sandbox* (*Anti-SSRF*); kunci `__proto__`, `constructor`, dan `prototype` dibersihkan (*Anti-Prototype Pollution*).
- [ ] **Header Keamanan & CSP:** CSP aktif (`Content-Security-Policy`), konsol peramban tanpa pelanggaran di halaman Beranda, halaman misi, maupun Blog.
- [ ] **Kurikulum & Bantuan Bertingkat:** 6 Fondasi Visual (Bab 1) interaktif; *Quick-Fill* tersedia di Bab 2–3; *3-Level Socratic Hints* di Bab 4–6; *Mini OpenAPI Contract* di Bab 7–8; *Placement Quiz* (5 soal) memberi rekomendasi bab tanpa mengunci misi/XP gratis.
- [ ] **Workbench, Sandbox & Webhook:** *Variable Pills* (`{{base_url}}`, `{{token}}`), *Params* sinkron dua arah, *Smart Live Diff*, *Human-Readable Error Explainer* (RFC 9457), *Waterfall Timing*, *Code Snippet* (`cURL`, `fetch`, `Axios`, `Python`), *Share URL* (`lz-string` maks 4 KB), *Reset Misi/Data*, serta *Webhook Simulator* (`X-Signature-256` + *timestamp*).
- [ ] **Blog Interaktif & Pencarian:** Artikel 3 kolom (*TOC*, konten `68ch`, misi terkait), `<GlossaryChip/>`, `<QuickConceptCheck/>`, tombol **"Coba Request Ini di Lab"**, *Reading Drawer*, Giscus tampil di Blog (dengan *fallback* rapi bila diblokir), dan `Ctrl + K` (*Command Palette*).
- [ ] **Progres Lokal, UI & Aksesibilitas:** `massbim_lab_v3` menyimpan maks 25 riwayat (*body* >25 KB terpotong); Ekspor/Impor JSON tervalidasi Zod; tema mengikuti pengaturan perangkat dengan tombol pengganti (*Daylight Studio* & *Midnight Lab*) berkontras `>= 4.5:1`; responsif mobile tab switcher (`<768px`), *Focus Mode* (`1280px–1366px`), hingga layar lebar; `prefers-reduced-motion`, `aria-live="polite"`, *Skip to Content*, *Focus Trap + Esc*, dan `@media print`.

## Milestone Rilis 2 — Cloudflare Backend, Cloud Sync & Sertifikat Publik
- [ ] **Auth & Keamanan Server:** Google & GitHub OAuth (*Better Auth*) dengan *account linking* `emailVerified: true`; `?redirect=` hanya menerima *path* `/...`; Turnstile & *Rate Limiting* aktif.
- [ ] **Union-Merge Sync & Hygiene:** *Sync* memakai `ON CONFLICT DO NOTHING` dan memvalidasi item kurikulum; *Logout* membersihkan progres akun aktif di `localStorage`.
- [ ] **Sertifikat, Spaced Repetition & UU PDP:** *Latihan Kilat 3 Menit* sesuai jadwal `next_review_at`; sertifikat mengunci `recipient_name`, tampil di `/verify/:certificateCode` dengan *edge cache* (`max-age=86400`), cetak PDF `@media print` bersih; `GET /api/me/export` & `DELETE /api/me` *cascade* penuh; *backup* mingguan D1 (`wrangler d1 export --remote`) aktif.

## Milestone Rilis 3 — Multi-Track WASM, Kontributor & Admin
- [ ] **Multi-Track WASM/Worker:** *Track 2–5* berjalan aman dalam *Web Worker* (`timeout 2.000 ms`); *IndexedDB* & *PWA* berfungsi untuk aset WASM.
- [ ] **CI, Kontributor & Admin:** *Pre-commit* (`tsc --noEmit`), `npm run validate:curriculum`, **Vitest**, **Playwright**, *rehype-sanitize*, `/cohort/:code`, `/studio`, dan `/admin` lolos verifikasi penuh.
