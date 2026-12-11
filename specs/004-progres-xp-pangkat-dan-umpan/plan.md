---
description: "Rencana implementasi fitur 004: Sinkronisasi 33 Langkah, XP 10/20/30, Pangkat Kemajuan, Streak Harian & Umpan RSS/Sitemap"
---

# Implementation Plan: Progres, XP 10/20/30, Pangkat Kemajuan, Streak & Umpan RSS/Sitemap

**Branch**: `main` | **Date**: 2026-12-11 | **Spec**: `specs/004-progres-xp-pangkat-dan-umpan/spec.md`  
**Input**: `specs/004-progres-xp-pangkat-dan-umpan/spec.md`, `.specify/memory/constitution.md` v1.1.0, `catatan/serah-terima.md`, serta audit kode nyata (`src/types/lab.ts`, `src/utils/storage.ts`, `src/context/LabContext.tsx`, `src/data/curriculum.ts`, `content/rest-api/missions/*.json`, `src/pages/MissionPage.tsx`, `src/components/lab/FoundationLab.tsx`, `src/pages/TrackPage.tsx`, `src/pages/LandingPage.tsx`, `src/pages/SupportPages.tsx`, `src/components/layout/AppShell.tsx`, `src/data/blogPosts.ts`, `public/blog/rss.xml`, `public/sitemap.xml`, `index.html`).

---

## Summary

Menyelesaikan penyelarasan sistem progres, gamifikasi yang jujur, dan keterbacaan umpan publik pada Rilis 1 tanpa menambah dependensi npm baru maupun memecahkan cadangan `massbim_lab_v3` pengguna lama:
1. Menyeragamkan angka langkah Track 1 (`33` langkah = `6` fondasi + `27` misi) di `TrackPage`, `LandingPage`, dan `ChangelogPage`.
2. Menormalisasi XP kurikulum ke skala `10 / 20 / 30` (total dasar `610 XP`), menambahkan bonus `+5` untuk percobaan pertama yang bersih, serta mekanisme separuh XP dan klaim selisih satu kali untuk bantuan *Isi Contoh*.
3. Mengganti pangkat berbasis XP berbahasa Inggris dengan pangkat Bahasa Indonesia berbasis jumlah bab tuntas (`Pendatang` → `Arsitek`, monotonik tidak pernah turun) serta menambahkan *daily streak* lokal berbasis kalender setempat `YYYY-MM-DD` dan maksimal `2` *Streak Freeze*.
4. Mengisi lengkap 8 artikel ke `public/blog/rss.xml` (RSS 2.0 + RFC 822), `public/sitemap.xml`, dan `<link rel="alternate">` di `index.html`, beserta tes otomatis Vitest penuh.

---

## Technical Context

- **Language/Framework**: TypeScript, React 19, React Router 7, Vite 8, Zod, Vitest (`tests/`).
- **Storage**: `localStorage` kunci `massbim_lab_v3` (tetap `schemaVersion: 3` dengan field baru bersifat opsional agar impor cadangan lama tetap valid 100%).
- **Constraints**:
  - `constitution.md` Prinsip I & II: tidak mengubah kode `itemCode` lama, progres/XP/pangkat tidak pernah turun, tidak ada modal pemblokir atau login di Rilis 1.
  - `constitution.md` Prinsip III & IV: Bahasa Indonesia ramah ("kamu"), istilah industri tetap Inggris (`Streak Freeze`, `RSS`, `Sitemap`), informasi status memakai ikon + teks (bukan warna saja), kontras minimal 4,5:1, tetap responsif mobile/laptop/desktop.
  - `AGENTS.md`: dilarang menyentuh `vite.config.ts`, `metadata.json`, atau skrip `dev` di `package.json`; hanya menyentuh baris spesifik pada file besar seperti `src/data/curriculum.ts` (tidak menulis ulang keseluruhan isi file besar tanpa alasan).
- **Dependencies**: Nol dependensi npm tambahan (`lucide-react` sudah menyediakan `Flame`, `Award`, `Shield`, dll. bila diperlukan).

---

## Constitution Check

