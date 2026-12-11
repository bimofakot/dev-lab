---
description: "Rencana implementasi fitur 005: Dunia Kodepolis, Maskot Ping, Sapaan 'kamu', Tema Perangkat, Alur Pengguna Baru, Target Harian & 10 Lencana"
---

# Implementation Plan: Dunia Kodepolis, Alur Pengguna Baru, Tema Perangkat, Target Harian & Lencana

**Branch**: `main` | **Date**: 2026-12-11 | **Spec**: `specs/005-kodepolis-alur-baru-dan-lencana/spec.md`  
**Prasyarat Urutan**: Fitur **`004-progres-xp-pangkat-dan-umpan`** diselesaikan lebih dulu (`getLocalDateKey`, `streak`, `usedQuickFill`, `firstTryBonus`, `trackRanks`) karena Fitur `005` langsung memanfaatkan helper tanggal lokal dan metadata penyelesaian tersebut.

---

## Summary

Menuntaskan seluruh kelengkapan pengalaman belajar **Rilis 1** agar matang sebelum masuk ke fondasi backend/akun Rilis 2 (`006+`):
1. **Tema Mengikuti Perangkat + Anti-FOUC Patuh CSP:** Tambah `themeMode: 'system' | 'light' | 'dark'`, skrip eksternal `/theme-init.js` (`'self'`), listener `prefers-color-scheme`, dan tombol pengalih 3 mode di `AppShell.tsx`.
2. **Dunia Kodepolis, Maskot Ping & Nada *"kamu"*:** Tambah metadata 8 kawasan + penjaga suasana (`src/data/kodepolis.ts`), komponen SVG ringan `<PingMascot />`, tagline *"Praktik dulu, paham kemudian"*, serta penyeragaman sapaan `"Anda"` → `"kamu"` di UI, materi, `virtualRouter.ts`, dan 6 file misi JSON.
3. **Alur Pengguna Baru Tanpa Login & Tanpa Modal Pemblokir:** Upgrade `HeroFlowSimulator.tsx` untuk mengeksekusi `executeVirtualRequest` nyata pada state lokal terisolasi dengan kontrol interaktif cepat; perbarui `PlacementQuiz.tsx` menjadi alur bertahap (*Tanya Pengalaman → Kuis Kondisional hanya untuk yang sudah pernah → Pengenalan singkat Ping → Mulai/Lanjutkan*).
4. **Target Harian 3 Tingkat & 10 Lencana Kemahiran/Temuan:** Tambah `dailyGoal` (`1 | 2 | 3` langkah/hari) berbasis `getLocalDateKey`, katalog deklaratif `src/data/badges.ts` berisi 10 lencana, evaluasi monotonik `earnedBadges`, tampilan bersih di `TrackPage.tsx`, serta suite tes otomatis di `tests/onboarding-theme-badges.test.ts`.

---

## Technical Context

- **Language/Framework**: TypeScript, React 19, React Router 7, Vite 8, Tailwind CSS 4, Zod, Vitest.
- **Storage**: `localStorage` kunci `massbim_lab_v3` (`schemaVersion: 3`, seluruh field baru bersifat `.optional()`).
- **Security & CSP**:
  - `public/_headers` menetapkan `script-src 'self' https://giscus.app https://static.cloudflareinsights.com;` — **dilarang** menaruh inline `<script>` di `index.html`. Skrip anti-FOUC tema ditempatkan di `public/theme-init.js` dan dimuat via `<script src="/theme-init.js"></script>`.
  - Simulator hero beranda memanggil `executeVirtualRequest` langsung di memori browser (nol `fetch()`, tetap 100% Anti-SSRF dan Anti-Prototype Pollution).
- **Constraints**:
  - `constitution.md` Prinsip I–V: tidak mengubah `itemCode`, tidak menambah modal pemblokir/login, istilah teknis & check misi tetap bahasa Inggris standar, kontras ≥ 4,5:1, dukung `prefers-reduced-motion`, tanpa dependensi npm baru.
  - `AGENTS.md`: dilarang mengubah `vite.config.ts`, `metadata.json`, atau skrip `dev` di `package.json`; edit terarah pada file besar (`curriculum.ts`, `blogPosts.ts`, `virtualRouter.ts`) tanpa menulis ulang keseluruhan isi file.

