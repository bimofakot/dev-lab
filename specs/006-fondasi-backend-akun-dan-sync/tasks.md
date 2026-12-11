---
description: "Daftar tugas fitur 006: Fondasi Backend Cloudflare (Hono + D1 + Drizzle), Akun OAuth (Better Auth), Union-Merge Sync, Logout Hygiene & Kepatuhan UU PDP"
---

# Tasks: Fondasi Backend, Akun OAuth, Union-Merge Sync & Kepatuhan UU PDP

**Input**: `specs/006-fondasi-backend-akun-dan-sync/spec.md`, `specs/006-fondasi-backend-akun-dan-sync/plan.md`, `.specify/memory/constitution.md` v1.1.0, dan `catatan/serah-terima.md`.  
**Prasyarat yang Disarankan**: Pastikan Fitur **`004`** dan **`005`** sudah selesai di kode agar `trackRanks`, `streak`, `themeMode`, `onboarding`, `dailyGoal`, dan `earnedBadges` di `ProgressStoreV3` ikut tersinkron utuh ke D1.

**Tests**: Wajib (`constitution.md` Prinsip I, II, V — Open Redirect Guard, anti-pollution, *Union-Merge Sync* deterministik & diff-only, *Shared PC Logout Hygiene*, serta integrasi endpoint `/api/health`, `/api/me/progress/sync`, `/api/me/export` bebas token OAuth, dan `DELETE /api/me` cascade).

## Format dan Cara Pakai

- Format: `- [ ] T0xx [P?] [Story] Deskripsi`
- **[P]**: boleh dikerjakan bersamaan (file berbeda, tidak saling bergantung).
- Pemilik dapat memerintah **per tugas** (`"kerjakan tugas T001"`) atau **per fase** (`"kerjakan Phase 1"`).
- Setiap fase ditutup dengan `npm run lint`, `npm run build`, dan `npm test`, lalu laporan daftar file yang diubah serta cara pengecekannya.

---

## Phase 1: Dependensi Backend, Skema D1, Migrasi Drizzle & Keamanan Dasar (US1)

**Goal**: Fondasi paket Rilis 2, konfigurasi Cloudflare Pages Functions + D1 (`wrangler.toml`), pemisahan tipe `tsconfig.functions.json`, skema Drizzle + migrasi SQL `ON DELETE CASCADE`, serta helper keamanan Open Redirect & *rate limiter* tersedia dan teruji.

- [ ] T001 [US1] Pasang paket Rilis 2 (`hono`, `drizzle-orm`, `better-auth`, serta `drizzle-kit`, `wrangler`, `@cloudflare/workers-types` sebagai `devDependencies`) dan perbarui `package.json` (`lint` memeriksa `tsc --noEmit && tsc -p tsconfig.functions.json --noEmit`, skrip `db:generate` untuk Drizzle) tanpa mengubah skrip `dev`, `vite.config.ts`, atau `metadata.json`.
- [ ] T002 [P] [US1] Buat konfigurasi infrastruktur lokal & tipe terpisah:
  - `tsconfig.functions.json` (extends `tsconfig.json` untuk `functions/` & `server/` dengan `@cloudflare/workers-types`).
  - `wrangler.toml` (`pages_build_output_dir = "dist"`, `[[d1_databases]] binding = "DB"`), `drizzle.config.ts`, `.dev.vars.example` (placeholder non-rahasia OAuth & `BETTER_AUTH_SECRET`), dan pastikan `.dev.vars` + `.wrangler/` tercantum di `.gitignore`.
- [ ] T003 [US1] Buat `server/db/schema.ts` dan hasilkan migrasi awal SQL di `drizzle/` (`plan.md` D1):
  - Tabel Better Auth: `users`, `sessions`, `accounts`, `verifications` (`ON DELETE CASCADE`).
  - Tabel aplikasi: `user_onboarding_profiles`, `user_progress` (indeks unik `(userId, trackSlug, itemCode)`), `user_sync_metadata`, `user_saved_snippets`, seluruhnya dengan relasi `ON DELETE CASCADE` ke `users.id`.
