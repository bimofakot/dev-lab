---
description: "Daftar tugas fitur 001: Fondasi Repo, CI, dan Deploy"
---

# Tasks: Fondasi Repo, CI, dan Deploy

**Input**: `specs/001-fondasi-repo-ci-deploy/spec.md`, `plan.md`, `.specify/memory/constitution.md`

**Tests**: Wajib (constitution V: penilai misi wajib punya tes; spec US3).

## Format dan Cara Pakai

- Format: `[ID] [P?] [Story] [Pelaksana] Deskripsi`
- **[P]**: boleh dikerjakan bersamaan (file berbeda, tidak saling bergantung).
- **[Pelaksana]**: `AI Studio` (kode, lewat perintah "kerjakan tugas T0xx dari specs/001-fondasi-repo-ci-deploy/tasks.md"), `Pemilik` (GitHub web atau dasbor Cloudflare), `Claude` (verifikasi lewat clone repo).
- Setiap tugas AI Studio ditutup dengan `npm run lint` dan `npm run build` (mulai T008 juga `npm test`), lalu laporan file yang diubah.
- **Titik push** ditandai 🚀. Push hanya di titik itu; sebelum push, pemilik mencocokkan daftar "changed files" di panel GitHub AI Studio dengan daftar di tugas push.

---

## Phase 1: Penyesuaian Dokumen

- [x] T001 [Pemilik] Perbaiki 2 kalimat lewat GitHub web (Edit file, commit ke `main`, pesan `docs(001): selaraskan jumlah langkah`), lalu pull di AI Studio:
  - `specs/001-fondasi-repo-ci-deploy/spec.md`, FR-014: ganti `materi API 33 langkah` dengan `materi API 31 langkah saat ini, menjadi 33 setelah 2 misi baru (Bab 3 dan Bab 7)`.
  - `specs/001-fondasi-repo-ci-deploy/plan.md`, baris **Scale/Scope**: ganti `38 item kurikulum (25 misi)` dengan `31 item kurikulum (6 fondasi + 25 misi)`; di D3 ganti `(38 kode)` dengan `(31 kode)`; hapus paragraf **Catatan penyesuaian spec** karena sudah diputuskan.

---

## Phase 2: User Story 1 — Pasang dari nol tanpa error (P1) 🎯

**Goal**: `npm install`, `npm run lint`, `npm run build` lulus dari clone bersih dengan satu lockfile.

- [x] T002 [US1] [AI Studio] Di `package.json`, hapus dari `dependencies`: `@google/genai`, `express`, `dotenv`, `motion`; hapus dari `devDependencies`: `esbuild`, `tsx`, `autoprefixer`, `@types/express`. Di `metadata.json`, ubah hanya `majorCapabilities` menjadi `[]`. Jangan mengubah skrip `dev` atau field lain.
- [x] T003 [US1] [AI Studio] Buat `.nvmrc` berisi `22`. Hapus `bun.lock`. Jalankan `npm install` sampai `package-lock.json` terbentuk. Pastikan preview aplikasi tetap berjalan.
- [x] T004 [US1] [Pemilik] 🚀 Push dengan pesan `chore(001): pindah ke npm dan bersihkan dependensi`. Daftar changed files yang benar: `package.json`, `package-lock.json` (Added), `bun.lock` (Deleted), `metadata.json`, `.nvmrc` (Added). Jika `vite.config.ts` atau `.env.example` ikut berubah, jangan push.
- [x] T005 [US1] [Claude] Verifikasi dari clone bersih: `npm ci`, `npm run lint`, `npm run build` lulus tanpa flag.

**Checkpoint**: US1 selesai (SC-001).

---

## Phase 3: User Story 3 — Tes dasar penilai misi (P2)

**Goal**: `npm test` berjalan tanpa browser dan jaringan; kondisi awal semua misi gagal, kunci misi 2.1–3.5 lulus.

