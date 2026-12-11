---
description: "Daftar tugas fitur 004: Sinkronisasi UI 33 Langkah, Sistem XP 10/20/30, Pangkat Kemajuan, Streak Harian & Umpan RSS/Sitemap"
---

# Tasks: Progres, XP 10/20/30, Pangkat Kemajuan, Streak & Umpan RSS/Sitemap

**Input**: `specs/004-progres-xp-pangkat-dan-umpan/spec.md`, `specs/004-progres-xp-pangkat-dan-umpan/plan.md`, `.specify/memory/constitution.md` v1.1.0, dan `catatan/serah-terima.md`.

**Tests**: Wajib (`constitution.md` Prinsip II & V — tes unit XP 10/20/30 + `+5` + *Isi Contoh* + klaim selisih, pangkat monotonik, streak/freeze waktu setempat, kompatibilitas mundur cadangan `massbim_lab_v3`, serta validasi isi `rss.xml` & `sitemap.xml`).

## Format dan Cara Pakai

- Format: `- [ ] T0xx [P?] [Story] Deskripsi`
- **[P]**: boleh dikerjakan bersamaan (file berbeda, tidak saling bergantung).
- Pemilik dapat memerintah **per tugas** (`"kerjakan tugas T001"`) atau **per fase** (`"kerjakan Phase 1"`).
- Setiap fase ditutup dengan `npm run lint`, `npm run build`, dan `npm test`, lalu laporan daftar file yang diubah serta cara pengecekannya.

---

## Phase 1: Model Progres, XP, Pangkat Kemajuan & Streak Lokal (US2, US3)

**Goal**: Skema `massbim_lab_v3` tetap kompatibel mundur sekaligus mendukung perhitungan XP 10/20/30 + bonus `+5` + penalti *Isi Contoh*, pangkat monotonik `Pendatang`–`Arsitek`, dan streak harian lokal + 2 *Streak Freeze*.

- [x] T001 [US2][US3] Perbarui tipe di `src/types/lab.ts` (`plan.md` D2 & D3):
  - Tambah field opsional `usedQuickFill?: boolean`, `firstTryBonus?: boolean`, `baseXpAwarded?: number` pada `CompletedProgressRecord`.
  - Tambah interface `DailyStreakState` serta field opsional `trackRanks?: Record<string, number>` dan `streak?: DailyStreakState` pada `ProgressStoreV3`.
- [x] T002 [US2][US3] Perbarui `src/utils/storage.ts` (`plan.md` D2 & D3):
  - Tambah field opsional baru ke `ProgressStoreV3Schema` agar berkas cadangan `massbim_lab_v3` versi lama tetap lolos `safeParse` tanpa menurunkan XP/pangkat.
  - Tambah helper `calculateAwardedXp` dan `applyItemCompletion` (XP `base/2` untuk *Isi Contoh*, `+5` untuk percobaan pertama yang bersih, klaim selisih satu kali saat diulang mandiri, tidak pernah turun).
  - Ganti `getLearnerRank` dengan `getTrackRank` (6 jenjang Bahasa Indonesia: `Pendatang`, `Penjelajah`, `Perakit`, `Penguji`, `Penjaga`, `Arsitek` berdasarkan jumlah bab selesai & `Math.max` terhadap pangkat tersimpan).
  - Tambah `getLocalDateKey`, `diffLocalDays`, `reconcileStreakForToday`, dan `recordDailyStreakActivity` (kalender lokal `YYYY-MM-DD`, maksimal 2 *Streak Freeze*, proteksi anti-konsumsi ganda, isi ulang +1 setiap kelipatan 7 hari hingga batas 2, serta `longestStreak` tidak pernah turun).
- [x] T003 [US2][US3] Perbarui `src/context/LabContext.tsx` (`plan.md` D2 & D3):
  - Hubungkan `markItemCompleted(itemCode, baseXp, options?)` untuk memperbarui `completedItems`, `trackRanks['rest-api']`, dan `streak`, serta mengembalikan info hasil XP (`addedXp`, `firstTryBonus`, `upgradedFromQuickFill`, `alreadyCompleted`).
  - Hitung `rank` per materi `rest-api` dari jumlah bab selesai + penguncian `store.trackRanks?.['rest-api']`.
  - Tambah sinkronisasi tanggal lokal lewat `visibilitychange` dan `focus` agar pergantian hari pukul `00.00` langsung terekonsiliasi.
  - Pastikan `importBackup` ikut menormalisasi `trackRanks` dan merekonsiliasi `streak` tanpa menurunkan capaian.
- [x] T004 [P] [US2][US3] Buat `tests/progress-and-rank.test.ts` untuk menguji penuh `calculateAwardedXp`, `applyItemCompletion`, kompatibilitas mundur `importProgressJson` v3 lama, 6 jenjang `getTrackRank` + anti-turun, serta skenario lengkap `reconcileStreakForToday` & `recordDailyStreakActivity`.

**Checkpoint Phase 1**: `npm run lint`, `npm run build`, dan `npm test` lulus penuh dengan seluruh unit tes `progress-and-rank.test.ts` hijau.

---

## Phase 2: Normalisasi XP Kurikulum, UI Misi & Sinkronisasi 33 Langkah (US1, US2, US3)

**Goal**: Seluruh 33 langkah kurikulum memakai XP `10/20/30`, *Isi Contoh* dan percobaan pertama dilacak jujur di `MissionPage` & `FoundationLab`, dan seluruh UI menampilkan angka `33` langkah, pangkat Bahasa Indonesia, `{totalXp} XP`, serta streak harian dengan bersih.