- [ ] T004 [P] [US1] Buat `server/security.ts` dan `src/utils/redirectGuard.ts` (`plan.md` D2):
  - `sanitizeRedirectPath(rawPath, fallback = '/track/rest-api')` menolak URL eksternal (`http:`, `//`, `\`, skema non-path).
  - `stripDangerousKeys` (Anti-Prototype Pollution untuk payload API) dan middleware *rate limiting* ringan per-IP / per-user (`429` + `Retry-After`).

**Checkpoint Phase 1**: `npm run lint`, `npm run build`, dan `npm test` lulus; migrasi `drizzle/` valid.

---

## Phase 2: Better Auth Factory, Router Hono `/api/*` & Endpoint Sync + UU PDP (US1, US2, US4)

**Goal**: Seluruh API server-side (`/api/health`, `/api/auth/*`, `/api/me/progress`, `/api/me/progress/sync`, `/api/me/export`, `/api/me/sessions/revoke-others`, `DELETE /api/me`) berjalan di Cloudflare Pages Functions (`functions/api/[[route]].ts`) dengan *Union-Merge* deterministik, diff-only `db.batch()`, dan kepatuhan UU PDP.

- [ ] T005 [P] [US2] Buat `src/utils/syncMerge.ts` (`plan.md` D3):
  - Fungsi murni `mergeProgressSnapshots(local, remote, validItemCodes)` yang menggabungkan `completedItems` (XP tertinggi, `firstTryBonus` OR, `usedQuickFill` AND, `completedAt` terawal), `trackRanks` (`Math.max`), `earnedBadges` (union terawal), `streak`, `dailyGoal`, `placementResult`, dan `onboarding` tanpa pernah menurunkan capaian.
  - Helper `computeProgressDiff(merged, dbSnapshot)` untuk menentukan hanya baris `user_progress` & `user_sync_metadata` yang berubah sebelum dieksekusi lewat `db.batch()`.
- [ ] T006 [US1] Buat `server/auth.ts` (`plan.md` D2):
  - Factory `createAuth(env)` per-request untuk Better Auth + Drizzle D1 (`drizzle-orm/d1`), Google & GitHub OAuth opsional berdasarkan secret di `env`, `accountLinking` (`trustedProviders: ['google', 'github']`, `allowDifferentEmails: false`), serta atribut cookie `HttpOnly; SameSite=Lax; Secure`.
- [ ] T007 [US1][US2][US4] Buat `functions/api/[[route]].ts` dan helper handler `server/apiApp.ts` (`plan.md` D1, D3, D5):
  - Mount Hono `.basePath('/api')` dengan `GET /api/health` dan `ALL /api/auth/*` diteruskan ke `createAuth(c.env).handler`.
  - Middleware autentikasi sesi (`auth.api.getSession`) untuk seluruh rute `/api/me/*`.
  - `GET /api/me/progress` dan `POST /api/me/progress/sync` (validasi Zod + `stripDangerousKeys` + daftar `itemCode` resmi + `mergeProgressSnapshots` + `computeProgressDiff` via `c.env.DB.batch()`).
  - `GET /api/me/export` (mengembalikan JSON portabilitas data **UU PDP** tanpa menyertakan `accessToken`, `refreshToken`, `idToken`, atau `session.token`).
  - `POST /api/me/sessions/revoke-others` dan `DELETE /api/me` (verifikasi frasa `"HAPUS AKUN"`, hapus `users` memicu `ON DELETE CASCADE`, cabut cookie sesi).

**Checkpoint Phase 2**: `npm run lint`, `npm run build`, dan `npm test` lulus; rute Hono dapat diuji terisolasi lewat `server/apiApp.ts`.

---

## Phase 3: Client Auth Dual-Mode, `/login`, Sync Otomatis, Logout Hygiene & `/settings` (US1, US2, US3, US4)

**Goal**: Frontend tetap berjalan 100% lokal saat `/api/*` belum tersedia, menyediakan halaman `/login` non-blokir, *Loss Aversion Banner*, *Union-Merge Sync* otomatis, *Shared PC Logout Hygiene* + `BroadcastChannel`, dan halaman `/settings` 3 tab untuk manajemen sesi serta UU PDP.

- [ ] T008 [US1][US2][US3] Buat `src/context/AuthContext.tsx` dan perbarui `src/context/LabContext.tsx` + `src/App.tsx` (`plan.md` D4):
  - `AuthContext.tsx` mengecek `/api/auth/get-session` secara aman (*graceful fallback* ke mode anonim bila `404`/offline), memicu initial `POST /api/me/progress/sync` saat login, menjadwalkan *debounced sync* saat progres bertambah, serta mendengarkan `BroadcastChannel('massbim_auth_sync')` untuk `LOGOUT`, `ACCOUNT_DELETED`, dan `PROGRESS_SYNCED`.
  - Di `LabContext.tsx`: tambah `applySyncedStore(mergedStore)` dan `resetLocalSensitiveState()` (untuk mode keluar *Shared PC*: bersihkan progres/token lokal & `sessionStorage` jejak misi, sambil menjaga preferensi tema).
  - Daftarkan rute `/login` dan `/settings` di `src/App.tsx`.
- [ ] T009 [P] [US1][US2] Buat `src/pages/LoginPage.tsx` serta perbarui `src/components/layout/AppShell.tsx` dan `src/pages/TrackPage.tsx` (`plan.md` D4):
  - `LoginPage.tsx`: halaman masuk Google & GitHub dengan `sanitizeRedirectPath`, penjelasan manfaat sinkron awan (sapaan `"kamu"`), dan tombol **Lanjut Belajar Tanpa Akun**.
  - `AppShell.tsx`: tampilkan menu akun ringkas (status masuk / tombol **Masuk** ke `/login` / tautan `/settings`).
  - `TrackPage.tsx`: tambah *Loss Aversion Banner* non-blokir yang bisa ditutup ketika pengguna tamu mencapai `>= 5` langkah selesai.
- [ ] T010 [P] [US3][US4] Buat `src/pages/SettingsPage.tsx` (`plan.md` D5):
  - 3 tab aksesibel keyboard (`Profil & Akun`, `Sesi & Perangkat`, `Data & Privasi (UU PDP)`).
  - Tombol keluar standar, **Keluar & Bersihkan Perangkat Bersama**, dan **Keluar dari Semua Perangkat**.
  - Tombol **Unduh Salinan Data (JSON)** (`GET /api/me/export`) dan panel konfirmasi **Hapus Akun Permanen** (ketik `HAPUS AKUN`, tanpa `window.confirm`/`window.alert`).

**Checkpoint Phase 3**: `npm run lint`, `npm run build`, dan `npm test` lulus penuh; mode statis tanpa `/api/*` di browser berjalan tanpa error.

---

## Phase 4: Suite Tes Otomatis Backend & Sync, Dokumentasi & Verifikasi Wrangler (US1..US4)

**Goal**: Seluruh alur keamanan, merge deterministik, diff-only D1 batch, logout hygiene, dan endpoint UU PDP teruji otomatis di Vitest, dokumen proyek mutakhir, serta siap diuji dengan D1 lokal lewat Wrangler.

- [ ] T011 [P] [US1] Buat `tests/auth-security.test.ts`: uji lengkap `sanitizeRedirectPath` (berbagai payload open-redirect), `stripDangerousKeys`, serta batas middleware *rate limiter*.
- [ ] T012 [P] [US2][US3] Buat `tests/sync-merge.test.ts`: uji simetri & sifat monotonik `mergeProgressSnapshots` (XP, pangkat, lencana, streak, upgrade `usedQuickFill`), penolakan `itemCode` liar & `__proto__`, `computeProgressDiff` (0 batch write saat identik), serta helper pembersihan *Shared PC Logout Hygiene*.
- [ ] T013 [US1][US2][US4] Buat `tests/api-routes-006.test.ts`: uji end-to-end `server/apiApp.ts` (`/api/health`, `401` tanpa sesi, `POST /api/me/progress/sync` dengan D1 mock/harness lokal, `GET /api/me/export` terverifikasi bebas token OAuth, dan `DELETE /api/me` beserta verifikasi `ON DELETE CASCADE`).
- [ ] T014 [US1..US4] Sinkronkan status Fitur `006` dan panduan konfigurasi OAuth / D1 (`wrangler d1 create`, `wrangler d1 migrations apply`, `wrangler secret put`) di `README.md`, `catatan/serah-terima.md`, `catatan/catatan-sinkronisasi.md`, dan `src/pages/SupportPages.tsx` (`ChangelogPage`), lalu jalankan `npm run lint`, `npm run build`, dan `npm test`.
- [ ] T015 [Pemilik] Siapkan database Cloudflare D1 & OAuth Apps (Google Cloud Console + GitHub OAuth App dengan callback `/api/auth/callback/{google,github}`), verifikasi lokal lewat `npx wrangler pages dev dist --d1=DB --persist` (`/login`, sync lintas tab, `/settings` ekspor UU PDP & hapus akun), atur secret di Cloudflare Pages Dashboard, lalu saat siap 🚀 Push ke `main`, cek CI hijau, dan PR `main` → `production`.

**Checkpoint Phase 4**: Seluruh `SC-001` s.d. `SC-005` terpenuhi; fondasi akun, sync, dan UU PDP Rilis 2 siap untuk fitur **`007`** (Ujian Bab Server-Side & Sertifikat Publik `/verify/:code`).

---

## Dependensi dan Urutan

- **Phase 1 (`T001` → `T003`, dengan `T002`/`T004` paralel)** wajib selesai sebelum Phase 2 agar tipe D1, skema tabel, dan helper keamanan tersedia.
- **Phase 2 (`T005`, `T006` → `T007`)** menyiapkan API backend agar Phase 3 (`T008` → `T009`/`T010`) dapat mengonsumsi endpoint yang pasti.
- **Phase 4 (`T011`, `T012` paralel → `T013` → `T014`)** menutup verifikasi otomatis dan dokumentasi sebelum `T015` oleh pemilik.