- [x] T006 [US3] [AI Studio] Tambah `vitest` sebagai devDependency (versi yang mendukung Vite 8). Tambah skrip `"test": "vitest run"` di `package.json`. Buat `vitest.config.ts` terpisah dengan `test.environment: 'node'` dan `test.include: ['tests/**/*.test.ts']`. Jangan mengubah `vite.config.ts`.
- [x] T007 [P] [US3] [AI Studio] Buat `tests/fixtures/item-codes.json` berisi array semua `itemCode` dari `TRACK_REST_API_ITEMS` di `src/data/curriculum.ts` saat ini (31 kode), urut seperti di data. Ambil kodenya dengan mengimpor data, bukan membaca seluruh file.
- [x] T008 [P] [US3] [AI Studio] Buat `tests/missions.data.test.ts` yang memeriksa: `itemCode` unik; `slug` unik; setiap `chapterNumber` ada di `CHAPTER_SUMMARIES`; setiap kode di `tests/fixtures/item-codes.json` masih ada di data atau dipetakan oleh `DEPRECATED_ITEM_ALIASES` (`src/utils/storage.ts`) ke kode yang ada.
- [x] T009 [P] [US3] [AI Studio] Buat `tests/missions.grading.test.ts`: untuk setiap item bertipe `mission`, jalankan `initialRequest` lewat `executeVirtualRequest` (`src/engine/virtualRouter.ts`) dengan `createInitialVirtualState()` dan `DEFAULT_VARIABLES` (`src/utils/storage.ts`), lalu pastikan **tidak semua** `assertions` lulus. Untuk setiap misi yang punya `quickFillRequest`, jalankan dengan cara yang sama dan pastikan **semua** `assertions` lulus. Nama tes memuat `itemCode` agar mudah dilacak.

**Checkpoint**: `npm test` lulus; 25 tes kondisi awal + 10 tes kunci + tes data.

---

## Phase 4: User Story 2 — Setiap PR diperiksa otomatis (P1)

- [x] T010 [US2] [AI Studio] Buat `.github/workflows/ci.yml` sesuai plan D4: pemicu `pull_request` dan `push` ke `main`; `permissions: contents: read`; satu job bernama `ci` di `ubuntu-latest` dengan langkah `actions/checkout@v7`, `actions/setup-node@v7` (`node-version-file: .nvmrc`, `cache: npm`), `npm ci`, `npm run lint`, `npm run build`, `npm test`. Jangan memakai `pull_request_target`.
- [x] T011 [US2] [Pemilik] 🚀 Push dengan pesan `test(001): tambah Vitest, tes misi, dan CI`. Daftar changed files: `package.json`, `package-lock.json`, `vitest.config.ts`, `tests/` (3 file), `.github/workflows/ci.yml`. Lalu buka tab **Actions** di GitHub; job `ci` harus hijau.
- [x] T012 [US3] [Claude] Verifikasi dari clone: `npm test` lulus, dan mengubah sementara satu `quickFillRequest` membuat tes terkait gagal (tidak di-commit).

**Checkpoint**: CI hijau di `main`.

---

## Phase 5: User Story 4 (bagian 1) — Header dan akhir baris (P2)

- [x] T013 [P] [US4] [AI Studio] Di `public/_headers`, pertahankan 4 header yang ada dan tambahkan baris `Content-Security-Policy-Report-Only` dengan nilai persis seperti plan D5 (mode uji dulu).
- [x] T014 [P] [US4] [AI Studio] Buat `.gitattributes` berisi `* text=auto eol=lf`. Simpan ulang `AGENTS.md` dengan akhir baris LF tanpa mengubah isinya.
- [x] T015 [US4] [Pemilik] 🚀 Push dengan pesan `chore(001): CSP mode uji dan akhir baris LF`. Changed files: `public/_headers`, `.gitattributes`, `AGENTS.md`.
- [x] T016 [US4] [Claude] Verifikasi dari clone: CSP ada di `_headers`; `git ls-files --eol` tidak lagi menunjukkan `crlf`. Jika `AGENTS.md` masih CRLF, Claude memberi langkah perbaikan.

---

## Phase 6: User Story 5 — Dokumen sinkron (P3)

