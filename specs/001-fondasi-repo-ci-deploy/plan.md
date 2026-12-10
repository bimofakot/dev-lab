# Implementation Plan: Fondasi Repo, CI, dan Deploy

**Folder**: `specs/001-fondasi-repo-ci-deploy/` | **Date**: 2026-12-10 | **Spec**: [spec.md](./spec.md)

**Input**: `specs/001-fondasi-repo-ci-deploy/spec.md` dan `.specify/memory/constitution.md` v1.0.0

## Summary

Repo dipindah ke **npm** dengan satu `package-lock.json`, dependensi bawaan AI Studio yang tidak dipakai dibuang, tes otomatis dipasang dengan **Vitest** (validasi data misi + penilaian kondisi awal dan kunci), CI GitHub Actions dijalankan untuk setiap PR dan push ke `main`, `public/_headers` ditambah CSP, branch `production` dibuat dan dilindungi, lalu proyek Cloudflare Pages dipasang ke `lab.massbim.my.id`. Dokumen proyek disinkronkan dan PRD diarsipkan.

Semua angka di bawah sudah diuji coba Claude pada clone repo commit terbaru (10 Des 2026), tanpa mengubah repo.

## Technical Context

**Language/Version**: TypeScript ^7.0.2, Node.js 22 (dikunci lewat `.nvmrc`)

**Primary Dependencies**: React 19, React Router 7, Vite 8 (terpasang 8.4.2), Tailwind CSS 4, Zod 4, `lz-string`, `lucide-react`

**Storage**: localStorage `massbim_lab_v3` (tidak berubah di fitur ini)

**Testing**: Vitest 5 (peer `vite ^6.4 || ^7 || ^8`), environment `node`, tanpa browser dan tanpa jaringan

**Target Platform**: Situs statis di Cloudflare Pages; pengembangan di Google AI Studio

**Project Type**: Single-page web app (satu proyek di root)

**Performance Goals**: CI selesai < 5 menit; perintah tes < 60 detik (SC-003)

**Constraints**: Cloudflare Pages Free 500 build/bulan, 1 build bersamaan; blok "Do not modify/remove" AI Studio tidak boleh disentuh

**Scale/Scope**: 38 item kurikulum (25 misi), 1 materi (REST API)

### Hasil uji coba yang menjadi dasar keputusan

1. **Akar ERESOLVE**: `vite@8.4.2` punya peer opsional `esbuild ^0.27 || ^0.28`, sedangkan `package.json` memasang `esbuild ^0.25` sebagai devDependency. `esbuild` tidak dipakai di kode mana pun.
2. **Dependensi tak terpakai**: `@google/genai`, `express`, `dotenv`, `motion`, `esbuild`, `tsx`, `autoprefixer`, `@types/express` tidak diimpor di `src/`. Setelah kedelapannya dihapus dan `bun.lock` dibuang, `npm install` bersih (tanpa flag), `npm run lint` lulus, dan `npm run build` lulus.
3. **Penilai misi**: dari 25 misi, kondisi awal (`initialRequest`) semuanya **tidak lulus**; 10 misi (2.1–3.5) punya `quickFillRequest` dan semuanya **lulus** saat dijalankan lewat `executeVirtualRequest` dengan `DEFAULT_VARIABLES`. Misi 4.1–8.2 belum punya kunci (dikerjakan fitur 002).
4. **Host luar di kode**: hanya `https://giscus.app/client.js` (Blog) dan Google Fonts di `index.html`. Host lain (`api.sandbox.massbim.my.id`, `app.warungkita.id`) hanya teks simulasi, tidak dipanggil.
5. **SPA routing**: `public/_redirects` sudah berisi `/* /index.html 200`.
6. **File `.md`**: tidak ada `.md` di `src/` atau `public/`, sehingga aman dipakai sebagai pola lewati build.

## Constitution Check

| Aturan | Status | Catatan |
| --- | --- | --- |
| I. Praktik Aman di Browser | Lulus | CSP `connect-src 'self'` memperkuat Anti-SSRF; progres dan kode misi tidak diubah |
| II. Penilaian yang Jujur | Lulus sebagian | Tes kondisi awal dan kunci dipasang; tes jalan pintas menunggu fitur 002 (sesuai spec) |
| III. Bahasa dan Nada | Tidak terdampak | Hanya dokumen yang disinkronkan |
| IV. Ramah untuk Semua | Tidak terdampak | Tidak ada perubahan UI |
| V. Sederhana dan Terverifikasi | Lulus | Satu dependensi baru (Vitest) beralasan: penilai wajib punya tes |
| Stack | Lulus | Tidak ada perubahan stack; `motion` dihapus karena tidak dipakai |
| Google AI Studio | Lulus | `vite.config.ts` tidak disentuh; konfigurasi tes di file terpisah |
| Variabel lingkungan | Lulus | Tidak ada variabel baru |
| Paket | Lulus | npm + `package-lock.json` saja |
| Header keamanan | Lulus | CSP dengan pengecualian Giscus |
| Alur, branch, CI | Lulus | `pull_request` (bukan `pull_request_target`), tanpa force push |