| Prinsip | Kepatuhan | Catatan |
|---|---|---|
| I. Praktik Aman di Browser | Lulus | 100% lokal di `localStorage` (`massbim_lab_v3`); impor cadangan lama tetap aman via Zod; nol `fetch()` eksternal; nol modal pemblokir. |
| II. Penilaian yang Jujur | Lulus | Bonus `+5` hanya untuk percobaan pertama yang bersih; *Isi Contoh* memberi setengah XP dan hanya bisa dilengkapi satu kali saat diulang mandiri; pangkat dihitung dari bab tuntas dan tidak pernah turun. |
| III. Bahasa dan Nada | Lulus | Pangkat memakai istilah Bahasa Indonesia (`Pendatang`–`Arsitek`); pesan toast dan penjelas *Isi Contoh* / *Streak* memakai sapaan ramah "kamu" dengan istilah industri Inggris yang wajar. |
| IV. Ramah untuk Semua Pengguna | Lulus | Indikator streak, freeze, pangkat, dan status *Isi Contoh* memakai teks + ikon dengan kontras terang/gelap yang terjaga. |
| V. Sederhana dan Terverifikasi | Lulus | Nol paket baru; seluruh logika XP, pangkat monotonik, streak/freeze, dan sinkronisasi RSS/sitemap diuji lewat Vitest + `lint` + `build`. |

---

## Keputusan Desain & Arsitektur

### D1. Penyeragaman Angka 33 Langkah di UI
- **`src/pages/TrackPage.tsx`**:
  - Hitung `foundationCount`, `missionCount`, dan `totalCount` dari `TRACK_REST_API_ITEMS` daripada menulis angka keras `31` / `25`.
  - Perbarui subjudul Track 1 menjadi `${CHAPTER_SUMMARIES.length} Bab progresif (${foundationCount} Fondasi Visual + ${missionCount} Misi Praktik)` dan tab filter menjadi `Semua (${totalCount})`, `Fondasi Bab 1 (${foundationCount})`, `Misi Praktik (${missionCount})`.
- **`src/pages/LandingPage.tsx`**:
  - Hitung `foundationCount` dan `missionCount` dari `TRACK_REST_API_ITEMS` agar kartu ringkasan menampilkan `${foundationCount} Fondasi + ${missionCount} Misi`.
- **`src/pages/SupportPages.tsx` (`ChangelogPage`)**:
  - Perbarui entri `Rilis 1 · v2.0.0` dari `31 Langkah` / `25 Misi Praktik` menjadi `33 Langkah` / `27 Misi Praktik`, dan tambahkan poin singkat pembaruan sistem XP 10/20/30, pangkat progresif, streak lokal, dan RSS/sitemap pada Rilis 1.

### D2. Skala XP `10 / 20 / 30` di Kurikulum & Logika Penghargaan XP
- **Pemetaan nilai `xp` di seluruh 33 langkah (`610 XP` dasar total):**
  - **10 XP (Dasar — 11 langkah = 110 XP):**
    - `src/data/curriculum.ts` (`FOUNDATION_ITEMS`): `bab1-01` s.d. `bab1-06` (6 fondasi → masing-masing `10` XP).
    - `content/rest-api/missions/misi-2.1.json` s.d. `misi-2.5.json` (5 misi Bab 2 → masing-masing `10` XP).
  - **20 XP (Menengah — 16 langkah = 320 XP):**
    - `misi-3.1.json` s.d. `misi-3.6.json` (6 misi Bab 3 → masing-masing `20` XP).
    - `misi-4.1.json` s.d. `misi-4.4.json` (4 misi Bab 4 → masing-masing `20` XP).
    - `misi-5.1.json` s.d. `misi-5.3.json` (3 misi Bab 5 → masing-masing `20` XP).
    - `misi-6.1.json` s.d. `misi-6.3.json` (3 misi Bab 6 → masing-masing `20` XP).
  - **30 XP (Produksi & Capstone — 6 langkah = 180 XP):**
    - `misi-7.1.json` s.d. `misi-7.4.json` (4 misi Bab 7 → masing-masing `30` XP).
    - `misi-8.1.json` s.d. `misi-8.2.json` (2 capstone Bab 8 → masing-masing `30` XP).
  - *Catatan:* Saat mengubah `src/data/curriculum.ts`, hanya menyentuh 6 baris `xp:` di `FOUNDATION_ITEMS` menggunakan edit terarah (`multi_replace_file_content`).
