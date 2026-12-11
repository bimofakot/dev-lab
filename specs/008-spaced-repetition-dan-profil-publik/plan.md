---
description: "Rencana implementasi fitur 008: Asah Ingatan 3 Menit (Spaced Repetition Praktik) dan Profil Publik Opt-In (/u/:username)"
---

# Implementation Plan: Asah Ingatan 3 Menit (Spaced Repetition) & Profil Publik `/u/:username`

**Branch**: `main` | **Date**: 2026-12-11 | **Spec**: `specs/008-spaced-repetition-dan-profil-publik/spec.md`  
**Prasyarat Urutan**:
- Bagian **Spaced Repetition lokal** membutuhkan Fitur **`004`** (`getLocalDateKey`, `diffLocalDays`, streak) dan **`005`** (sapaan *"kamu"*, `dailyGoal`, `BADGE_CATALOG`).
- Bagian **sinkronisasi D1, `/settings` Profil Publik, dan `/u/:username`** wajib dijalankan setelah Fitur **`006`** (Hono + D1 + Drizzle + Better Auth + UU PDP) dan **`007`** (`certificates` + `/verify/:code` + `caches.default`) tuntas di codebase.

---

## Summary

Menutup **Rilis 2** Massbim Dev Lab (`lab.massbim.my.id`) dengan dua fitur bernilai tinggi bagi retensi belajar dan portofolio pelajar:
1. **Asah Ingatan 3 Menit (`src/utils/spacedRepetition.ts`, `src/data/reviewQuestions.ts`, `src/pages/ReviewPage.tsx`):**
   - Menjadwal ulang materi yang telah diselesaikan menggunakan tangga interval terbatasi `[1, 3, 7, 14, 30]` hari (`reviewStage` `0..4`) pada tanggal lokal `YYYY-MM-DD`, tanpa *ease hell* dan tanpa menurunkan XP/pangkat.
   - Menguji maksimal `3` item jatuh tempo per sesi menggunakan praktik nyata (`executeVirtualRequest` + `gradeMission` tanpa *Quick-Fill*/*Hints* untuk Bab 2–8, serta verifikasi skenario interaktif singkat untuk 6 fondasi Bab 1).
   - Berjalan penuh di `localStorage` (`massbim_lab_v3`) dan tersinkron ke kolom `user_progress` di D1 via `db.batch()` saat login.
2. **Profil Publik Opt-In `/u/:username` (`server/publicProfiles.ts`, `server/apiApp.ts`, `src/pages/PublicProfilePage.tsx`, `src/pages/SettingsPage.tsx`):**
   - *Privacy by Default* (`isPublicProfile = false`), validasi slug ketat + daftar *reserved slugs*, masa jeda `30` hari untuk username yang diganti (`reserved_username_cooldowns`), dan proyeksi data publik bebas PII.
   - Caching edge Cloudflare (`caches.default`, `max-age=300`) dengan invalidasi otomatis saat toggle dimatikan, profil diubah, progres disinkronkan, sertifikat diklaim, atau akun dihapus (`DELETE /api/me`).

---

## Technical Context

- **Stack Terpakai:** React 19, TypeScript, React Router 7, Vite 8, Tailwind CSS 4, Zod, Hono, Drizzle ORM (`drizzle-orm/d1`), Better Auth, Vitest (seluruhnya sudah terpasang di `001`–`007`).
- **Dependensi Baru (`constitution.md` Prinsip V):** **0 paket baru.**
- **Reuse Mesin & Data Eksisting:**
  - `src/utils/storage.ts` (`getLocalDateKey`, `diffLocalDays`, `recordDailyStreakActivity`, `recordDailyGoalStep` dari `004`–`005`) untuk aritmetika tanggal lokal `YYYY-MM-DD` dan integrasi streak/daily goal.
  - `src/engine/virtualRouter.ts` (`createInitialVirtualState`, `executeVirtualRequest`) dan `src/engine/grader.ts` (`gradeMission`) untuk mengevaluasi misi praktik di `/review` secara terisolasi tanpa mencemari `sessionStorage` misi utama maupun Sandbox global.
  - `src/components/lab/RequestWorkbench.tsx` (mode `'exam'` atau `'review'` tanpa petunjuk/*Quick-Fill*) untuk antarmuka latihan kilat Bab 2–8.
  - `src/data/badges.ts` (`BADGE_CATALOG` dari `005`) dan `certificates` (`007`) untuk isi portofolio `/u/:username`.
- **Constraints:**
  - `constitution.md` Prinsip I & II: mode belajar & `/review` tetap berjalan 100% tanpa login dan tanpa `fetch()` ke host eksternal; latihan ulang tidak memberikan XP misi tambahan; data sensitif dibersihkan dari `__proto__`/`constructor`/`prototype`.
  - **UU PDP (UU No. 27/2022):** profil publik selalu *opt-in*, bebas email/token OAuth, dapat dimatikan seketika beserta invalidasi `caches.default`, dan diekspor/dihapus tuntas lewat `/api/me/export` & `DELETE /api/me`.
  - `AGENTS.md`: dilarang menyentuh blok terlindungi di `vite.config.ts`, `metadata.json`, atau skrip `dev` di `package.json`.

---

## Constitution Check

| Prinsip | Kepatuhan | Catatan |
|---|---|---|
| I. Praktik Aman di Browser | Lulus | `/review` bekerja 100% di browser untuk pengguna tamu; hanya same-origin `/api/*` saat login; sanitasi `stripDangerousKeys` pada payload review & profil; nol `window.alert`/`window.confirm`. |
| II. Penilaian yang Jujur | Lulus | Latihan ulang di `/review` menguji praktik nyata via `VirtualRouter` + `gradeMission` tanpa *Hints*/*Quick-Fill*, tidak memalsukan XP atau kelulusan ujian boss, dan tidak pernah menurunkan progres/pangkat. |
| III. Bahasa dan Nada | Lulus | Seluruh narasi `/review`, kartu pengingat, `/settings` Profil Publik, dan `/u/:username` memakai sapaan ramah `"kamu"` serta istilah industri standar (Endpoint, Payload, Status Code, Spaced Repetition). |
| IV. Ramah untuk Semua Pengguna | Lulus | Kartu review, kontrol `/settings`, dan portofolio `/u/:username` dapat dioperasikan dengan keyboard, kontras `>= 4,5:1`, tidak mengandalkan warna semata, dan mematuhi `prefers-reduced-motion`. |
| V. Sederhana dan Terverifikasi | Lulus | 0 dependensi baru; perubahan terfokus pada penjadwal *Spaced Repetition* dan profil publik opt-in; diuji penuh di Vitest (jadwal interval, merge sync, validasi username/cooldown, anti-PII, edge cache invalidation). |

---

## Keputusan Desain & Arsitektur

### D1. Jadwal *Spaced Repetition* & Integrasi `ProgressStoreV3` (`src/types/lab.ts`, `src/utils/storage.ts`, `src/utils/spacedRepetition.ts`)
- **Struktur Data (`src/types/lab.ts`):**
  ```ts
  export interface ItemReviewState {
    reviewStage: number;      // 0..4 memetakan ke [1, 3, 7, 14, 30] hari
    intervalDays: number;     // 1 | 3 | 7 | 14 | 30
    nextReviewAt: string;     // YYYY-MM-DD (waktu setempat)
    lastReviewedAt?: string;  // YYYY-MM-DD
    reviewCount: number;      // jumlah sesi ulasan yang pernah dijalani
  }
  ```
  - Tambahkan field opsional `review?: ItemReviewState` pada `CompletedProgressRecord` di `ProgressStoreV3` (`ProgressStoreV3Schema` memakai `.optional()` agar cadangan versi `001`–`007` tetap valid).
- **Aturan Penjadwalan Murni (`src/utils/spacedRepetition.ts`):**
  - `REVIEW_INTERVAL_LADDER = [1, 3, 7, 14, 30] as const`.
  - `addDaysToLocalDateKey(dateKey, days)`: aritmetika kalender murni berbasis `Date.UTC(y, m - 1, d + days)` agar kebal terhadap *DST / timezone drift*.
  - `createInitialReviewState(completedDateKey)`: `{ reviewStage: 0, intervalDays: 1, nextReviewAt: addDaysToLocalDateKey(completedDateKey, 1), reviewCount: 0 }`.
  - `recordReviewOutcome(prev, passed, todayKey)`:
    - Jika `passed === true`: `nextStage = Math.min(4, prev.reviewStage + 1)`, `intervalDays = REVIEW_INTERVAL_LADDER[nextStage]`, `nextReviewAt = addDaysToLocalDateKey(todayKey, intervalDays)`.
    - Jika `passed === false`: `nextStage = 0`, `intervalDays = 1`, `nextReviewAt = addDaysToLocalDateKey(todayKey, 1)`.
    - Selalu set `lastReviewedAt = todayKey` dan `reviewCount = prev.reviewCount + 1`.
  - `selectDueReviewItems(store, items, todayKey, limit = 3)`:
    - Hanya memilih item di `store.completedItems` yang sudah memiliki `review` (atau untuk item legacy tanpa `review`, diinisialisasi deterministik berdasarkan tanggal `completedAt` lokal) dengan `nextReviewAt <= todayKey`.
    - Urutkan berdasarkan `nextReviewAt` paling lama terlewati (overdue terbanyak), lalu `reviewStage` lebih rendah, lalu urutan kurikulum.
- **Integrasi `LabContext.tsx`:**
  - Saat `markItemCompleted` selesai untuk pertama kali (atau item belum punya `review`), otomatis pasang `createInitialReviewState(todayKey)`.
  - Tambah aksi `applyReviewResults(outcomes: Array<{ itemKey: string; passed: boolean }>)` yang memperbarui `completedItems[itemKey].review` secara batch, serta memanggil `recordDailyStreakActivity` dan `recordDailyGoalStep` **maksimal 1 kali per hari dari sesi review** jika pengguna menuntaskan minimal 1 kartu ulasan hari ini (tanpa menambah XP misi).

### D2. Bank Kilat Fondasi Bab 1 & Sesi Praktik `/review` (`src/data/reviewQuestions.ts`, `src/pages/ReviewPage.tsx`)
- **`src/data/reviewQuestions.ts`:**
  - Menyediakan 1–2 soal praktik mikro per fondasi Bab 1 (`bab1-01` s.d. `bab1-06`, total 6–12 soal deterministik) berisi `prompt`, `snippet` (mis. potongan URL/Header/JSON), `options`, `correctIndex`, dan `explanation` ringkas berbahasa Indonesia *"kamu"*.
- **`src/pages/ReviewPage.tsx` (`/review`):**
  - Mengambil maks `3` item jatuh tempo saat sesi dimulai (menyimpan snapshot daftar sesi di state komponen agar urutan kartu tidak melompat di tengah jalan).
  - Untuk `type === 'foundation'`: tampilkan `ReviewFoundationCard` (soal kilat pilihan ganda aksesibel keyboard + pembahasan setelah jawab).
  - Untuk `type === 'mission'`: tampilkan `RequestWorkbench` dalam mode terisolasi (`VirtualState` baru per kartu, tanpa *Quick-Fill* & tanpa *Hints*, menampilkan target *checklist* `checks` secara langsung) + tombol **Lewati / Perlu Diulang** jika pengguna lupa dan ingin langsung melihat inti pelajaran (`productionTakeaway`) serta mengembalikan item ke `intervalDays = 1`.
  - Di akhir sesi (`1..3` kartu): simpan hasil sekaligus via `applyReviewResults` (memicu 1 batch sync ke `/api/me/review/complete` bila login), lalu tampilkan ringkasan jadwal ulang berikutnya (`1 hari`, `3 hari`, `7 hari`, dst.).

### D3. Skema D1, Sync Review & API Profil Publik (`server/db/schema.ts`, `server/publicProfiles.ts`, `server/apiApp.ts`)
- **Migrasi Drizzle D1 (`server/db/schema.ts`, `drizzle/`):**
  1. Perbarui `user_progress` dengan 5 kolom nullable/default aman:
     - `reviewStage` (`integer`, default `0`)
     - `intervalDays` (`integer`, default `1`)
     - `nextReviewAt` (`text | null`)
     - `lastReviewedAt` (`text | null`)
     - `reviewCount` (`integer`, default `0`)
  2. Tambah tabel `user_public_profiles`:
     - `userId` (`text`, PK, FK `users.id` `ON DELETE CASCADE`)
     - `username` (`text`, unik, selalu lowercase)
     - `displayName` (`text`)
     - `bio` (`text`, default `''`)
     - `isPublicProfile` (`integer({ mode: 'boolean' })`, default `false`)
     - `showXpAndStreak` (`integer({ mode: 'boolean' })`, default `true`)
     - `updatedAt` (`text`)
  3. Tambah tabel `reserved_username_cooldowns`:
     - `username` (`text`, PK)
     - `previousUserId` (`text`, FK `users.id` `ON DELETE CASCADE`)
     - `expiresAt` (`text`, ISO timestamp `+ 30 hari`)
- **Sinkronisasi Review (`src/utils/syncMerge.ts` & `POST /api/me/review/complete`):**
  - `mergeReviewStates(a, b)`: bila kedua item memiliki `review`, pilih yang `lastReviewedAt` lebih baru (`>`), atau jika tanggal sama pilih `reviewCount` lebih tinggi (lalu `reviewStage` tertinggi) agar sinkron lintas perangkat deterministik dan idempoten.
  - `POST /api/me/review/complete`: validasi Zod (maks 5 hasil, `itemCode` resmi, `passed: boolean`, `localDateKey` valid), hitung transisi `recordReviewOutcome` di server berdasarkan record D1 saat ini, simpan perubahan ke `user_progress` & metadata streak/dailyGoal lewat satu `db.batch()`, dan invalidasi cache profil publik bila aktif.
- **Validasi & Edge Cache Profil Publik (`server/publicProfiles.ts`, `server/apiApp.ts`):**
  - `RESERVED_PUBLIC_USERNAMES`: himpunan rute aplikasi, istilah sistem, dan merek (`admin`, `api`, `auth`, `login`, `logout`, `settings`, `track`, `sandbox`, `blog`, `verify`, `certificates`, `review`, `u`, `privacy`, `terms`, `changelog`, `roadmap`, `status`, `massbim`, `kodepolis`, `ping`, `support`, `system`, `root`, `null`, `undefined`).
  - `validatePublicUsername(raw)`: trim + lowercase → cek panjang `3..24` → cek regex `^[a-z0-9](?:[a-z0-9_-]{1,22}[a-z0-9])?$` (tidak diawali/diakhiri `-`/`_`, tanpa `--`/`__` berurutan bila diinginkan) → cek `RESERVED_PUBLIC_USERNAMES`.
  - `GET /api/me/public-profile` & `PUT /api/me/public-profile`:
    - Cek bentrok dengan `user_public_profiles` milik user lain (`409 Conflict`).
    - Cek `reserved_username_cooldowns` (`expiresAt > now` dan `previousUserId !== user.id` → `409 Conflict` dengan penjelasan masa tunggu slug).
    - Jika user mengganti username lama ke baru, masukkan username lama ke `reserved_username_cooldowns` selama `30` hari, dan panggil `invalidatePublicProfileCache(oldUsername)` + `invalidatePublicProfileCache(newUsername)`.
  - `GET /api/profiles/:username`:
    - Normalisasi slug + cek `caches.default.match(cacheKey)`.
    - Query `user_public_profiles` + ringkasan `user_sync_metadata` (`trackRanks`, `earnedBadges`, `streak`), total XP dari `user_progress`, dan `certificates` aktif (`revokedAt IS NULL`) dari `007`.
    - Jika tidak ditemukan atau `!isPublicProfile`: balas `404` dengan `Cache-Control: public, max-age=60`.
    - Jika aktif: kembalikan JSON proyeksi aman (0 email, 0 token, 0 ID privat) dengan `Cache-Control: public, max-age=300` dan simpan ke `caches.default`.
  - **Integrasi `DELETE /api/me` & `GET /api/me/export`:**
    - `GET /api/me/export` menambahkan `publicProfile` dan rincian `review` di `progress`.
    - `DELETE /api/me` membaca `username` user di `user_public_profiles` sebelum delete dan memanggil `caches.default.delete` untuk `/api/profiles/:username` (di samping cache sertifikat `007`).

### D4. Antarmuka Pengingat Review, `/settings` Profil Publik & Halaman `/u/:username`
- **`src/pages/TrackPage.tsx` & `src/pages/LandingPage.tsx`:**
  - Kartu non-blokir **Asah Ingatan 3 Menit** muncul di atas/samping ringkasan saat `dueReviewCount > 0` (`"Ada {dueReviewCount} materi yang pas diulas ulang hari ini — ±3 menit"` + tombol **Mulai Asah Ingatan** ke `/review`).
- **`src/pages/SettingsPage.tsx`:**
  - Menambah tab atau bagian **Profil Publik (`/u/:username`)** pada panel `/settings`:
    - Penjelasan privasi singkat (bawaan privat, hanya data belajar pilihanmu yang tampil, tanpa email).
    - Sakelar **Aktifkan Profil Publik** (default non-aktif), input `username` dengan pratinjau langsung `https://lab.massbim.my.id/u/<username>`, input `displayName`, `bio` (counter `0/160`), toggle `showXpAndStreak`, tombol **Simpan Pengaturan Profil**, dan tautan **Lihat Profil Publik** saat aktif.
- **`src/pages/PublicProfilePage.tsx` (`/u/:username` di `src/App.tsx`):**
  - Memanggil `GET /api/profiles/:username`.
  - Bila status `404` / privat: menyisipkan/memperbarui `<meta name="robots" content="noindex, nofollow">` di `document.head` (dan membersihkannya saat unmount), menampilkan pesan ramah bahwa profil tidak ditemukan atau bersifat privat.
  - Bila aktif: menampilkan header profil Kodepolis (`displayName`, `@username`, `bio`), pangkat Track 1, ringkasan XP & longest streak (jika `showXpAndStreak === true`), grid **Lencana Kemahiran & Temuan** (`BADGE_CATALOG`), serta daftar **Sertifikat Resmi** dengan tombol **Verifikasi (`/verify/:certificateCode`)**.

---

## Verification & Testing Plan

- **Unit & Integration Tests (`tests/`):**
  1. `tests/spaced-repetition.test.ts`: menguji `REVIEW_INTERVAL_LADDER` (`1 → 3 → 7 → 14 → 30`), reset ke `1` hari saat gagal tanpa menurunkan XP, `addDaysToLocalDateKey` lintas akhir bulan/tahun kabisat, `selectDueReviewItems` (prioritas paling tertunda & limit `3`), kompatibilitas mundur cadangan `massbim_lab_v3` lama, serta keutuhan 6 soal `reviewQuestions.ts`.
  2. `tests/public-profile.test.ts`: menguji `validatePublicUsername` (slug valid, uppercase normalization, karakter ilegal, *reserved slugs*), sanitasi bio/displayName, serta aturan cooldown slug `30` hari.
  3. `tests/api-routes-008.test.ts`: menguji `mergeReviewStates`, `POST /api/me/review/complete` (batch write & tolak `itemCode` liar), `PUT /api/me/public-profile` (default privat, konflik slug, cooldown, invalidasi cache), `GET /api/profiles/:username` (anti-PII bebas email, `404` saat privat, `Cache-Control: public, max-age=300`), serta integrasi `GET /api/me/export` & `DELETE /api/me` (hapus cache profil publik).
- **Cek Standar:** `npm run lint` (termasuk `tsconfig.functions.json`), `npm run build`, dan `npm test`, diikuti uji preview lokal `npx wrangler pages dev dist --d1=DB --persist` untuk `/review`, `/settings`, dan `/u/:username`.
