---
description: "Daftar tugas fitur 005: Dunia Kodepolis, Maskot Ping, Sapaan 'kamu', Tema Perangkat, Alur Pengguna Baru, Target Harian & 10 Lencana"
---

# Tasks: Dunia Kodepolis, Alur Pengguna Baru, Tema Perangkat, Target Harian & Lencana

**Input**: `specs/005-kodepolis-alur-baru-dan-lencana/spec.md`, `specs/005-kodepolis-alur-baru-dan-lencana/plan.md`, `.specify/memory/constitution.md` v1.1.0, dan `catatan/serah-terima.md`.  
**Prasyarat**: Fitur **`004-progres-xp-pangkat-dan-umpan`** sudah selesai (`T001`–`T012`) sehingga `getLocalDateKey`, `streak`, `usedQuickFill`, `firstTryBonus`, dan `trackRanks` sudah tersedia di repo untuk langsung dipakai di Phase 1 Fitur `005`.

**Tests**: Wajib (`constitution.md` Prinsip II, III, IV, V — resolusi tema `system`/`light`/`dark`, kompatibilitas mundur cadangan `massbim_lab_v3`, logika `dailyGoal` 3 tingkat + ganti hari lokal, evaluasi deterministik & monotonik 10 lencana, serta bebas kata sapaan `"Anda"`).

## Format dan Cara Pakai

- Format: `- [ ] T0xx [P?] [Story] Deskripsi`
- **[P]**: boleh dikerjakan bersamaan (file berbeda, tidak saling bergantung).
- Pemilik dapat memerintah **per tugas** (`"kerjakan tugas T001"`) atau **per fase** (`"kerjakan Phase 1"`).
- Setiap fase ditutup dengan `npm run lint`, `npm run build`, dan `npm test`, lalu laporan daftar file yang diubah serta cara pengecekannya.

---

## Phase 1: Tema Mengikuti Perangkat, Model Data & Katalog Kodepolis/Lencana (US1, US2, US4)

**Goal**: Fondasi tipe, penyimpanan `massbim_lab_v3` kompatibel mundur, anti-FOUC patuh CSP, metadata 8 kawasan Kodepolis, katalog 10 lencana, dan helper murni target harian + evaluasi lencana tersedia serta teruji.

- [x] T001 [P] [US2] Buat `public/theme-init.js` dan muat `<script src="/theme-init.js"></script>` di `index.html` (`plan.md` D1):
  - Baca `localStorage.getItem('massbim_lab_v3')` secara aman; terapkan class `.dark` bila `themeMode === 'dark'`, data lama `theme === 'dark'` tanpa `themeMode`, atau `prefers-color-scheme: dark` saat `themeMode` belum disetel / `'system'`.
  - Pastikan nol inline `<script>` baru agar tetap patuh `Content-Security-Policy: script-src 'self'` di `public/_headers`.
- [x] T002 [P] [US1][US4] Buat `src/data/kodepolis.ts` dan `src/data/badges.ts` (`plan.md` D2 & D4):
  - Di `src/data/kodepolis.ts`: definisikan `KODEPOLIS_CHAPTERS` untuk Bab 1–8 (`regionName`, `guardianName`, `pingIntro`) beserta helper `getKodepolisChapter(chapterNumber)`.
  - Di `src/data/badges.ts`: definisikan katalog deklaratif `BADGE_CATALOG` berisi tepat 10 lencana (`kemahiran` & `temuan`) lengkap dengan `id`, `title`, `category`, `description`, dan `iconKey`.
- [x] T003 [US2][US3][US4] Perbarui `src/types/lab.ts` dan `src/utils/storage.ts` (`plan.md` D1, D3, D4):
  - Di `src/types/lab.ts`: tambah `ThemeMode`, `OnboardingState`, `DailyGoalState`, `EarnedBadgeRecord`, serta field opsional `themeMode`, `onboarding`, `dailyGoal`, `earnedBadges` pada `ProgressStoreV3`.
  - Di `src/utils/storage.ts`: perbarui `ProgressStoreV3Schema` (semua field baru `.optional()`), tambah `getSystemPrefersDark` & `resolveTheme`, tambah helper `setDailyGoalTarget`, `reconcileDailyGoalForToday`, `recordDailyGoalStep`, dan tambah `evaluateUnlockedBadges` yang menggabungkan lencana terbuka secara monotonik.