- **Tipe & Skema (`src/types/lab.ts` & `src/utils/storage.ts`):**
  - `CompletedProgressRecord`:
    ```ts
    export interface CompletedProgressRecord {
      xp: number;
      completedAt: string;
      usedQuickFill?: boolean;
      firstTryBonus?: boolean;
      baseXpAwarded?: number;
    }
    ```
  - Di `ProgressStoreV3Schema`, seluruh field tambahan dibuat `.optional()` agar file cadangan JSON versi sebelumnya yang hanya punya `{ xp, completedAt }` tetap 100% lolos validasi `importProgressJson` dan `loadProgressStore`.
- **Helper Murni `calculateAwardedXp` & `applyItemCompletion` (`src/utils/storage.ts`):**
  - `calculateAwardedXp({ baseXp, isFirstTry, usedQuickFill })`:
    - Jika `usedQuickFill`: `{ xp: Math.floor(baseXp / 2), firstTryBonus: false, baseXpAwarded: baseXp }` (nilai genap 10/20 menghasilkan 5/10 persis).
    - Jika `isFirstTry && !usedQuickFill`: `{ xp: baseXp + 5, firstTryBonus: true, baseXpAwarded: baseXp }`.
    - Selain itu: `{ xp: baseXp, firstTryBonus: false, baseXpAwarded: baseXp }`.
  - **Aturan `markItemCompleted(itemCode, baseXp, options?)` di `LabContext.tsx` (dibantu fungsi murni di `storage.ts` agar mudah diuji unit):**
    - Kembalikan hasil terstruktur `{ addedXp: number; awardedXp: number; upgradedFromQuickFill: boolean; firstTryBonus: boolean; alreadyCompleted: boolean }`:
    - Jika item **belum pernah selesai**: simpan record baru dan kembalikan `addedXp = awardedXp`.
    - Jika item **sudah selesai** sebelumnya (`existing`):
      - Bila `existing.usedQuickFill === true` **dan** penyelesaian baru `usedQuickFill === false`:
        - Hitung `upgradedXp = Math.max(existing.xp, baseXp)` (tanpa bonus `+5` karena pengulangan).
        - `addedXp = Math.max(0, upgradedXp - existing.xp)`.
        - Simpan record terbaru (`xp: upgradedXp`, `usedQuickFill: false`, `firstTryBonus: existing.firstTryBonus ?? false`, `baseXpAwarded: baseXp`).
      - Bila selain kondisi upgrade di atas (mis. mengulang misi yang sudah dikerjakan mandiri atau mengulang lagi dengan *Isi Contoh*):
        - XP **tidak berubah** (`addedXp = 0`, `xp` tidak pernah turun).

### D3. Pangkat Kemajuan Per Materi & Streak Harian Lokal
- **Pangkat Berbasis Kemajuan (`src/utils/storage.ts`):**
  - Tambah konstanta `TRACK_RANK_TIERS` (6 jenjang):
    - `0`: `Pendatang` (0 bab tuntas)
    - `1`: `Penjelajah` (≥ 1 bab tuntas penuh)
    - `2`: `Perakit` (≥ 3 bab tuntas penuh)
    - `3`: `Penguji` (≥ 5 bab tuntas penuh)
    - `4`: `Penjaga` (≥ 7 bab tuntas penuh)
    - `5`: `Arsitek` (seluruh 8 bab tuntas penuh)
  - Tambah fungsi murni `countCompletedChapters(completedItems, chaptersMeta)` (menerima peta item per bab dari `curriculum.ts` sehingga `storage.ts` tetap ringan dan bebas *circular dependency* bila diparameterkan atau hanya memakai daftar itemCode per bab).
    - *Cek dependensi:* `curriculum.ts` mengimpor `missions.ts`; `storage.ts` belum mengimpor `curriculum.ts`. Agar tidak ada risiko impor melingkar atau membebani unit test storage, `storage.ts` dapat mengekspor fungsi `getTrackRank(completedChapters, totalChapters, storedHighestTier?)` (atau menerima array ringkas `chapterItemCodes`), dan `LabContext.tsx` meneruskan pengelompokan bab dari `TRACK_REST_API_ITEMS` ke `getTrackRank`. Ini membuat unit test di `tests/` sangat bersih dan tidak membebani bundle!
  - Tambah field opsional `trackRanks?: Record<string, number>` di `ProgressStoreV3` dan `ProgressStoreV3Schema`.
  - Nilai efektif untuk Track 1 selalu `Math.max(storedTier, computedTier)` dan diperbarui otomatis saat ada penyelesaian baru atau saat `importProgressJson` — sehingga pangkat **tidak pernah turun**.