---

## Constitution Check

| Prinsip | Kepatuhan | Catatan |
|---|---|---|
| I. Praktik Aman di Browser | Lulus | Nol `fetch()` di `HeroFlowSimulator`; nol modal pemblokir; cadangan `massbim_lab_v3` lama tetap valid 100%; skrip tema eksternal patuh CSP `'self'`. |
| II. Penilaian yang Jujur | Lulus | Lencana kemahiran/temuan dinilai dari capaian nyata (`completedItems`, `firstTryBonus`, `usedQuickFill`, `streak`) dan disimpan monotonik; ujian/boss tetap bukan soal di repo publik (hanya nama suasana bab). |
| III. Bahasa dan Nada | Lulus | Seluruh sapaan diseragamkan menjadi `"kamu"`; Ping & Kodepolis hanya untuk suasana, sementara istilah API/HTTP tetap standar Inggris. |
| IV. Ramah untuk Semua Pengguna | Lulus | Tema default mengikuti pengaturan perangkat (`prefers-color-scheme`) dengan pengalih manual; menghormati `prefers-reduced-motion`; ikon + teks selalu berpasangan. |
| V. Sederhana dan Terverifikasi | Lulus | Nol dependensi npm baru; setiap helper diuji unit + tes konsistensi `"Anda"` dan kawasan Kodepolis di Vitest. |

---

## Keputusan Desain & Arsitektur

### D1. Tema Mengikuti Perangkat (`themeMode`) & Anti-FOUC Patuh CSP
- **`src/types/lab.ts` & `src/utils/storage.ts`**:
  - Tambah `export type ThemeMode = 'system' | 'light' | 'dark'`.
  - Pada `ProgressStoreV3`: tambah `themeMode?: ThemeMode` (pertahankan `theme: 'light' | 'dark'` untuk kompatibilitas mundur penuh).
  - Helper `getSystemPrefersDark(): boolean` (aman di SSR/Vitest dengan fallback `false`) dan `resolveTheme(mode: ThemeMode, prefersDark: boolean): 'light' | 'dark'`.
  - Pada `createDefaultProgressStore()`: set `themeMode: 'system'` dan `theme: resolveTheme('system', getSystemPrefersDark())`.
  - Pada `loadProgressStore()` dan `importProgressJson()`: bila `themeMode` tidak ada pada data lama (`undefined`), turunkan `themeMode` dari `parsed.data.theme` agar pilihan pengguna lama tidak mendadak berubah; bila ada `themeMode`, hitung `theme = resolveTheme(themeMode, getSystemPrefersDark())`.
- **`public/theme-init.js` & `index.html`**:
  - Skrip mini sinkron di `public/theme-init.js` membaca `localStorage.getItem('massbim_lab_v3')` dalam `try/catch`, menentukan mode efektif (`themeMode` atau `theme`), dan menambahkan/menghapus class `dark` di `document.documentElement` sebelum render pertama.
  - `index.html` memuat `<script src="/theme-init.js"></script>` di `<head>` sebelum stylesheet/entry Vite.
- **`src/context/LabContext.tsx` & `src/components/layout/AppShell.tsx`**:
  - `LabContext` mengekspor `themeMode` dan `cycleThemeMode` (`'system'` → `'light'` → `'dark'` → `'system'`), tetap menjaga `toggleTheme` untuk kompatibilitas bila dipanggil.
  - Tambah `useEffect` yang mendaftarkan `window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', ...)` selama `themeMode === 'system'` agar perubahan tema OS langsung diterapkan.
  - Di `AppShell.tsx`: tombol tema menampilkan ikon + label mode aktif (`Sistem`, `Daylight`, `Midnight`) dengan `aria-label` deskriptif.