**Catatan penyesuaian spec (butuh persetujuan pemilik):** FR-014 meminta dokumen menyebut "33 langkah", padahal aplikasi saat ini menampilkan 31 langkah karena 2 misi baru belum dibuat. Usulan: dokumen menulis **31 langkah saat ini, menjadi 33 setelah 2 misi baru (Bab 3 dan Bab 7)**, agar dokumen tidak berbeda dengan aplikasi.

## Keputusan Teknis

### D1. Pengelola paket: npm

- AI Studio sendiri mengonversi proyek ke npm saat import, GitHub Actions dan Cloudflare Pages mendukung npm tanpa pengaturan tambahan.
- `bun.lock` dihapus; `package-lock.json` di-commit. Perintah instal resmi: `npm ci` (CI dan Cloudflare), `npm install` (lokal).
- `.nvmrc` berisi `22`, dibaca oleh `actions/setup-node` dan build image Cloudflare Pages.

### D2. Pembersihan dependensi

- Hapus dari `dependencies`: `@google/genai`, `express`, `dotenv`, `motion`.
- Hapus dari `devDependencies`: `esbuild`, `tsx`, `autoprefixer`, `@types/express`.
- `metadata.json`: `majorCapabilities` diubah menjadi `[]` pada commit yang sama dengan penghapusan `@google/genai`. Field lain tidak diubah.
- Setelah perubahan, preview AI Studio wajib dicek masih berjalan. Jika AI Studio menambahkan kembali `majorCapabilities` atau dependensi, perubahan itu tidak di-push dan dicatat di `catatan-sinkronisasi.md`.

### D3. Tes dengan Vitest

- Dependensi baru: `vitest` (devDependency). Alasan tertulis: constitution V mewajibkan penilai misi punya tes.
- Konfigurasi di `vitest.config.ts` terpisah (environment `node`, `include: ['tests/**/*.test.ts']`) supaya `vite.config.ts` tidak disentuh.
- Skrip baru di `package.json`: `"test": "vitest run"`. Skrip `dev` tidak diubah.
- File tes:
  - `tests/missions.data.test.ts` — validasi data (FR-009): `itemCode` unik, `slug` unik, setiap `chapterNumber` ada di `CHAPTER_SUMMARIES`, dan setiap kode di `tests/fixtures/item-codes.json` masih ada atau punya alias di `DEPRECATED_ITEM_ALIASES`.
  - `tests/missions.grading.test.ts` — penilaian (FR-008): untuk setiap misi, `initialRequest` tidak lulus; untuk setiap misi yang punya `quickFillRequest`, kunci itu lulus. Request dijalankan dengan `executeVirtualRequest`, `createInitialVirtualState()`, dan `DEFAULT_VARIABLES`.
- `tests/fixtures/item-codes.json` dibuat sekali dari daftar `itemCode` saat ini (38 kode) dan hanya boleh bertambah.

### D4. CI GitHub Actions

File `.github/workflows/ci.yml`:

- Pemicu: `pull_request` (semua branch tujuan) dan `push` ke `main`, agar setiap push AI Studio ikut diperiksa. Tidak memakai `pull_request_target`.
- `permissions: contents: read`.
- Satu job bernama `ci` di `ubuntu-latest`: `actions/checkout@v7` → `actions/setup-node@v7` (`node-version-file: .nvmrc`, `cache: npm`) → `npm ci` → `npm run lint` → `npm run build` → `npm test`.
- Nama job `ci` dipakai sebagai required status check di proteksi branch.

### D5. Header keamanan

`public/_headers`, header lama dipertahankan, ditambah:

```
Content-Security-Policy: default-src 'self'; script-src 'self' https://giscus.app; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-src https://giscus.app; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests
```

- `style-src 'unsafe-inline'` diperlukan karena widget Giscus menyisipkan gaya; script tetap tanpa `'unsafe-inline'`.
- Penerapan dua tahap: pertama sebagai `Content-Security-Policy-Report-Only` di preview `main`; setelah konsol bersih di semua halaman utama, diganti menjadi `Content-Security-Policy` sebelum PR ke `production`.

### D6. Branch dan proteksi (dikerjakan pemilik di GitHub web)

- Buat branch `production` dari `main` setelah CI pertama lulus di `main`.
- Settings → Branches → Add classic branch protection rule, pola `production`:
  - Require a pull request before merging, jumlah approval **0** (pemilik bekerja sendiri dan tidak bisa menyetujui PR sendiri).
  - Require status checks to pass, pilih `ci`, centang "Require branches to be up to date".
  - Do not allow bypassing the above settings (pengganti "Include administrators").
  - Allow force pushes dan Allow deletions tetap **mati**.
- Default branch tetap `main`.