- **Streak Harian Lokal + Streak Freeze (`src/utils/storage.ts` & `src/context/LabContext.tsx`):**
  - Konstanta `MAX_STREAK_FREEZES = 2`.
  - Helper tanggal lokal murni `getLocalDateKey(date = new Date())` mengembalikan `YYYY-MM-DD` berdasarkan `date.getFullYear()`, `date.getMonth() + 1`, `date.getDate()`, serta `diffLocalDays(fromKey, toKey)` berbasis `Date.UTC(y, m - 1, d)` (aman terhadap perubahan jam DST atau jam lokal karena memakai komponen tanggal kalender yang sudah diekstrak).
  - `createDefaultStreakState()`: `{ currentStreak: 0, longestStreak: 0, lastActiveDate: null, freezesRemaining: MAX_STREAK_FREEZES, freezeUsedDates: [] }`.
  - `reconcileStreakForToday(streak, todayKey)`:
    - Jika `lastActiveDate === null` atau `diff <= 1`: tidak ada perubahan (masih aktif hari ini atau kemarin).
    - Jika `diff > 1`: `missedDays = diff - 1`.
      - Jika `missedDays <= streak.freezesRemaining`: streak dipertahankan sementara hingga akhir hari ini tidak hangus? Lebih bersih dan deterministik: langsung konsumsi `missedDays` freeze saat rekonsiliasi atau konsumsi saat dicek sehingga baik saat membuka halaman maupun saat menyelesaikan langkah tidak terjadi konsumsi freeze dua kali!
      - *Cara anti-konsumsi-ganda yang paling bersih:* saat `reconcileStreakForToday` memakai `missedDays` freeze untuk menjembatani hari yang terlewat hingga kemarin (`yesterdayKey`), ia memajukan `lastActiveDate` ke `yesterdayKey` (atau mencatat `bridgedUntilDate`) sehingga jika pengguna hanya membuka halaman dua kali di hari `todayKey`, freeze tidak berkurang dua kali; dan bila pengguna menyelesaikan langkah pada `todayKey`, `diffLocalDays(yesterdayKey, todayKey) === 1` sehingga `currentStreak` langsung naik `+1` dan `lastActiveDate` menjadi `todayKey`!
      - Jika `missedDays > streak.freezesRemaining`: `currentStreak` menjadi `0`, `longestStreak` tetap utuh.
  - `recordDailyStreakActivity(streak, todayKey)`:
    - Jalankan rekonsiliasi hingga `todayKey`.
    - Jika `lastActiveDate === todayKey`: kembalikan apa adanya (aktivitas hari ini sudah tercatat).
    - Jika `lastActiveDate === yesterdayKey` (baik dari aktivitas kemarin maupun setelah dijembatani *Streak Freeze*): `nextStreak = currentStreak + 1`; jika `nextStreak % 7 === 0`, isi ulang `freezesRemaining = Math.min(2, freezesRemaining + 1)`.
    - Jika baru mulai atau baru ter-reset (`currentStreak === 0`): `nextStreak = 1`.
    - Perbarui `longestStreak = Math.max(longestStreak, nextStreak)` dan `lastActiveDate = todayKey`.
  - Di `LabContext.tsx`:
    - Panggil `reconcileStreakForToday` saat inisialisasi store, impor cadangan, dan melalui `document.addEventListener('visibilitychange', ...)` + `window.addEventListener('focus', ...)` agar perpindahan hari pukul `00.00` waktu setempat langsung tercermin tanpa *reload*.

