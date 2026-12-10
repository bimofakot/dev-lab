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

## Alur Kerja Sinkronisasi
1. **GitHub (`bimofakot/dev-lab`)** menjadi *Single Source of Truth* untuk kode dan dokumen.
2. **Alur Branch:** Kerja harian dan preview AI Studio berjalan di `main`; rilis ke produksi `lab.massbim.my.id` melalui PR dari `main` ke `production` setelah CI hijau.
3. **Import ke Project App Baru:** Hubungkan langsung ke repo `bimofakot/dev-lab` setelah di-push, lalu tinjau diff terhadap `vite.config.ts`, `.env.example`, `package.json`, dan `metadata.json`.
4. **Live Hosting (Cloudflare Pages):**
   - Production branch: `production`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Konfigurasi SPA fallback & header keamanan tersedia di `public/_redirects` dan `public/_headers`.
