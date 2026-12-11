---
description: "Daftar tugas fitur 008: Asah Ingatan 3 Menit (Spaced Repetition Praktik) dan Profil Publik Opt-In (/u/:username)"
---

# Tasks: Asah Ingatan 3 Menit (Spaced Repetition) & Profil Publik `/u/:username`

**Input**: `specs/008-spaced-repetition-dan-profil-publik/spec.md`, `specs/008-spaced-repetition-dan-profil-publik/plan.md`, `.specify/memory/constitution.md` v1.1.0, dan `catatan/serah-terima.md`.  
**Prasyarat Urutan**:
- **Phase 1 & Phase 2** membutuhkan Fitur **`004`** & **`005`** sudah selesai di kode (`getLocalDateKey`, `streak`, `dailyGoal`, `BADGE_CATALOG`, sapaan *"kamu"*).
- **Phase 3, Phase 4 & Phase 5** wajib dijalankan setelah Fitur **`006`** (Hono + D1 + Drizzle + Better Auth + UU PDP) dan **`007`** (tabel `certificates` + `/verify/:code` + `caches.default`) selesai di kode.

**Tests**: Wajib (`constitution.md` Prinsip I, II, V — jadwal interval `1→3→7→14→30` + reset saat lupa tanpa menurunkan XP, kompatibilitas mundur `massbim_lab_v3`, validasi username + *reserved slugs* + cooldown `30` hari, proyeksi bebas PII di `/api/profiles/:username`, serta invalidasi `caches.default` pada toggle privat & `DELETE /api/me`).

## Format dan Cara Pakai

- Format: `- [ ] T0xx [P?] [Story] Deskripsi`
- **[P]**: boleh dikerjakan bersamaan (file berbeda, tidak saling bergantung).
- Pemilik dapat memerintah **per tugas** (`"kerjakan tugas T001"`) atau **per fase** (`"kerjakan Phase 1"`).
- Setiap fase ditutup dengan `npm run lint`, `npm run build`, dan `npm test`, lalu laporan daftar file yang diubah serta cara pengecekannya.

---

## Phase 1: Model Jadwal *Spaced Repetition*, Bank Soal Kilat & Mesin Lokal (US1)

**Goal**: Skema `massbim_lab_v3` tetap kompatibel mundur sekaligus menyimpan `ItemReviewState`, mesin penjadwal `1→3→7→14→30` hari teruji murni, dan bank latihan kilat Bab 1 tersedia.

- [ ] T001 [US1] Perbarui `src/types/lab.ts` dan `src/utils/storage.ts` (`plan.md` D1):
  - Tambah interface `ItemReviewState` dan field opsional `review?: ItemReviewState` pada `CompletedProgressRecord` serta `ProgressStoreV3Schema` (tetap kompatibel dengan cadangan `001`–`007`).
- [ ] T002 [P] [US1] Buat `src/utils/spacedRepetition.ts` (`plan.md` D1):
  - Implementasikan `REVIEW_INTERVAL_LADDER` (`[1, 3, 7, 14, 30]`), `addDaysToLocalDateKey`, `createInitialReviewState`, `recordReviewOutcome` (naik stage saat lulus; reset ke stage `0` / `1` hari saat lupa), `selectDueReviewItems` (maks `3` kartu paling tertunda), dan `countDueReviewItems`.
- [ ] T003 [P] [US1] Buat `src/data/reviewQuestions.ts` (`plan.md` D2):
  - Definisikan bank pertanyaan praktik/konsep kilat tervalidasi Zod untuk 6 fondasi Bab 1 (`bab1-01` s.d. `bab1-06`) lengkap dengan cuplikan HTTP/URL/JSON, opsi jawaban, indeks benar, dan penjelasan singkat bernada *"kamu"*.
- [ ] T004 [US1] Perbarui `src/context/LabContext.tsx` (`plan.md` D1):
  - Otomatis inisialisasi `review` saat `markItemCompleted` menuntaskan item baru, tambah `dueReviewCount` serta aksi `applyReviewResults` (memperbarui `review` secara batch, opsional menjaga `streak` & `dailyGoal` maksimal 1 kali per hari tanpa menambah XP misi).

**Checkpoint Phase 1**: `npm run lint`, `npm run build`, dan `npm test` lulus; penjadwal *Spaced Repetition* siap dipakai UI.

---

## Phase 2: Antarmuka "Asah Ingatan 3 Menit" (`/review`) & Kartu Pengingat (US1)

