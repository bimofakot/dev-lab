---
description: "Rencana implementasi fitur 006: Fondasi Backend Cloudflare (Hono + D1 + Drizzle), Akun OAuth (Better Auth), Union-Merge Sync, Logout Hygiene & UU PDP"
---

# Implementation Plan: Fondasi Backend, Akun OAuth, Union-Merge Sync & Kepatuhan UU PDP

**Branch**: `main` | **Date**: 2026-12-11 | **Spec**: `specs/006-fondasi-backend-akun-dan-sync/spec.md`  
**Prasyarat Urutan**: Fitur **`004`** (XP `10/20/30`, `trackRanks`, `streak`) dan Fitur **`005`** (`themeMode`, `onboarding`, `dailyGoal`, `earnedBadges`, sapaan *"kamu"*) disarankan tuntas lebih dulu agar seluruh field `ProgressStoreV3` sinkron utuh; seluruh field tambahan Rilis 1 tetap bersifat opsional pada skema API `006` agar kompatibel mundur.

---

## Summary

Memulai **Rilis 2** Massbim Dev Lab (`lab.massbim.my.id`) secara terukur dan tetap 100% kompatibel dengan alur belajar anonim Rilis 1:
1. **Backend Same-Origin di Cloudflare Pages Functions (`functions/api/[[route]].ts`):** Memasang router **Hono** (`.basePath('/api')`) + **Drizzle ORM (`drizzle-orm/d1`)** + **Cloudflare D1** dalam repositori yang sama sehingga deploy Cloudflare Pages tetap tunggal, cookie sesi bersifat *same-origin* (`SameSite=Lax; HttpOnly; Secure`), dan `Content-Security-Policy` (`connect-src 'self'`) di `public/_headers` tetap utuh.
2. **Otentikasi OAuth Google & GitHub (`server/auth.ts`):** Factory `createAuth(env)` memakai **Better Auth** dengan *account linking* aman (`trustedProviders: ['google', 'github']`, `allowDifferentEmails: false`), **Open Redirect Guard** (`sanitizeRedirectPath`), halaman `/login` non-blokir, serta *rate limiting* pada rute sensitif.
3. **Deterministic Union-Merge Sync (`src/utils/syncMerge.ts` & `/api/me/progress/*`):** Penggabungan progres lokal `massbim_lab_v3` dan D1 secara monotonik (XP, pangkat, lencana, dan `longestStreak` tidak pernah turun), tervalidasi Zod + katalog `itemCode` resmi + Anti-Prototype Pollution, dengan **diff-only `db.batch()`** demi menghemat kuota 100.000 penulisan/hari D1 Free.
4. **Shared PC Logout Hygiene, `BroadcastChannel` & `/settings` (UU PDP):** Tombol keluar standar maupun pembersih perangkat bersama, *Global Session Revocation*, sinkronisasi status sesi lintas tab lewat `BroadcastChannel('massbim_auth_sync')`, halaman `/settings` 3 tab, `GET /api/me/export` (portabilitas JSON bebas token OAuth), dan `DELETE /api/me` (`ON DELETE CASCADE`).

---

## Technical Context

- **Frontend Stack:** React 19, TypeScript, React Router 7, Vite 8, Tailwind CSS 4, Zod, Vitest.
- **Backend & DB Stack (Baru di `006`):**
  - `hono`: router HTTP ringan standar Web Fetch API untuk Cloudflare Pages Functions (`functions/api/[[route]].ts`).
  - `better-auth`: manajemen sesi + OAuth Google & GitHub + adapter Drizzle D1 + pencabutan sesi global.
  - `drizzle-orm` (runtime) & `drizzle-kit` + `wrangler` + `@cloudflare/workers-types` (devDependencies): definisi skema D1 `sqlite-core`, migrasi SQL terversi di `drizzle/`, serta emulator D1 lokal (`wrangler pages dev`).
