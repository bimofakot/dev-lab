# Catatan Struktur & Alur Sinkronisasi (`bimofakot/dev-lab`)

Folder `catatan/` menyimpan arsip dan referensi internal proyek agar tetap terorganisasi tanpa ikut terbawa ke folder `public/` saat build produksi (`dist/`).

## Isi Folder `catatan/`
- `prd-v1-referensi.md`: Arsip draf awal PRD sebelum diaudit dan disempurnakan menjadi `PRD_v2.md`.
- `PRD_v2.md`: Arsip PRD v2.0 (sumber utama sekarang: `.specify/memory/constitution.md` dan `specs/`).
- `catatan-sinkronisasi.md`: Panduan alur sinkronisasi repositori lintas lingkungan kerja dan ringkasan rilis/fitur.

## Ringkasan Fitur 001 — Fondasi Repo, CI, dan Deploy
- **Paket & Runtime:** Beralih ke **npm** (`package-lock.json` tunggal, `bun.lock` dihapus, `.nvmrc` disetel ke Node `22`). Dependensi tak terpakai (`@google/genai`, `express`, `dotenv`, `motion`, `esbuild`, `tsx`, `autoprefixer`, `@types/express`) dihapus dan `majorCapabilities` di `metadata.json` dikosongkan menjadi `[]` (jika AI Studio mengembalikan dependensi/field saat import ulang, diff ditinjau dan tidak di-push).
- **Tes & CI:** Memasang **Vitest** (`vitest.config.ts`, `tests/fixtures/item-codes.json`, `tests/missions.data.test.ts`, `tests/missions.grading.test.ts`) dan workflow GitHub Actions (`.github/workflows/ci.yml` dengan `pull_request` dan `push` ke `main`, menjalankan `npm ci`, `npm run lint`, `npm run build`, `npm test`).
- **Keamanan & Akhir Baris:** Menambahkan `Content-Security-Policy-Report-Only` pada `public/_headers` (siap dinaikkan ke `Content-Security-Policy` setelah verifikasi preview bersih) serta `.gitattributes` (`* text=auto eol=lf`).
- **Alur Branch & Deploy:** Branch `main` (preview + CI) → Pull Request ke `production` (terlindungi CI wajib lulus, tanpa force push) → deploy produksi Cloudflare Pages ke `lab.massbim.my.id`.
- **Sinkronisasi Dokumen:** `README.md`, `ops/QA_CHECKLIST.md`, `CONTRIBUTING.md`, `.github/PULL_REQUEST_TEMPLATE.md`, `AGENTS.md`, serta pengarsipan `docs/PRD_v2.md` ke `catatan/PRD_v2.md`.

## Ringkasan Fitur 002 — Penilaian Misi Berbasis Data dan Anti Jalan Pintas
- **Data Misi JSON (`content/rest-api/missions/*.json`):** Ke-25 misi Bab 2–8 dipindahkan dari `src/data/curriculum.ts` menjadi berkas JSON murni (0 fungsi evaluasi) dengan validasi skema Zod `.strict()` (`src/data/missionSchema.ts`, `src/data/missions.ts`), menyisakan 6 fondasi Bab 1 di `src/data/curriculum.ts`.
- **Katalog Penilai & Jejak Langkah:** Penilaian memakai katalog target dan operator tetap di `src/engine/grader.ts` (`gradeMission`, `nextKeyStep`, dukungan urutan `after`, referensi nilai lintas langkah `valueFrom`, dan `waitingFor`). Riwayat langkah per misi dieksekusi melalui `executeStep` / `runSteps` dan disimpan di `sessionStorage` (`massbim_lab_trail_v1:<itemCode>`, maks 30 langkah + snapshot `virtualState` lokal) melalui `src/engine/trail.ts`, terpisah dari Sandbox global.
- **UI & Tes Otomatis Penuh:** `RequestWorkbench.tsx`, `MissionPage.tsx`, dan `App.tsx` mendukung jejak langkah, Reset Misi terisolasi, tombol *Isi Contoh* berlangkah, serta indikator `waitingFor` dengan ikon jam. Seluruh 25 misi diuji otomatis untuk 3 bukti (`key` lulus, `initialRequest` gagal, seluruh `shortcuts` gagal) di `tests/missions.data.test.ts`, `tests/missions.grading.test.ts`, `tests/grader.test.ts`, dan `tests/trail-storage.test.ts`.

## Ringkasan Fitur 003 — Dua Misi Baru Track 1 (Bab 3 & Bab 7 — 33 Langkah)
- **VirtualRouter & State (`src/types/lab.ts`, `src/engine/virtualRouter.ts`, `src/engine/trail.ts`):** Menambah status `'cancelled'` pada pesanan dan daftar `processedWebhookIds` pada `VirtualState` (termasuk kompatibilitas skema `sessionStorage` di `trail.ts`), serta 2 rute deterministik baru: `POST /v1/orders/:id/cancel` (`404`/`409 Conflict` RFC 9457/`200 OK`) dan `POST /v1/webhooks/qris` (`415`/`422`/`401` signature & anti-replay `1765180800 ± 300s`/`200 OK` idempoten).
- **2 Misi JSON Baru & Sinkronisasi Konten (33 Langkah):** Menambah `content/rest-api/missions/misi-3.6.json` (*Konflik State Bisnis `409 Conflict`*) dan `content/rest-api/missions/misi-7.4.json` (*Verifikasi Webhook, Anti-Replay & Idempotensi Event*), serta menyelaraskan `CHAPTER_SUMMARIES` (`curriculum.ts`), entri `conflict-409` (`glossary.ts`), tautan artikel (`blogPosts.ts`), dan dokumentasi (`README.md`, `catatan/serah-terima.md`). Track 1 kini genap **33 langkah** (6 fondasi + 27 misi JSON).
- **Tes Otomatis:** Menambah `tests/virtual-router-003.test.ts` serta memperbarui `tests/fixtures/item-codes.json`, `tests/missions.data.test.ts`, dan `tests/missions.grading.test.ts` sehingga seluruh 27 misi (169 tes di 5 berkas tes) terverifikasi otomatis.