**Goal**: Pelajar (baik anonim maupun login) dapat mengikuti sesi latihan kilat 3 kartu di `/review` dengan praktik nyata `VirtualRouter` & soal fondasi, serta melihat pengingat non-blokir saat ada materi jatuh tempo.

- [ ] T005 [P] [US1] Buat `src/pages/ReviewPage.tsx` dan daftarkan rute `/review` di `src/App.tsx` (`plan.md` D2):
  - Alur 3 kartu per sesi: soal pilihan ganda interaktif untuk Bab 1 (`reviewQuestions.ts`), dan `RequestWorkbench` mode terisolasi (tanpa *Quick-Fill*/*Hints*, `VirtualState` bersih) + `gradeMission` untuk misi Bab 2–8, beserta tombol **Perlu Diulang** dan ringkasan jadwal berikutnya di akhir sesi.
- [ ] T006 [P] [US1] Perbarui `src/pages/TrackPage.tsx`, `src/pages/LandingPage.tsx`, dan `src/components/layout/AppShell.tsx` (`plan.md` D4):
  - Tampilkan kartu non-blokir **Asah Ingatan 3 Menit (`{dueReviewCount}` siap diulas)** di `TrackPage.tsx` (dan kartu ringkas di `LandingPage.tsx` bila `dueReviewCount > 0`), serta tautan cepat di navigasi/palette bila relevan.

**Checkpoint Phase 2**: `npm run lint`, `npm run build`, dan `npm test` lulus; sesi `/review` berjalan mulus 100% di browser.

---

## Phase 3: Skema D1, Migrasi Drizzle, Sync Review & API Profil Publik (US2, US3, US4)

**Goal**: Jadwal review tersinkron ke D1, skema & API profil publik opt-in (`isPublicProfile` default `false`) berjalan di Hono dengan validasi slug + cooldown `30` hari, bebas PII, dan terintegrasi UU PDP serta `caches.default`.

- [ ] T007 [US2][US3] Perbarui `server/db/schema.ts` dan hasilkan migrasi Drizzle baru di `drizzle/` (`plan.md` D3):
  - Tambah kolom `reviewStage`, `intervalDays`, `nextReviewAt`, `lastReviewedAt`, `reviewCount` pada `user_progress`.
  - Tambah tabel `user_public_profiles` (`isPublicProfile` default `false`, `showXpAndStreak` default `true`, `username` unik, `ON DELETE CASCADE`) dan `reserved_username_cooldowns` (`ON DELETE CASCADE`).
- [ ] T008 [P] [US3] Buat `server/publicProfiles.ts` (`plan.md` D3):
  - Implementasikan `validatePublicUsername` (regex `^[a-z0-9](?:[a-z0-9_-]{1,22}[a-z0-9])?$`, panjang `3..24`, lowercase, `RESERVED_PUBLIC_USERNAMES`), `sanitizePublicDisplayName`, `sanitizePublicBio`, dan helper invalidasi `caches.default` untuk `/api/profiles/:username`.
- [ ] T009 [P] [US2] Perbarui `src/utils/syncMerge.ts` (`plan.md` D3):
  - Tambah penggabungan deterministik `review` pada `mergeProgressSnapshots` (mengambil `lastReviewedAt` terbaru / `reviewCount` tertinggi) dan sertakan kolom review dalam `computeProgressDiff` tanpa menambah write bila identik.
- [ ] T010 [US2][US3][US4] Perbarui `server/apiApp.ts` (`plan.md` D3):
  - Tambah `POST /api/me/review/complete` (validasi Zod maks 5 item, update `user_progress` & metadata via `db.batch()`).
  - Tambah `GET /api/me/public-profile` dan `PUT /api/me/public-profile` (cek konflik, cek `reserved_username_cooldowns`, catat cooldown `30` hari saat ganti slug, invalidasi cache slug lama & baru).
  - Tambah rute publik `GET /api/profiles/:username` (bebas PII, `Cache-Control: public, max-age=300`, `404` bila privat/tidak ada, terintegrasi `caches.default`).
  - Perbarui `GET /api/me/export` (sertakan `publicProfile` & metadata `review`), `DELETE /api/me` (invalidasi cache `/api/profiles/:username` sebelum `ON DELETE CASCADE`), serta invalidasi cache profil publik saat `POST /api/me/progress/sync` atau `POST /api/me/certificates/claim` berhasil.

**Checkpoint Phase 3**: `npm run lint`, `npm run build`, dan `npm test` lulus penuh.

---

## Phase 4: Pengaturan Profil Publik di `/settings` & Halaman `/u/:username` (US3, US4)

**Goal**: Pelajar dapat mengaktifkan dan mengatur profil publik secara opt-in di `/settings`, dan siapa pun dapat melihat portofolio terverifikasi di `/u/:username` dengan perlindungan SEO `noindex` saat privat.

- [ ] T011 [P] [US3] Perbarui `src/pages/SettingsPage.tsx` (`plan.md` D4):
  - Tambah bagian/tab **Profil Publik (`/u/:username`)**: sakelar opt-in (default non-aktif), input `username` + validasi langsung + pratinjau tautan, input `displayName` & `bio` (maks 160 karakter), toggle tampilkan XP/streak, info privasi bebas email, dan tombol salin/buka `/u/:username`.
- [ ] T012 [P] [US4] Buat `src/pages/PublicProfilePage.tsx` dan daftarkan rute `/u/:username` di `src/App.tsx` (`plan.md` D4):
  - Tampilkan portofolio Kodepolis (nama tampilan, `@username`, bio, pangkat Track 1, lencana `BADGE_CATALOG` yang diraih, daftar sertifikat resmi bertautan ke `/verify/:certificateCode`, serta fallback ramah untuk mode statis atau `404`/privat dengan `<meta name="robots" content="noindex, nofollow">` dinamis).

**Checkpoint Phase 4**: `npm run lint`, `npm run build`, dan `npm test` lulus; mode statis tanpa `/api/*` tetap berjalan tanpa galat konsol.

---

## Phase 5: Suite Tes Otomatis `008`, Sinkronisasi Dokumen & Verifikasi Wrangler (US1..US4)

**Goal**: Seluruh alur *Spaced Repetition*, validasi username, cooldown slug, anti-PII profil publik, edge cache invalidation, dan UU PDP teruji otomatis di Vitest serta siap diverifikasi pemilik di Wrangler + D1 lokal.

- [ ] T013 [P] [US1] Buat `tests/spaced-repetition.test.ts`: uji tangga interval `1 → 3 → 7 → 14 → 30`, reset saat lupa tanpa menurunkan XP/pangkat, `selectDueReviewItems` maks `3` item paling tertunda, keutuhan `reviewQuestions.ts` untuk `bab1-01..06`, dan kompatibilitas cadangan `massbim_lab_v3` lama.
- [ ] T014 [P] [US3][US4] Buat `tests/public-profile.test.ts` dan `tests/api-routes-008.test.ts`: uji `validatePublicUsername` (*reserved slugs*, format salah, normalisasi), cooldown `30` hari saat ganti slug, `POST /api/me/review/complete`, `GET /api/profiles/:username` (bebas email/PII, `404` saat privat, `Cache-Control`), serta `GET /api/me/export` & invalidasi cache saat `DELETE /api/me`.
- [ ] T015 [US1..US4] Sinkronkan status Fitur `008` (penutupan penuh **Rilis 2**) di `README.md`, `catatan/serah-terima.md`, `catatan/catatan-sinkronisasi.md`, dan `src/pages/SupportPages.tsx` (`ChangelogPage`), lalu jalankan `npm run lint`, `npm run build`, dan `npm test`.
- [ ] T016 [Pemilik] Terapkan migrasi `drizzle/` terbaru ke D1 lokal & produksi, verifikasi alur lengkap lewat `npx wrangler pages dev dist --d1=DB --persist` (`/review` lokal + sync ke D1, aktifkan & matikan profil publik di `/settings`, cek `/u/:username` di tab incognito, uji ganti slug & `DELETE /api/me`), lalu saat siap 🚀 Push ke `main`, cek CI hijau, dan PR `main` → `production`.

**Checkpoint Phase 5**: Seluruh `SC-001` s.d. `SC-005` terpenuhi; seluruh cakupan **Rilis 2** Massbim Dev Lab tuntas.

---

## Dependensi dan Urutan

- **Phase 1 (`T001` → `T004`, dengan `T002`/`T003` paralel)** menyiapkan state & mesin penjadwal sebelum **Phase 2 (`T005`, `T006` paralel)**.
- **Phase 3 (`T007` → `T010`, dengan `T008`/`T009` paralel)** membangun skema D1, validasi profil publik, dan endpoint backend sebelum **Phase 4 (`T011`, `T012` paralel)**.
- **Phase 5 (`T013`, `T014` paralel → `T015`)** menutup tes otomatis & dokumentasi sebelum `T016` oleh pemilik.