- **Alasan Tertulis Penambahan Dependensi (`constitution.md` Prinsip V):**
  - `hono`, `drizzle-orm`, dan `better-auth` merupakan stack resmi Rilis 2 yang ditetapkan pada `catatan/PRD_v2.md` untuk Cloudflare Pages Functions + D1.
  - `drizzle-kit`, `wrangler`, dan `@cloudflare/workers-types` dipasang sebagai `devDependencies` agar skema D1 tervalidasi tipe dan dapat dijalankan/diuji lokal tanpa membebani bundle browser `dist/`.
- **Constraints:**
  - `constitution.md` Prinsip I & II: mode belajar tanpa login tetap berjalan 100% walau `/api/*` belum aktif (mode statis AI Studio); input pengguna tetap disanitasi dari `__proto__`/`constructor`/`prototype`; nilai XP/pangkat tidak pernah turun; soal ujian & sertifikat tetap ditunda ke Fitur `007` (tidak disimpan di repo publik).
  - `AGENTS.md`: dilarang mengubah blok terlindungi di `vite.config.ts`, `metadata.json`, atau skrip `dev` di `package.json`; tidak menaruh secret OAuth atau variabel non-`VITE_` di `.env` sisi klien.

---

## Constitution Check

| Prinsip | Kepatuhan | Catatan |
|---|---|---|
| I. Praktik Aman di Browser | Lulus | Belajar tanpa login tetap jalan; cookie sesi `HttpOnly; SameSite=Lax; Secure`; Open Redirect Guard menolak URL eksternal; sanitasi `__proto__`/`constructor`/`prototype` di server & client; nol `window.alert`/`window.confirm`. |
| II. Penilaian yang Jujur | Lulus | Server memvalidasi `itemCode` terhadap daftar resmi Track 1 dan batas XP wajar; *Union-Merge* menjaga XP, pangkat, lencana, dan rekor streak monotonik; soal ujian/boss tidak masuk repo. |
| III. Bahasa dan Nada | Lulus | Seluruh antarmuka `/login`, `/settings`, banner simpan progres, dan pesan galat memakai sapaan ramah `"kamu"` dengan istilah standar industri (OAuth, Sync, Session, Export JSON). |
| IV. Ramah untuk Semua Pengguna | Lulus | `/login`, `/settings`, banner non-blokir, dan dialog konfirmasi hapus akun ramah keyboard, kontras ≥ 4,5:1 di Daylight & Midnight, serta tanpa mengandalkan warna semata. |
| V. Sederhana dan Terverifikasi | Lulus | Penambahan dependensi beralasan tertulis di atas; fitur Rilis 2 dibatasi ke Fondasi Auth + Sync + UU PDP (ujian/sertifikat di `007`, Spaced Repetition di `008`); seluruh logika merge, guard, hygiene, dan API diuji di Vitest. |

---

## Keputusan Desain & Arsitektur

### D1. Struktur Backend Cloudflare Pages Functions, Drizzle D1 & Konfigurasi TypeScript
- **`wrangler.toml` & `drizzle.config.ts`:**
  - `wrangler.toml` menetapkan `pages_build_output_dir = "dist"`, `compatibility_date = "2026-12-01"`, dan binding `[[d1_databases]] binding = "DB"` (ID database aktual diisi lewat dashboard Cloudflare / CLI pemilik saat provisioning, tidak ada rahasia di repo).
  - `drizzle.config.ts` mengarah ke `schema = "./server/db/schema.ts"`, `out = "./drizzle"`, `dialect = "sqlite"`.
- **Isolasi Tipe Worker vs Browser:**
  - `tsconfig.json` tetap menjaga `"types": ["vite/client"]` untuk frontend; tambahkan `tsconfig.functions.json` (extends `tsconfig.json` dengan `"types": ["@cloudflare/workers-types"]` mencakup `functions/` & `server/`) dan pastikan skrip `lint` memeriksa keduanya (`tsc --noEmit && tsc -p tsconfig.functions.json --noEmit`) agar tipe `PagesFunction` dan `D1Database` tidak bentrok dengan DOM browser.