### D2. Dunia Kodepolis, Maskot Ping, Tagline & Penyeragaman Sapaan *"kamu"*
- **`src/data/kodepolis.ts`**:
  - Peta 8 kawasan Kodepolis (`KODEPOLIS_CHAPTERS`) terindeks `chapterNumber` (`1..8`):
    1. Bab 1 — *Gerbang Kodepolis* · Penjaga suasana: *Penjaga Gerbang*
    2. Bab 2 — *Pasar Data* · Penjaga suasana: *Kurator Arsip*
    3. Bab 3 — *Pelabuhan Transaksi* · Penjaga suasana: *Mandor State*
    4. Bab 4 — *Menara Identitas* · Penjaga suasana: *Ksatria Token*
    5. Bab 5 — *Jembatan Kontrak* · Penjaga suasana: *Hakim Protokol*
    6. Bab 6 — *Lorong Audit* · Penjaga suasana: *Bayangan BOLA*
    7. Bab 7 — *Benteng Keandalan* · Penjaga suasana: *Pengawal Traffic*
    8. Bab 8 — *Puncak Observatorium* · Penjaga suasana: *Raja Insiden*
  - Tiap entri memuat `regionName`, `guardianName`, dan `pingIntro` singkat bertema suasana (bukan istilah teknis baru) untuk tampil rapi di `TrackPage.tsx` dan kartu pengenalan.
- **`src/components/ui/PingMascot.tsx`**:
  - Komponen SVG geometris murni (maskot burung/kurir paket **Ping** dengan palet resmi `#13529E` / `#22D3EE`), mendukung ukuran `'sm' | 'md'`, berlabel `aria-hidden="true"`, dan dipasangkan dengan gelembung dialog/tagline **"Praktik dulu, paham kemudian"** yang bersih tanpa balon kartun berlebihan.
- **Penyeragaman `"Anda"` → `"kamu"`**:
  - Edit terarah pada baris yang mengandung `"Anda"` di `src/pages/LandingPage.tsx`, `src/pages/BlogPage.tsx`, `src/pages/SupportPages.tsx`, `src/components/modals/BackupModal.tsx`, `src/components/lab/FoundationLab.tsx`, `src/components/lab/PlacementQuiz.tsx`, `src/components/layout/AppShell.tsx`, `src/data/curriculum.ts`, `src/data/blogPosts.ts`, `src/engine/virtualRouter.ts`, serta 6 file JSON misi (`misi-3.3.json`, `misi-4.3.json`, `misi-5.1.json`, `misi-6.1.json`, `misi-7.3.json`, `misi-8.2.json`).

### D3. Alur Pengguna Baru & `HeroFlowSimulator` Nyata
- **`src/components/lab/HeroFlowSimulator.tsx`**:
  - Tetap mempertahankan 4 tab skenario (`200 Sukses`, `401 Auth`, `422 Validasi`, `429 Limit`) dan visualisasi jalur paket `Browser → DNS → TLS → API Server` (dengan animasi hop yang mematuhi `prefers-reduced-motion`).
  - Saat pengguna memilih skenario atau menekan **Kirim Simulasi**, eksekusi permintaan benar-benar memanggil `executeVirtualRequest(req, DEFAULT_VARIABLES, heroState)` dari `src/engine/virtualRouter.ts` menggunakan `VirtualState` lokal terisolasi di dalam `HeroFlowSimulator` (sehingga respons JSON, status HTTP, header, dan latensi berasal dari mesin virtual asli).
  - Tambah 1 kontrol cepat kontekstual di bawah URL preview (mis. pilih `city`: `bandung` / `jakarta` untuk `200`, atau toggle header `Authorization: Bearer ...` untuk `401`, atau pilih format tanggal untuk `422`) agar pengunjung bisa langsung **"coba satu request tanpa login"** dan melihat respons berubah nyata.