- [x] T004 [US2][US3][US4] Perbarui `src/context/LabContext.tsx` (`plan.md` D1, D3, D4):
  - Tambah `themeMode`, `cycleThemeMode` (`system` → `light` → `dark`), dan listener `matchMedia('(prefers-color-scheme: dark)')` saat `themeMode === 'system'`.
  - Tambah aksi `saveOnboardingExperience`, `completeOnboardingIntro`, `updateDailyGoalTarget`, dan jalankan `recordDailyGoalStep` + `evaluateUnlockedBadges` pada `markItemCompleted` (beserta toast bila ada lencana baru terbuka) serta rekonsiliasi saat `visibilitychange` / `importBackup`.

**Checkpoint Phase 1**: `npm run lint`, `npm run build`, dan `npm test` lulus tanpa error.

---

## Phase 2: Maskot Ping, Sapaan *"kamu"*, & Alur Pengguna Baru di UI (US1, US2, US3)

**Goal**: Seluruh antarmuka memakai sapaan ramah *"kamu"*, menampilkan Ping & dunia Kodepolis dengan *"Praktik dulu, paham kemudian"*, menyediakan pengalih tema 3 mode, serta menghadirkan alur pengguna baru (*coba 1 request nyata → tanya pengalaman → kuis kondisional → pengenalan*).

- [x] T005 [P] [US1] Buat komponen `src/components/ui/PingMascot.tsx` (`plan.md` D2) dengan ilustrasi SVG geometris ringan (`aria-hidden="true"`, kontras terjaga di Daylight & Midnight) dan tagline **"Praktik dulu, paham kemudian"**.
- [x] T006 [US3] Perbarui `src/components/lab/HeroFlowSimulator.tsx` (`plan.md` D3):
  - Jalankan skenario lewat `executeVirtualRequest` (`src/engine/virtualRouter.ts`) pada `VirtualState` lokal terisolasi (tanpa `fetch()` dan tanpa memengaruhi state sandbox global).
  - Tambah minimal 1 kontrol cepat yang bisa diubah langsung oleh pengunjung (mis. pilih parameter kota atau toggle header `Authorization`) untuk merasakan respons Virtual Router nyata sebelum login.
- [x] T007 [US1][US3] Perbarui `src/components/lab/PlacementQuiz.tsx` dan `src/pages/LandingPage.tsx` (`plan.md` D2 & D3):
  - Terapkan alur bertahap non-blokir di `PlacementQuiz.tsx`: tanya pengalaman (*Baru mulai dari nol* vs *Sudah pernah pakai API*) → tampilkan 5 soal kuis **hanya** bila memilih berpengalaman → tampilkan pengenalan singkat bersama Ping + tautan langsung ke bab awal / rekomendasi.
  - Perbarui `LandingPage.tsx`: tampilkan Ping + tagline *"Praktik dulu, paham kemudian"*, kartu **Lanjutkan Belajar** bertema kawasan Kodepolis aktif saat `completedCount > 0`, dan ganti seluruh `"Anda"` → `"kamu"`.
- [x] T008 [US1][US2][US4] Perbarui `src/components/layout/AppShell.tsx` dan `src/pages/TrackPage.tsx` (`plan.md` D1, D2, D4):
  - Di `AppShell.tsx`: ganti pengalih tema menjadi 3 mode (`Sistem` / `Daylight` / `Midnight`) dengan ikon + label jelas, dan seragamkan teks footer menjadi `"kamu"`.
  - Di `TrackPage.tsx`: tampilkan pengantar Ping + label kawasan Kodepolis & penjaga suasana per bab, kontrol **Target Harian** 3 tingkat (`Santai 1` / `Rutin 2` / `Fokus 3` langkah/hari), dan panel **Lencana Kemahiran & Temuan (`x/10`)** yang ramah keyboard & `prefers-reduced-motion`.

**Checkpoint Phase 2**: `npm run lint`, `npm run build`, dan `npm test` lulus penuh.

---

## Phase 3: Penyeragaman Sapaan *"kamu"* di Seluruh Halaman/Materi, Tes Otomatis & Dokumen (US1..US4)

**Goal**: Seluruh sisa kata `"Anda"` di UI, kurikulum, blog, router virtual, dan 6 file misi JSON diseragamkan menjadi `"kamu"`, seluruh logika Fitur `005` diuji otomatis di Vitest, dan dokumen proyek mutakhir.

