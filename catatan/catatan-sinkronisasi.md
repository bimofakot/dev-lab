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

## Alur Kerja Sinkronisasi
1. **GitHub (`bimofakot/dev-lab`)** menjadi *Single Source of Truth* untuk kode dan dokumen.
2. **Alur Branch:** Kerja harian dan preview AI Studio berjalan di `main`; rilis ke produksi `lab.massbim.my.id` melalui PR dari `main` ke `production` setelah CI hijau.
3. **Import ke Project App Baru:** Hubungkan langsung ke repo `bimofakot/dev-lab` setelah di-push, lalu tinjau diff terhadap `vite.config.ts`, `.env.example`, `package.json`, dan `metadata.json`.
4. **Live Hosting (Cloudflare Pages):**
   - Production branch: `production`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Konfigurasi SPA fallback & header keamanan tersedia di `public/_redirects` dan `public/_headers`.