- **`src/components/lab/PlacementQuiz.tsx` & `src/pages/LandingPage.tsx`**:
  - Di `LandingPage.tsx`:
    - Hero memuat maskot **Ping**, tagline **"Praktik dulu, paham kemudian"**, dan bila `completedCount > 0` menampilkan kartu **Lanjutkan Belajar** beserta nama kawasan Kodepolis aktif dan pangkat/streak.
  - Di `PlacementQuiz.tsx` (`#placement-quiz`):
    - **Langkah 1 — Tanya Pengalaman:** jika pengguna belum memilih (`experience === undefined` & belum pernah menyelesaikan placement), tampilkan 2 kartu pilihan yang ramah:
      1. **"Baru mulai dari nol"** (*Belum pernah kirim request REST API*) → langsung menyimpan `onboarding.experience = 'beginner'` dan menampilkan **Pengenalan Singkat Ping** (3 poin cara belajar di Kodepolis + tombol langsung **"Mulai Bab 1: Gerbang Kodepolis"**).
      2. **"Sudah pernah pakai API"** (*Sudah kenal GET/POST, JSON, atau status HTTP*) → menyimpan `onboarding.experience = 'experienced'` dan membuka **5 Soal Kuis Penempatan**; setelah dikirim, menampilkan skor, rekomendasi bab, **Pengenalan Singkat Ping**, dan CTA menuju bab rekomendasi.
    - Pengguna tetap bisa mengganti pilihan pengalaman atau mengulang kuis kapan saja lewat tombol kecil **Ubah Jalur / Ulangi**.

### D4. Target Harian 3 Tingkat & Katalog 10 Lencana (`src/data/badges.ts`, `storage.ts`, `TrackPage.tsx`)
- **Target Harian Opsional 3 Tingkat (`src/types/lab.ts`, `src/utils/storage.ts`, `src/context/LabContext.tsx`)**:
  - `DAILY_GOAL_OPTIONS`:
    - `1`: **Santai** (`1 langkah/hari`)
    - `2`: **Rutin** (`2 langkah/hari`)
    - `3`: **Fokus** (`3 langkah/hari`)
  - Helper murni di `storage.ts`:
    - `reconcileDailyGoalForToday(dailyGoal, todayKey)`: bila `dateKey !== todayKey`, reset `completedToday = 0` dan `dateKey = todayKey` (mempertahankan `targetSteps`).
    - `recordDailyGoalStep(dailyGoal, todayKey)`: rekonsiliasi hingga `todayKey`, lalu `completedToday + 1`.
    - `setDailyGoalTarget(dailyGoal, targetSteps, todayKey)`: menyimpan pilihan `1 | 2 | 3`.
- **Katalog 10 Lencana Kemahiran & Temuan (`src/data/badges.ts`)**:
  1. `first-step` (*kemahiran*): **Langkah Pertama di Kodepolis** — Menyelesaikan minimal 1 langkah di Track 1.
  2. `gatekeeper` (*kemahiran*): **Penjaga Gerbang** — Menuntaskan seluruh 6 fondasi Bab 1.
  3. `crud-crafter` (*kemahiran*): **Perakit Transaksi** — Menuntaskan seluruh misi Bab 2 & Bab 3.
  4. `auth-knight` (*kemahiran*): **Ksatria Token** — Menuntaskan seluruh misi Bab 4 & Bab 5.
  5. `reliability-guard` (*kemahiran*): **Pengawal Traffic** — Menuntaskan seluruh misi Bab 7.
  6. `incident-conqueror` (*kemahiran*): **Penakluk Raja Insiden** — Menuntaskan seluruh 8 bab (33 langkah) Track 1.
  7. `owasp-hunter` (*temuan*): **Pemburu Celah OWASP** — Menuntaskan seluruh audit keamanan Bab 6 (`BOLA`, `BFLA`, `Mass Assignment`).
  8. `precision-shot` (*temuan*): **Tembakan Presisi** — Meraih minimal 5 penyelesaian dengan `firstTryBonus: true`.
  9. `steady-flame` (*temuan*): **Ritme Konsisten** — Mencapai streak harian minimal `3` hari (`longestStreak >= 3`).
  10. `independent-builder` (*temuan*): **Mandiri Tanpa Contekan** — Menuntaskan minimal 10 misi praktik secara mandiri (`usedQuickFill !== true`).
- **Evaluasi Monotonik (`evaluateUnlockedBadges`)**:
  - Menggabungkan `existingEarnedBadges` dengan daftar lencana baru yang syaratnya terpenuhi saat `markItemCompleted` atau `importBackup` berjalan, mengembalikan daftar ID lencana yang baru terbuka untuk memunculkan toast selebrasi ringan.