- [x] T009 [P] [US1] Ganti sapaan `"Anda"` → `"kamu"` secara terarah (edit baris terkait saja, tanpa menulis ulang seluruh file besar) dan rapikan catatan Rilis 3 lama di `ChangelogPage`:
  - `src/pages/BlogPage.tsx`, `src/pages/SupportPages.tsx` (sekalian selaraskan daftar Rilis 3 di `ChangelogPage` ke `PRD_v2.md`: **SQL WASM, lalu Git**; *Linux CLI belum diputuskan*), `src/components/modals/BackupModal.tsx`, `src/components/lab/FoundationLab.tsx`;
  - `src/data/curriculum.ts`, `src/data/blogPosts.ts`, `src/engine/virtualRouter.ts`;
  - 6 file JSON misi: `misi-3.3.json`, `misi-4.3.json`, `misi-5.1.json`, `misi-6.1.json`, `misi-7.3.json`, `misi-8.2.json`.
- [x] T010 [P] [US1..US4] Buat `tests/onboarding-theme-badges.test.ts` (`plan.md` D5) untuk memverifikasi otomatis:
  - `resolveTheme` + `loadProgressStore` / `importProgressJson` untuk `themeMode` (`system`, `light`, `dark`, dan cadangan lama tanpa `themeMode`).
  - `setDailyGoalTarget`, `reconcileDailyGoalForToday`, dan `recordDailyGoalStep` (target 1/2/3 & reset pergantian hari lokal).
  - Evaluasi deterministik seluruh 10 lencana di `BADGE_CATALOG` + sifat monotonik `earnedBadges`.
  - Kelengkapan 8 kawasan di `KODEPOLIS_CHAPTERS` dan kepatuhan zero-`"Anda"` pada narasi UI, blog, kurikulum, `virtualRouter.ts`, dan 27 berkas JSON misi.
- [x] T011 [US1..US4] Sinkronkan ringkasan Fitur `005` (beserta catatan Rilis 1 tuntas siap menuju Rilis 2 di `006+`) pada `README.md`, `catatan/serah-terima.md`, dan `catatan/catatan-sinkronisasi.md`, lalu jalankan verifikasi akhir `npm run lint`, `npm run build`, dan `npm test`.
- [ ] T012 [Pemilik] Verifikasi preview AI Studio pada `/` (coba request nyata di `HeroFlowSimulator`, alur *Baru mulai* vs *Sudah pernah* + Ping, tema otomatis perangkat + 3 mode pengalih tanpa error CSP di F12), `/track/rest-api` (8 kawasan Kodepolis, Target Harian 1/2/3, Galeri 10 Lencana), serta halaman misi/blog bersapaan *"kamu"*; saat siap 🚀 Push ke `main`, cek CI hijau & preview Cloudflare, lalu buat **1 PR `main` → `production` dan merge** untuk menuntaskan **Tonggak Rilis 1** (`003` + `004` + `005` sekaligus, hemat kuota build sebelum masuk Rilis 2).

**Checkpoint Phase 3**: Seluruh `SC-001` s.d. `SC-005` terpenuhi; Rilis 1 matang penuh di `production` dan siap merancang serta mengerjakan Rilis 2 (`006+`).

---

## Dependensi, Urutan & Pengingat PR Merge

- **Fitur `004` sudah tuntas**, sehingga `"kerjakan Phase 1"` dapat langsung dijalankan.
- **Phase 1 (`T001`–`T004`)** harus tuntas sebelum Phase 2 agar tipe, skema `massbim_lab_v3`, dan aksi `LabContext` siap dikonsumsi komponen UI.
- **Phase 2 (`T005`–`T008`)** dan **Phase 3 (`T009`–`T011`)** dapat memanfaatkan `[P]` untuk pekerjaan pada file independen.
- **Ritme Push & PR Merge (hemat kuota Cloudflare + aman arsitektur):**
  - **Jangan** push ke `main` setiap selesai 1 tugas kecil; verifikasi per fase cukup lokal (`lint`, `build`, `test`) + preview AI Studio.
  - **Jangan** menunda PR merge ke `production` sampai Fitur `010`, karena `006+` mengubah arsitektur dari SPA statis ke Cloudflare Workers + D1 + OAuth (Rilis 2) dan `008+` ke WASM Worker (Rilis 3).
  - Lakukan PR merge **`main` → `production`** per tonggak stabil: setelah **`005`** (penutup Rilis 1 statis), lalu setelah **`006`** (Akun/D1/Sync), setelah **`007`** (Ujian Server/Sertifikat), dan per track Rilis 3 (**`008+`**).