- **Skema D1 (`server/db/schema.ts`) dengan `ON DELETE CASCADE`:**
  1. Tabel inti **Better Auth**: `users` (`id`, `name`, `email`, `emailVerified`, `image`, `createdAt`, `updatedAt`), `sessions` (`id`, `expiresAt`, `token`, `ipAddress`, `userAgent`, `userId -> users.id`), `accounts` (`id`, `accountId`, `providerId`, `userId -> users.id`, token & metadata provider), `verifications`.
  2. `user_onboarding_profiles`: `userId` (PK, FK `users.id` cascade), `experience`, `placementScore`, `placementTotal`, `recommendedChapter`, `introCompletedAt`, `updatedAt`.
  3. `user_progress`: `id`, `userId` (FK `users.id` cascade), `trackSlug`, `itemCode`, `xp`, `usedQuickFill`, `firstTryBonus`, `baseXpAwarded`, `completedAt`, `updatedAt` — **indeks unik `(userId, trackSlug, itemCode)`**.
  4. `user_sync_metadata`: `userId` (PK, FK `users.id` cascade), `trackRanksJson`, `streakJson`, `dailyGoalJson`, `earnedBadgesJson`, `updatedAt`.
  5. `user_saved_snippets`: `id`, `userId` (FK `users.id` cascade), `title`, `requestJson`, `createdAt`, `updatedAt`.
- **Security Headers & `.dev.vars`:**
  - Rahasia lokal (`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`) ditaruh di `.dev.vars` (tambahkan `.dev.vars` dan `.wrangler/` ke `.gitignore`) dan disiapkan contoh placeholder non-rahasia di `.dev.vars.example` (jangan pernah memakai awalan `VITE_` untuk rahasia).

### D2. Better Auth Factory, Open Redirect Guard & Rate Limiting (`server/auth.ts`, `server/security.ts`)
- **`server/auth.ts` (`createAuth(env)`):**
  - Membentuk `drizzle(env.DB, { schema })` lalu mengembalikan instance `betterAuth(...)` per-request:
    - `baseURL: env.BETTER_AUTH_URL`, `secret: env.BETTER_AUTH_SECRET`, `trustedOrigins` termasuk domain produksi `https://lab.massbim.my.id` dan localhost dev.
    - `socialProviders`: `google` dan `github` (hanya diaktifkan bila credential tersedia di `env`).
    - `account.accountLinking`: `{ enabled: true, trustedProviders: ['google', 'github'], allowDifferentEmails: false }` agar hanya akun OAuth terverifikasi dengan email sama yang otomatis tertaut.
    - `advanced.defaultCookieAttributes`: `{ httpOnly: true, sameSite: 'lax', secure: env.BETTER_AUTH_URL.startsWith('https://'), path: '/' }`.
- **`server/security.ts`:**
  - `sanitizeRedirectPath(rawPath, fallback = '/track/rest-api')`: fungsi murni bersama (dipakai server dan client) yang memvalidasi `typeof rawPath === 'string'`, menolak URL penuh (`http:`, `https:`, `javascript:`), backslash `\`, atau protocol-relative `//`, dan memastikan diawali tepat satu `/`.
  - Middleware *rate limiting* ringan berbasis header/memori Worker per-IP & per-user untuk melindungi `/api/auth/*`, `/api/me/progress/sync`, `/api/me/export`, dan `DELETE /api/me` (mengembalikan `429 Too Many Requests` + `Retry-After`).
  - Helper sanitasi `stripDangerousKeys` (`__proto__`, `constructor`, `prototype`) untuk payload JSON yang masuk ke API.