### D4. Pelacakan *Isi Contoh* & Pembaruan UI (`MissionPage.tsx`, `FoundationLab.tsx`, `AppShell.tsx`, `TrackPage.tsx`, `LandingPage.tsx`)
- **`src/pages/MissionPage.tsx`:**
  - Tambah `usedQuickFill` (`useState(false)`), set `true` saat tombol *Isi Contoh* diklik, dan reset ke `false` saat `handleResetMission()` dipanggil.
  - Tambah keterangan teks kecil di area bantuan *Isi Contoh* bahwa memakai *Isi Contoh* memberi setengah XP (`baseXp / 2`), dan jika nanti ingin mengklaim sisa XP penuhnya dapat menekan **Reset Misi** lalu mengerjakan tanpa *Isi Contoh*.
  - Saat `allPass` di `handleExecuted`, panggil `markItemCompleted(item.itemCode, item.xp, { isFirstTry: failedAttempts === 0, usedQuickFill })` dan tampilkan pesan toast yang jujur sesuai hasil (`+15 XP (Bonus percobaan pertama +5 XP)`, `+10 XP`, `+5 XP (setengah XP karena memakai Isi Contoh)`, atau `+5 XP tambahan dari pengulangan tanpa Isi Contoh!`).
- **`src/components/lab/FoundationLab.tsx` & `MissionPage.tsx` (untuk `type === 'foundation'`):**
  - Tambah state `hasMistake` pada `FoundationLab` (diset `true` bila pelajar mengklik opsi jawaban salah pada `flow`/`naming`/`url-pii`/`headers-body`/`status-rfc9457` atau gagal validasi saat menekan `Periksa JSON & ISO 8601` pada `json-iso`).
  - Kirim `(isFirstTry: !hasMistake)` ke callback `onComplete(isFirstTry)` agar fondasi Bab 1 ikut mendukung bonus percobaan pertama `+5 XP` secara jujur.
- **`src/components/layout/AppShell.tsx`, `src/pages/TrackPage.tsx`, `src/pages/LandingPage.tsx`:**
  - Tampilkan `{totalXp} XP` (menghapus pembilang `/{TOTAL_TRACK_XP}` agar bonus `+5` tidak menimbulkan tampilan membingungkan seperti `645/610 XP`).
  - Tampilkan info `rank.title` (dengan keterangan bab tuntas di `TrackPage.tsx`, mis. `Pangkat: Penjelajah · 2/8 bab tuntas`) dan indikator *Streak* harian yang ringkas dan jelas (mis. ikon `Flame` + `Streak {streak.currentStreak} hari` + `{streak.freezesRemaining} Freeze` di `TrackPage.tsx` dan `Streak {n}h` di utility strip `AppShell.tsx`).

### D5. Umpan RSS 2.0, Autodiscovery HTML & Sitemap XML
- **`public/blog/rss.xml`**:
  - Tambah `xmlns:atom="http://www.w3.org/2005/Atom"` pada elemen `<rss version="2.0">`.
  - Tambah `<atom:link href="https://lab.massbim.my.id/blog/rss.xml" rel="self" type="application/rss+xml" />` dan `<lastBuildDate>`.
  - Isi 8 `<item>` sesuai urutan terbaru (`publishedAt` menurun) dari `src/data/blogPosts.ts`:
    1. `panduan-bab-8-capstone-debugging` (`2026-12-01`)
    2. `panduan-bab-7-keandalan-produksi` (`2026-11-20`)
    3. `panduan-bab-6-keamanan-owasp` (`2026-11-12`)
    4. `panduan-bab-4-auth-dan-token` (`2026-11-03`)
    5. `panduan-bab-3-write-dan-async` (`2026-10-28`)
    6. `panduan-bab-2-get-dan-pagination` (`2026-10-22`)
    7. `panduan-bab-1-anatomi-http` (`2026-10-15`)
    8. `panduan-bab-5-kontrak-dan-cors` (`2025-10-10`)
  - Format `<pubDate>` memakai RFC 822/1123 zona `+0700` (mis. `Tue, 01 Dec 2026 00:00:00 +0700`), `<guid isPermaLink="true">https://lab.massbim.my.id/blog/{slug}</guid>`, serta XML escaping lengkap untuk `&`, `<`, `>`.
- **`index.html`**:
  - Tambah `<link rel="alternate" type="application/rss+xml" title="Massbim Dev Lab — Blog Teknis &amp; Panduan API" href="https://lab.massbim.my.id/blog/rss.xml" />` di dalam `<head>`.