- [x] T005 [P] [US2] Ubah nilai `xp` 6 fondasi Bab 1 di `src/data/curriculum.ts` (`FOUNDATION_ITEMS`) menjadi `10` (edit terarah pada 6 baris `xp:`, tanpa menulis ulang seluruh file).
- [x] T006 [P] [US2] Ubah nilai `xp` pada 27 berkas `content/rest-api/missions/*.json` menjadi `10` (Bab 2), `20` (Bab 3–6), dan `30` (Bab 7–8), sehingga total dasar `TOTAL_TRACK_XP` menjadi `610 XP`.
- [x] T007 [US2] Perbarui `src/components/lab/FoundationLab.tsx` dan `src/pages/MissionPage.tsx` (`plan.md` D4):
  - Di `FoundationLab.tsx`: lacak kesalahan pemilihan opsi / validasi JSON sebelum selesai dan kirim `isFirstTry` lewat `onComplete(isFirstTry)`.
  - Di `MissionPage.tsx`: lacak `usedQuickFill` (reset saat `handleResetMission`), tampilkan info jelas pada bantuan *Isi Contoh* bahwa bantuan ini memberi setengah XP (dapat dilengkapi ulang tanpa bantuan), kirim `{ isFirstTry: failedAttempts === 0, usedQuickFill }` ke `markItemCompleted`, dan tampilkan toast sesuai hasil XP (bonus `+5`, reguler, setengah XP, atau selisih pengulangan).
- [x] T008 [P] [US1][US2][US3] Perbarui `src/pages/TrackPage.tsx`, `src/pages/LandingPage.tsx`, `src/components/layout/AppShell.tsx`, dan `src/pages/SupportPages.tsx` (`plan.md` D1 & D4):
  - Gunakan angka dinamis `foundationCount` (`6`), `missionCount` (`27`), dan total (`33`) di `TrackPage.tsx` dan `LandingPage.tsx`.
  - Perbarui `ChangelogPage` di `src/pages/SupportPages.tsx` menjadi `33 Langkah` (`27 Misi Praktik`) dan catat pembaruan Fitur `004`.
  - Tampilkan `{totalXp} XP` (tanpa pembilang `/TOTAL_TRACK_XP` yang menyesatkan saat ada bonus `+5`), pangkat `rank.title` + bab selesai di `TrackPage.tsx`, dan indikator *Streak* + *Freeze* yang ringkas serta aksesibel di `AppShell.tsx` & `TrackPage.tsx`.

**Checkpoint Phase 2**: `npm run lint`, `npm run build`, dan `npm test` (termasuk seluruh 27 misi JSON dan validasi kurikulum) lulus.

---

## Phase 3: Umpan RSS 2.0, Sitemap XML, Tes Konsistensi & Dokumen (US4, US1..US3)

**Goal**: `/blog/rss.xml` dan `/sitemap.xml` berisi lengkap 8 artikel blog teknis, tautan autodiscovery terpasang di `index.html`, tes konsistensi otomatis lulus, dan dokumen proyek sinkron.

- [x] T009 [P] [US4] Perbarui `public/blog/rss.xml`, `public/sitemap.xml`, dan `index.html` (`plan.md` D5):
  - Isi 8 `<item>` di `public/blog/rss.xml` dengan `xmlns:atom`, `<atom:link>`, `<lastBuildDate>`, `<guid isPermaLink="true">`, `<pubDate>` RFC 822/1123 `+0700`, dan `&amp;` ter-escape.
  - Tambah 8 URL `/blog/<slug>` + `<lastmod>` ke `public/sitemap.xml`.
  - Tambah `<link rel="alternate" type="application/rss+xml" ...>` di `index.html` tanpa mengubah struktur meta/LD+JSON yang sudah ada.
- [x] T010 [P] [US1][US2][US4] Buat `tests/feeds-and-curriculum.test.ts` untuk memverifikasi otomatis:
  - Total 33 langkah (`6` fondasi @ `10 XP` + `27` misi @ `10/20/30 XP`, `TOTAL_TRACK_XP === 610`).
  - Sinkronisasi penuh 8 artikel `BLOG_POSTS` ke `public/blog/rss.xml` (format `<pubDate>` RFC 822 valid & `<guid>`) dan `public/sitemap.xml`, serta tag RSS alternate di `index.html`.
- [x] T011 [US1..US4] Sinkronkan catatan status di `README.md`, `catatan/serah-terima.md`, dan `catatan/catatan-sinkronisasi.md`, lalu jalankan verifikasi akhir `npm run lint`, `npm run build`, dan `npm test`.
- [x] T012 [Pemilik] Verifikasi preview AI Studio pada `/`, `/track/rest-api` (33 langkah, 6 Fondasi + 27 Misi, pangkat `Pendatang`–`Arsitek`, streak), uji langsung misi `quick-fill` (dengan & tanpa *Isi Contoh* + Reset Misi), impor cadangan JSON lama, dan akses `/blog/rss.xml` + `/sitemap.xml`; saat siap 🚀 Push ke `main`, cek CI hijau, lalu PR `main` → `production` & merge.

**Checkpoint Phase 3**: Seluruh `SC-001` s.d. `SC-005` terpenuhi; fitur `004` siap diuji preview & dipush pemilik.

---

## Dependensi dan Urutan

- **Phase 1 (`T001` → `T002` → `T003`, lalu `T004`)** harus tuntas dulu sebelum Phase 2 agar API `LabContext` dan helper XP/pangkat/streak siap dipakai di halaman dan komponen.
- Di **Phase 2**: `T005` dan `T006` dapat dikerjakan bersamaan (`[P]`), disusul `T007` dan `T008`.
- Di **Phase 3**: `T009` dan `T010` dapat dikerjakan bersamaan (`[P]`), lalu ditutup `T011`.