### D3. Deterministic Union-Merge Sync & Diff-Only Batch Writes (`src/utils/syncMerge.ts`, `functions/api/[[route]].ts`)
- **Fungsi Murni `mergeProgressSnapshots(local, remote, validItemCodes)` (`src/utils/syncMerge.ts`):**
  - Dipakai bersama oleh frontend (saat menerima hasil sync) dan backend (saat menggabungkan state klien dengan D1):
    - **`completedItems`:** hanya menerima key berformat `rest-api:<itemCode>` yang berada dalam `validItemCodes` (hasil `resolveItemKey` untuk alias lama). Jika ada di kedua sisi:
      - `xp = Math.max(a.xp, b.xp)`
      - `firstTryBonus = Boolean(a.firstTryBonus || b.firstTryBonus)`
      - `usedQuickFill = Boolean(a.usedQuickFill && b.usedQuickFill)` (jika salah satu sudah mandiri tanpa *Isi Contoh*, status mandiri menang)
      - `completedAt` = timestamp ISO yang lebih awal.
    - **`trackRanks`:** `Math.max(localTier, remoteTier)` per track (monotonik).
    - **`earnedBadges`:** union per `badgeId`, simpan `earnedAt` terawal.
    - **`streak`:** `longestStreak = Math.max(a.longestStreak, b.longestStreak)`, pilih catatan `lastActiveDate` paling baru (`>=`), dan jaga `freezesRemaining` dalam rentang `0..2`.
    - **`dailyGoal`:** pertahankan `targetSteps` terbaru dan bila `dateKey` sama ambil `Math.max(completedToday)`.
    - **`placementResult` & `onboarding`:** pertahankan hasil penempatan dengan skor/tanggal terbaru yang valid.
- **Diff-Only `db.batch()` di Server:**
  - Setelah menghitung `merged` dari `(clientPayload, dbSnapshot)`, server membandingkan tiap item pada `merged.completedItems` dengan `dbSnapshot.completedItems`:
    - Hanya item baru atau yang nilai `xp` / `usedQuickFill` / `firstTryBonus`-nya berubah yang dimasukkan ke array `statements` `env.DB.batch(...)` (upsert `onConflictDoUpdate`).
    - Jika tidak ada perubahan pada `completedItems` maupun `sync_metadata`, server **0 kali** menulis ke D1 dan langsung mengembalikan snapshot terbaru (`200 OK`, `writtenRows: 0`).
- **Endpoint API Sinkronisasi:**
  - `GET /api/health` → `{ ok: true, mode: 'cloudflare-pages-d1', timestamp }`
  - `GET /api/me/progress` → mengembalikan snapshot progres & metadata dari D1 (401 bila belum login).
  - `POST /api/me/progress/sync` → validasi Zod + `mergeProgressSnapshots` + diff-only `db.batch()` → mengembalikan snapshot gabungan terbaru + metrik `writtenRows`.

### D4. Client Auth Dual-Mode, Loss Aversion Banner & Logout Hygiene (`AuthContext.tsx`, `LoginPage.tsx`, `TrackPage.tsx`)
- **`src/context/AuthContext.tsx`:**
  - Saat app dimuat, melakukan `GET /api/auth/get-session` sekali dengan `credentials: 'same-origin'`:
    - Jika respon `404` / non-JSON (mis. saat menjalankan `vite` statis di AI Studio tanpa `wrangler`) atau jaringan gagal: set `authAvailability = 'unavailable'` / `'offline'` secara senyap tanpa toast galat sehingga Rilis 1 tetap 100% mulus.
    - Jika login berhasil (`user` ada): otomatis memicu **initial Union-Merge Sync** sekali antara `massbim_lab_v3` lokal dan `/api/me/progress/sync`, serta menyimpan hasil gabungan ke `LabContext` (dengan `applySyncedStore` yang tidak menurunkan capaian lokal).
    - Saat `markItemCompleted` dipanggil dalam keadaan login, jadwalkan *debounced sync* (`1500 ms`) atau tanda `pendingSync` bila offline.
  - **`BroadcastChannel('massbim_auth_sync')`:**
    - Mendengarkan pesan `{ type: 'LOGOUT' | 'ACCOUNT_DELETED' | 'PROGRESS_SYNCED' }` dari tab lain di origin yang sama.
    - `signOut({ clearLocalDeviceData })`: memanggil `/api/auth/sign-out`, jika `clearLocalDeviceData === true` (*Shared PC mode*) menjalankan `resetLocalSensitiveState()` (mengembalikan `massbim_lab_v3` ke default sambil menjaga preferensi `themeMode` dan menghapus `massbim_lab_trail_v1:*` di `sessionStorage`), lalu menyiarkan `LOGOUT` ke tab lain.