- **Tampilan di `src/pages/TrackPage.tsx`**:
  - Di panel ringkasan atas: baris kontrol **Target Harian** (3 tombol segmen `Santai 1` / `Rutin 2` / `Fokus 3` + progres `x/target hari ini` + ikon centang bila tercapai).
  - Di bawah/atas daftar bab (ringkas, bisa dilipat/dibuka atau grid 2–5 kolom bersih tanpa pill bertumpuk): panel **Lencana Kemahiran & Temuan (`{earnedCount}/10`)** dengan status terbuka/terkunci yang jelas secara teks & ikon.
  - Pada tiap kartu Bab: tampilkan badge teks kecil kawasan Kodepolis & penjaga suasana (mis. `Kawasan: Gerbang Kodepolis · Penjaga Gerbang`).

### D5. Rencana Pengujian Otomatis (`tests/onboarding-theme-badges.test.ts`)
- Menguji `resolveTheme` dan `loadProgressStore`/`importProgressJson` untuk `themeMode` (`system`, `light`, `dark`, dan cadangan v3 lama tanpa `themeMode`).
- Menguji `setDailyGoalTarget`, `reconcileDailyGoalForToday`, dan `recordDailyGoalStep` (ganti hari lokal `YYYY-MM-DD`, target 1/2/3).
- Menguji seluruh 10 aturan di `evaluateUnlockedBadges` + sifat monotonik (`earnedBadges` tidak hilang walau riwayat/item berubah).
- Menguji kelengkapan 8 kawasan Kodepolis (`KODEPOLIS_CHAPTERS`) dan menjalankan pemeriksaan statis bahwa kata sapaan `"Anda"` tidak muncul lagi pada file narasi UI, kurikulum, blog, `virtualRouter.ts`, dan 27 JSON misi.

---

## Project Structure (Rencana Perubahan File)

```text
public/theme-init.js                         (baru: skrip anti-FOUC patuh CSP 'self')
index.html                                   (ubah: muat /theme-init.js di <head>)
src/types/lab.ts                             (ubah: ThemeMode, onboarding, dailyGoal, earnedBadges di ProgressStoreV3)
src/data/kodepolis.ts                        (baru: 8 kawasan Kodepolis, penjaga suasana & pengantar Ping)
src/data/badges.ts                           (baru: katalog deklaratif 10 lencana kemahiran & temuan)
src/components/ui/PingMascot.tsx             (baru: SVG maskot Ping ringan + tagline)
src/utils/storage.ts                         (ubah: themeMode system/light/dark, dailyGoal helpers, evaluateUnlockedBadges)
src/context/LabContext.tsx                   (ubah: themeMode listener OS, onboarding, dailyGoal, earnedBadges + toast badge)
src/components/layout/AppShell.tsx           (ubah: pengalih tema 3 mode Sistem/Daylight/Midnight + sapaan 'kamu')
src/components/lab/HeroFlowSimulator.tsx     (ubah: eksekusi nyata VirtualRouter + kontrol cepat tanpa login)
src/components/lab/PlacementQuiz.tsx         (ubah: alur Tanya Pengalaman -> Kuis Kondisional -> Pengenalan Ping)
src/pages/LandingPage.tsx                    (ubah: Ping + tagline + kartu Lanjutkan Belajar Kodepolis + 'kamu')
src/pages/TrackPage.tsx                      (ubah: label kawasan Kodepolis per bab + Target Harian + Galeri 10 Lencana)
src/pages/MissionPage.tsx                    (ubah: sapaan 'kamu' & tampilkan kawasan Kodepolis bila relevan)
src/pages/BlogPage.tsx, SupportPages.tsx, BackupModal.tsx, FoundationLab.tsx (ubah: sapaan 'Anda' -> 'kamu')
src/data/curriculum.ts, blogPosts.ts, src/engine/virtualRouter.ts, 6 misi JSON (ubah: sapaan 'Anda' -> 'kamu')
tests/onboarding-theme-badges.test.ts        (baru: unit tes tema, dailyGoal, 10 badges, Kodepolis, zero-'Anda')
README.md, catatan/serah-terima.md, catatan/catatan-sinkronisasi.md (ubah: ringkasan Fitur 005)
```