## Ringkasan Fitur 004 — Progres, XP 10/20/30, Pangkat Kemajuan, Streak & Umpan RSS/Sitemap
- **Sinkronisasi 33 Langkah di UI:** `TrackPage.tsx`, `LandingPage.tsx`, dan `ChangelogPage` (`SupportPages.tsx`) kini menampilkan jumlah dinamis **33 langkah** (`6 Fondasi + 27 Misi Praktik`) dan `{totalXp} XP` di `AppShell.tsx`.
- **XP `10/20/30`, Bonus `+5` & *Isi Contoh*:** Normalisasi seluruh 33 langkah kurikulum ke skala `10/20/30` (`TOTAL_TRACK_XP = 610 XP`), pelacakan `isFirstTry` di `FoundationLab.tsx` & `MissionPage.tsx` (`+5 XP` percobaan pertama bersih), serta penalti setengah XP untuk *Isi Contoh* yang selisihnya dapat diklaim satu kali saat diulang mandiri tanpa bantuan (`src/utils/storage.ts`, `src/context/LabContext.tsx`). Skema `massbim_lab_v3` tetap kompatibel mundur untuk cadangan lama.
- **Pangkat Kemajuan & Streak Harian Lokal:** Pangkat per materi (`Pendatang`–`Arsitek`) dihitung dari jumlah bab tuntas secara monotonik (`trackRanks`), dilengkapi *daily streak* berbasis kalender lokal `YYYY-MM-DD`, maksimal 2 *Streak Freeze*, dan sinkronisasi `visibilitychange`.
- **Umpan RSS, Sitemap & Tes:** `public/blog/rss.xml` (8 `<item>` RFC 822 + `atom:link`), `public/sitemap.xml` (8 URL artikel), tag RSS alternate di `index.html`, serta tes unit & konsistensi baru (`tests/progress-and-rank.test.ts`, `tests/feeds-and-curriculum.test.ts`).

## Ringkasan Fitur 005 — Dunia Kodepolis, Alur Pengguna Baru, Tema Perangkat, Target Harian & 10 Lencana
- **Tema Otomatis Perangkat (`Sistem` / `Daylight` / `Midnight`) Patuh CSP:** Menambah `public/theme-init.js` yang dimuat dari `/index.html` tanpa inline `<script>`, `themeMode?: 'system' | 'light' | 'dark'` di `massbim_lab_v3` (kompatibel mundur dengan cadangan lama), listener real-time `matchMedia('(prefers-color-scheme: dark)')`, serta tombol pengalih 3 mode di `AppShell.tsx`.
- **Dunia Kodepolis, Maskot Ping & Nada *"kamu"*:** Menambah `src/data/kodepolis.ts` (8 kawasan & penjaga suasana), `src/components/ui/PingMascot.tsx` + tagline *"Praktik dulu, paham kemudian"*, serta penyeragaman seluruh sisa kata `"Anda"` menjadi `"kamu"` di UI, `curriculum.ts`, `blogPosts.ts`, `virtualRouter.ts`, dan 6 JSON misi (sekalian menyelaraskan Rilis 3 `ChangelogPage` ke `PRD_v2.md`).
- **Alur Pengguna Baru, Target Harian & 10 Lencana:** `HeroFlowSimulator.tsx` mengeksekusi `executeVirtualRequest` nyata pada state terisolasi beserta kontrol cepat; `PlacementQuiz.tsx` memisahkan jalur *Baru mulai dari nol* vs *Sudah pernah pakai API* + kuis kondisional 5 soal; `src/data/badges.ts` + `storage.ts` + `TrackPage.tsx` menambahkan target harian opsional 3 tingkat (`1 / 2 / 3` langkah/hari) dan 10 lencana kemahiran/temuan monotonik, disertai tes otomatis di `tests/onboarding-theme-badges.test.ts`.
- **Daftar file baru Fitur 005:** `public/theme-init.js`, `src/data/kodepolis.ts`, `src/data/badges.ts`, `src/components/ui/PingMascot.tsx`, `tests/onboarding-theme-badges.test.ts`, dan `specs/005-kodepolis-alur-baru-dan-lencana/{spec.md,plan.md,tasks.md}`.

## Alur Kerja Sinkronisasi
1. **GitHub (`bimofakot/dev-lab`)** menjadi *Single Source of Truth* untuk kode dan dokumen.
2. **Alur Branch:** Kerja harian dan preview AI Studio berjalan di `main`; rilis ke produksi `lab.massbim.my.id` melalui PR dari `main` ke `production` setelah CI hijau.
3. **Import ke Project App Baru:** Hubungkan langsung ke repo `bimofakot/dev-lab` setelah di-push, lalu tinjau diff terhadap `vite.config.ts`, `.env.example`, `package.json`, dan `metadata.json`.
4. **Live Hosting (Cloudflare Pages):**
   - Production branch: `production`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Konfigurasi SPA fallback & header keamanan tersedia di `public/_redirects` dan `public/_headers`.