- **UI Non-Blokir (`/login`, `AppShell.tsx`, `TrackPage.tsx`):**
  - `AppShell.tsx`: tombol ringkas **Masuk / Akun** (menampilkan avatar/nama singkat + status sinkron saat login, atau tombol **Masuk** opsional saat tamu dan backend tersedia / tetap menampilkan info ramah bila preview lokal).
  - `src/pages/LoginPage.tsx` (`/login`): penjelasan manfaat sinkron awan & persiapan sertifikat Rilis 2, tombol **Masuk dengan Google** dan **Masuk dengan GitHub** menggunakan `sanitizeRedirectPath(searchParams.get('next'))`, serta tombol **Lanjut Belajar Tanpa Akun**.
  - **Loss Aversion Banner** di `TrackPage.tsx`: muncul bagi pengguna tamu yang sudah menyelesaikan `>= 5` langkah (disimpan dismiss status-nya di `sessionStorage` agar tidak mengganggu bila ditutup), menawarkan tautan `/login?next=/track/rest-api`.

### D5. Halaman `/settings` & Kepatuhan UU PDP (`SettingsPage.tsx`, `GET /api/me/export`, `DELETE /api/me`)
- **Backend (`functions/api/[[route]].ts`):**
  - `GET /api/me/export`: wajib sesi aktif; mengambil data `users`, `accounts` (**hanya `providerId`, `accountId`, `createdAt` — dilarang keras menyertakan `accessToken`, `refreshToken`, `idToken`, atau `session.token`**), `user_onboarding_profiles`, `user_progress`, `user_sync_metadata`, dan `user_saved_snippets`; membalas JSON rapi dengan `Content-Disposition: attachment; filename="massbim-dev-lab-data-export.json"`.
  - `POST /api/me/sessions/revoke-others` (atau memanggil `auth.api.revokeSessions`): mencabut seluruh sesi akun di semua perangkat.
  - `DELETE /api/me`: mewajibkan body `{ confirmation: "HAPUS AKUN" }`; menjalankan penghapusan baris `users` di D1 (relasi `ON DELETE CASCADE` membersihkan seluruh tabel turunan), menghapus cookie sesi, dan membalas `{ deleted: true }`.
- **Frontend (`src/pages/SettingsPage.tsx`):**
  - Rute `/settings` dengan 3 tab aksesibel keyboard (`Profil & Akun`, `Sesi & Keamanan`, `Data & Privasi (UU PDP)`):
    - Menampilkan provider OAuth tertaut dan tombol tautkan provider kedua bila tersedia.
    - Tombol **Keluar di Perangkat Ini**, **Keluar & Bersihkan Data Perangkat Bersama**, dan **Keluar dari Semua Perangkat**.
    - Tombol **Unduh Salinan Data (JSON)** yang mengunduh hasil `/api/me/export`.
    - Bagian **Hapus Akun Permanen** dengan dialog/panel konfirmasi ketik `HAPUS AKUN` (tanpa `window.confirm`), lalu membersihkan state lokal dan mengarahkan ke `/`.

---

## Verification & Testing Plan

- **Unit & Integration Tests (`tests/`):**
  1. `tests/auth-security.test.ts`: menguji `sanitizeRedirectPath` (berbagai payload open-redirect `https://`, `//`, `/\evil`, encoded slash), `stripDangerousKeys`, serta batas rate limiter.
  2. `tests/sync-merge.test.ts`: menguji `mergeProgressSnapshots` (komutatif/simetri, anti-turun XP/pangkat/lencana/streak, upgrade `usedQuickFill`, penolakan `itemCode` tidak sah, anti-pollution) dan penghitungan diff *batch write* (0 tulis saat identik).
  3. `tests/api-routes-006.test.ts`: menguji rute Hono (`GET /api/health`, `GET /api/me/progress`, `POST /api/me/progress/sync`, `GET /api/me/export` bebas token OAuth, `DELETE /api/me` cascade) menggunakan adapter SQLite / D1 test harness in-memory + sesi terautentikasi mock.
- **Cek Standar:** `npm run lint` (termasuk `tsconfig.functions.json`), `npm run build`, dan `npm test`, diikuti uji preview lokal `npx wrangler pages dev dist --d1=DB --persist` sebelum push ke `main`.