### D7. Cloudflare Pages (dikerjakan pemilik di dasbor)

- Workers & Pages → Create → Pages → Connect to Git → `bimofakot/dev-lab`.
- Production branch: `production`. Build command: `npm run build`. Output directory: `dist`. Framework preset: tidak perlu (atau Vite).
- Preview deployments: aktif untuk branch non-produksi (`main`).
- Build watch paths: Include `*`; Exclude `*.md`, `specs/*`, `.specify/*`, `catatan/*`, `docs/*`, `ops/*`, `.github/*`.
- Custom domain: `lab.massbim.my.id` (DNS sudah di Cloudflare, record dibuat otomatis).
- Catatan: build watch paths diabaikan bila satu push berisi 20+ commit atau 3.000+ file.

### D8. Akhir baris

`.gitattributes` berisi `* text=auto eol=lf`, lalu file yang ada dinormalisasi sekali (commit terpisah, isi tidak berubah).

### D9. Sinkron dokumen

- `README.md`: instal (`npm install`), jalankan, `npm test`, alur `main` → PR → `production`; tema mengikuti pengaturan perangkat dengan tombol pengganti (menggantikan "mode terang bawaan"); jumlah langkah sesuai catatan penyesuaian di atas; materi berikutnya ditulis "SQL, lalu Git" dan Linux CLI ditandai "belum diputuskan".
- `ops/QA_CHECKLIST.md`: sama untuk tema dan jumlah langkah; tambah cek CSP dan Giscus.
- `docs/PRD_v2.md`: disinkronkan seperlunya, lalu dipindah ke `catatan/PRD_v2.md` dengan catatan di baris atas bahwa Spec Kit adalah sumber utama.
- `CONTRIBUTING.md`: hapus undangan kontribusi kode penilai `.ts`; buka hanya tingkat 1.
- `.github/PULL_REQUEST_TEMPLATE.md`: tambah pernyataan lisensi (MIT kode, CC BY-SA 4.0 materi) dan checklist constitution (lint, build, tes, tanpa rahasia, tanpa menyentuh blok AI Studio).
- `catatan/catatan-sinkronisasi.md`: catat ringkasan fitur 001.
- `AGENTS.md`: tambah baris perintah cek standar (`npm run lint`, `npm run build`, `npm test`).

## Urutan Pengerjaan

1. **Fase A — Dependensi** (AI Studio): D1, D2. Push, cek preview AI Studio.
2. **Fase B — Tes dan CI** (AI Studio): D3, D4. Push, pastikan job `ci` hijau di tab Actions.
3. **Fase C — Header dan akhir baris** (AI Studio): D5 tahap Report-Only, D8.
4. **Fase D — Dokumen** (GitHub web atau AI Studio): D9. Perubahan dokumen saja.
5. **Fase E — GitHub** (pemilik): D6.
6. **Fase F — Cloudflare** (pemilik): D7, cek preview `main` dan konsol CSP.
7. **Fase G — Rilis**: ubah CSP ke mode tegas, PR `main` → `production`, CI lulus, merge, cek `lab.massbim.my.id`.

Setiap fase ditutup dengan `npm run lint`, `npm run build`, dan (mulai Fase B) `npm test`.

## Project Structure

### Documentation (this feature)

```text
specs/001-fondasi-repo-ci-deploy/
├── spec.md
├── plan.md
└── tasks.md
```

### File yang dibuat atau diubah

```text
.github/workflows/ci.yml            (baru)
.github/PULL_REQUEST_TEMPLATE.md    (ubah)
.gitattributes                      (baru)
.nvmrc                              (baru)
package.json                        (ubah: dependensi, skrip test)
package-lock.json                   (baru)
bun.lock                            (hapus)
metadata.json                       (ubah: majorCapabilities saja)
vitest.config.ts                    (baru)
tests/missions.data.test.ts         (baru)
tests/missions.grading.test.ts      (baru)
tests/fixtures/item-codes.json      (baru)
public/_headers                     (ubah: tambah CSP)
README.md, CONTRIBUTING.md, AGENTS.md, ops/QA_CHECKLIST.md   (ubah)
docs/PRD_v2.md → catatan/PRD_v2.md  (pindah)
catatan/catatan-sinkronisasi.md     (ubah)
```

**Structure Decision**: tetap satu proyek di root; tes di folder `tests/` terpisah dari `src/` agar tidak ikut bundle.

## Complexity Tracking

| Penyimpangan | Kenapa perlu | Alternatif lebih sederhana yang ditolak |
| --- | --- | --- |
| CI juga berjalan pada `push` ke `main` | AI Studio push langsung ke `main` tanpa PR; tanpa ini kode rusak baru ketahuan saat PR ke `production` | Hanya `pull_request`: terlalu lambat mendeteksi kerusakan |
| CSP memakai `style-src 'unsafe-inline'` | Widget Giscus menyisipkan gaya | Hash/nonce per gaya: tidak praktis untuk skrip pihak ketiga |