- [x] T017 [P] [US5] [AI Studio] `README.md`: tambah bagian instal (`npm install`), jalankan, tes (`npm test`), dan alur `main` → PR → `production`; ganti keterangan "mode terang bawaan" menjadi "tema mengikuti pengaturan perangkat, dengan tombol pengganti"; tulis jumlah langkah "31 langkah saat ini, menjadi 33 setelah 2 misi baru"; materi berikutnya "SQL, lalu Git", dan Linux CLI ditandai "belum diputuskan".
- [x] T018 [P] [US5] [AI Studio] `ops/QA_CHECKLIST.md`: sesuaikan tema dan jumlah langkah seperti T017; tambah butir cek "CSP aktif, konsol tanpa pelanggaran" dan "Giscus tampil di Blog".
- [x] T019 [P] [US5] [AI Studio] `CONTRIBUTING.md`: hapus undangan kontribusi kode penilai `.ts`; tulis bahwa kontribusi yang dibuka saat ini hanya tingkat 1 (typo, teks, artikel, glosarium).
- [x] T020 [P] [US5] [AI Studio] `.github/PULL_REQUEST_TEMPLATE.md`: tambah pernyataan lisensi (kode MIT, materi CC BY-SA 4.0) dan checklist: lint, build, tes lulus; tanpa rahasia; tidak menyentuh blok "Do not modify/remove".
- [x] T021 [US5] [AI Studio] Sesuaikan `docs/PRD_v2.md` untuk tema dan jumlah langkah, lalu pindahkan ke `catatan/PRD_v2.md` dan tambahkan baris paling atas: "Diarsipkan 2026-12. Sumber utama sekarang: `.specify/memory/constitution.md` dan `specs/`." Perbarui tautan ke file itu di `README.md` bila ada.
- [x] T022 [US5] [AI Studio] `catatan/catatan-sinkronisasi.md`: tambah ringkasan fitur 001. `AGENTS.md`: tambah bagian "Cek standar: `npm run lint`, `npm run build`, `npm test`".
- [x] T023 [US5] [Pemilik] 🚀 Push dengan pesan `docs(001): sinkron dokumen dan arsip PRD`. CI harus tetap hijau.

---

## Phase 7: User Story 2 dan 4 — Branch, Cloudflare, rilis

- [x] T024 [US2] [Pemilik] GitHub: buat branch `production` dari `main` (menu branch → ketik `production` → Create branch from main).
- [x] T025 [US2] [Pemilik] GitHub → Settings → Branches → **Add classic branch protection rule** untuk `production` sesuai plan D6 (PR wajib dengan 0 approval, status check `ci` wajib dan up to date, **Do not allow bypassing the above settings**, force push dan deletion mati).
- [x] T026 [US4] [Pemilik] Cloudflare → Workers & Pages → Create → Pages → Connect to Git → `bimofakot/dev-lab`. Production branch `production`, build command `npm run build`, output `dist`.
- [x] T027 [US5] [Pemilik] Cloudflare → proyek → Settings → Build → Build watch paths: Include `*`; Exclude `*.md`, `specs/*`, `.specify/*`, `catatan/*`, `docs/*`, `ops/*`, `.github/*`. Pastikan preview untuk branch non-produksi aktif.
- [x] T028 [US4] [Pemilik] Cloudflare → proyek → Custom domains → tambah `lab.massbim.my.id`; tunggu status Active.
- [x] T029 [US4] [Pemilik] Buka preview `main` dan situs produksi pertama; cek halaman Beranda, satu halaman misi (buka langsung dan refresh), dan Blog. Kirim screenshot konsol (F12) ke Claude untuk dicek pelanggaran CSP.
- [x] T030 [US4] [AI Studio] Setelah konsol bersih: di `public/_headers`, ganti nama header `Content-Security-Policy-Report-Only` menjadi `Content-Security-Policy`, nilai tetap. 🚀 Push dengan pesan `chore(001): aktifkan CSP`.
- [x] T031 [US4] [Pemilik] Buat PR `main` → `production`, tunggu `ci` hijau, merge (jangan squash pesan yang menghapus riwayat; pilih "Create a merge commit").
- [x] T032 [US4] [Claude] Verifikasi akhir: header `lab.massbim.my.id` memuat CSP, rute langsung tidak 404, dan satu push dokumen tidak memicu build (SC-004 sampai SC-006).

**Checkpoint**: Fitur 001 selesai; semua SC di spec terpenuhi.

---

## Dependensi dan Urutan

- Phase 1 → Phase 2 → Phase 3 → Phase 4 berurutan (CI butuh tes, tes butuh npm).
- Phase 5 dan Phase 6 boleh setelah Phase 4, urutannya bebas.
- Phase 7 setelah Phase 4–6; T024 harus sebelum T025 dan T026.
- Tugas bertanda [P] dalam satu phase boleh dikerjakan dalam satu perintah ("kerjakan tugas T007, T008, T009").
- Sebelum Cloudflare terhubung (T026), push tidak memakai kuota build.