- **`public/sitemap.xml`**:
  - Pertahankan 7 halaman inti dan tambahkan 8 entri `<url>` untuk setiap `/blog/{slug}` lengkap dengan `<lastmod>{lastVerifiedAt}</lastmod>`.

### D6. Rencana Pengujian Otomatis (`tests/`)
- Tambah `tests/progress-and-rank.test.ts`:
  - Menguji `calculateAwardedXp` (`10/20/30`, `+5` first try, setengah XP untuk *Isi Contoh*).
  - Menguji `applyItemCompletion` (klaim selisih 1x saat ulang mandiri, anti klaim ganda, XP tidak pernah turun untuk cadangan lama).
  - Menguji `getTrackRank` (6 jenjang `Pendatang` → `Arsitek` dan penguncian monotonik `prevTier`).
  - Menguji `reconcileStreakForToday` dan `recordDailyStreakActivity` (tanggal lokal `YYYY-MM-DD`, tanpa double-count hari sama, pemakaian maksimal 2 *Streak Freeze* tanpa konsumsi ganda saat rekonsiliasi berulang, reset ke 0/1 saat freeze habis, `longestStreak` tidak pernah turun, isi ulang +1 setiap kelipatan 7 hari).
  - Menguji kompatibilitas mundur `importProgressJson` terhadap payload cadangan `massbim_lab_v3` pra-004.
- Tambah atau perluas verifikasi di `tests/feeds-and-curriculum.test.ts` (atau `tests/missions.data.test.ts`):
  - Memastikan total 33 langkah (`6` fondasi @ `10 XP` + `27` misi @ `10/20/30 XP`, `TOTAL_TRACK_XP === 610`).
  - Memastikan setiap `slug` di `BLOG_POSTS` muncul di `public/blog/rss.xml` (dengan `<guid>` & `<pubDate>` berformat RFC 822 valid) dan di `public/sitemap.xml`, serta `index.html` memuat tautan RSS alternate.

---

## Project Structure (Rencana Perubahan File)

```text
src/types/lab.ts                          (ubah: CompletedProgressRecord opsional, trackRanks, streak)
src/utils/storage.ts                      (ubah: skema opsional v3, XP 10/20/30 & upgrade, getTrackRank, streak & freeze)
src/context/LabContext.tsx                (ubah: markItemCompleted baru, rank per materi, rekonsiliasi streak + visibilitychange)
src/data/curriculum.ts                    (ubah: 6 baris xp fondasi -> 10 XP)
content/rest-api/missions/misi-*.json     (ubah: 27 file field xp -> 10 / 20 / 30 XP)
src/components/lab/FoundationLab.tsx      (ubah: lacak kesalahan klik/validasi -> onComplete(isFirstTry))
src/pages/MissionPage.tsx                 (ubah: lacak usedQuickFill, info separuh XP, toast detail, foundation onComplete)
src/components/layout/AppShell.tsx        (ubah: tampilkan {totalXp} XP + streak ringkas)
src/pages/TrackPage.tsx                   (ubah: angka dinamis 33/27, pangkat + bab tuntas, streak + freeze, {totalXp} XP)
src/pages/LandingPage.tsx                 (ubah: angka dinamis 6 Fondasi + 27 Misi, {totalXp} XP)
src/pages/SupportPages.tsx                (ubah: ChangelogPage 31/25 -> 33/27 + ringkasan fitur 004)
public/blog/rss.xml                       (ubah: isi 8 <item> RFC 822 + atom:link)
public/sitemap.xml                        (ubah: tambah 8 URL /blog/:slug)
index.html                                (ubah: <link rel="alternate" type="application/rss+xml">)
tests/progress-and-rank.test.ts           (baru: unit tes XP, pangkat, streak, freeze, kompatibilitas v3)
tests/feeds-and-curriculum.test.ts        (baru: validasi 33 langkah 10/20/30 XP, RSS 8 item, Sitemap 8 artikel, HTML alternate link)
README.md, catatan/serah-terima.md, catatan/catatan-sinkronisasi.md (ubah: catatan implementasi Fitur 004)
```
