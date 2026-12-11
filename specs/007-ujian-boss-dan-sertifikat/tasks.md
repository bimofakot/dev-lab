---
description: "Daftar tugas fitur 007: Ujian Bab (Boss) Server-Side, Jeda Anti-Reload di D1, dan Sertifikat Publik (/verify/:certificateCode)"
---

# Tasks: Ujian Bab (Boss) Server-Side & Sertifikat Publik

**Input**: `specs/007-ujian-boss-dan-sertifikat/spec.md`, `specs/007-ujian-boss-dan-sertifikat/plan.md`, `.specify/memory/constitution.md` v1.1.0, dan `catatan/serah-terima.md`.  
**Prasyarat Wajib**: Pastikan Fitur **`004`**, **`005`**, dan **`006`** sudah selesai di kode agar `trackRanks`, `KODEPOLIS_CHAPTERS`, backend Hono + D1 + Drizzle, Better Auth, `/api/me/export`, dan `DELETE /api/me` sudah aktif.

**Tests**: Wajib (`constitution.md` Prinsip I, II, V — tes jeda `30→60→90→120` + reset `00.00` lokal, privasi payload ujian tanpa bocoran kunci, eksekusi `VirtualRouter` server-side + anti-reload, Crockford Base32 + klaim syarat `33/33` & `8/8`, snapshot *immutable*, `caches.default`, dan hapus cache saat `DELETE /api/me`).

## Format dan Cara Pakai

- Format: `- [ ] T0xx [P?] [Story] Deskripsi`
- **[P]**: boleh dikerjakan bersamaan (file berbeda, tidak saling bergantung).
- Pemilik dapat memerintah **per tugas** (`"kerjakan tugas T001"`) atau **per fase** (`"kerjakan Phase 1"`).
- Setiap fase ditutup dengan `npm run lint`, `npm run build`, dan `npm test`, lalu laporan daftar file yang diubah serta cara pengecekannya.

---

## Phase 1: Skema D1, Migrasi Drizzle, Cooldown & Seed Soal Privat (US1, US2, US3)

**Goal**: Skema database ujian dan sertifikat tersedia di D1 dengan `ON DELETE CASCADE`, logika jeda anti-reload + reset `00.00` lokal teruji murni, dan jalur seed privat menjaga soal boss di luar repo publik.

- [ ] T001 [US1][US3] Perbarui `server/db/schema.ts` dan hasilkan migrasi Drizzle baru di `drizzle/` (`plan.md` D1):
  - Tambah tabel `chapter_exam_specs`, `chapter_exam_sessions` (indeks unik `(userId, chapterNumber)`), `chapter_exam_passes` (indeks unik `(userId, trackSlug, chapterNumber, curriculumVersion)`), dan `certificates` (unik `certificateCode` & indeks unik `(userId, trackSlug, curriculumVersion)`), seluruh tabel pengguna memakai `ON DELETE CASCADE`.
- [ ] T002 [P] [US2] Buat `server/examCooldown.ts` (`plan.md` D2):
  - `resolveSafeLocalDateKey(timeZone, now)` tervalidasi `Intl.DateTimeFormat` (fallback `'Asia/Jakarta'`).
  - `reconcileExamSessionForDate`, `calculateCooldownMinutes` (`30 → 60 → 90 → 120` mentok), dan `recordFailedExamSubmit` (kuota `3` kesempatan per putaran, blokir `429` selama `now < cooldownUntil`).
- [ ] T003 [P] [US1] Buat skrip seed privat `scripts/seed-exams.ts` dan fixture uji sintetis `tests/fixtures/exam-specs.synthetic.json` (`plan.md` D1):
  - Tambahkan `.private/` ke `.gitignore` dan sediakan `ExamSpecSchema` (Zod `.strict()`) agar pemilik dapat mengisi soal boss Bab 1–8 di lokal tanpa pernah memasukkannya ke Git publik; tambah skrip `"db:seed-exams"` opsional di `package.json` (tanpa menyentuh skrip `dev`).

**Checkpoint Phase 1**: `npm run lint`, `npm run build`, dan `npm test` lulus; migrasi `drizzle/` valid.

---

## Phase 2: Mesin Ujian Server-Side, Generator Sertifikat & Endpoint Hono (US1, US2, US3, US4)

**Goal**: Seluruh alur ujian praktik, klaim sertifikat *immutable*, verifikasi publik dengan `caches.default`, serta integrasi UU PDP berjalan aman di `server/apiApp.ts`.

- [ ] T004 [US1][US2] Buat `server/examEngine.ts` (`plan.md` D2):
  - Integrasikan `executeVirtualRequest` (`src/engine/virtualRouter.ts`) dan `gradeMission` (`src/engine/grader.ts`) pada `VirtualState` sesi ujian di D1 (batas 20 langkah per sesi, sanitasi `stripDangerousKeys`).
  - Implementasikan `sanitizeExamSpecForClient` (dilarang keras mengirim `key`, `shortcuts`, `hints`, atau kondisi `all` rahasia), `executeExamStep`, dan `submitExamSession` (simpan `chapter_exam_passes` + naikkan `trackRanks['rest-api']` monotonik saat lulus).
- [ ] T005 [P] [US3][US4] Buat `server/certificates.ts` (`plan.md` D3):
  - Generator & normalizer kode **Crockford Base32** (`MSB-R1-XXXX-XXXX` dari `crypto.getRandomValues`, bebas karakter `I/L/O/U`).
  - Helper verifikasi kelayakan klaim (`33/33` item `user_progress` resmi & `8/8` bab lulus di `chapter_exam_passes`), validasi `recipientName` (`2..80` karakter), serta helper `buildCertificateCacheKey` / invalidasi `caches.default`.
- [ ] T006 [US1][US2][US3][US4] Perbarui `server/apiApp.ts` (`plan.md` D2, D3):
  - Tambah rute terautentikasi: `GET /api/me/exams`, `GET /api/me/exams/:chapter`, `POST /api/me/exams/:chapter/step`, `POST /api/me/exams/:chapter/reset`, `POST /api/me/exams/:chapter/submit`, dan `POST /api/me/certificates/claim` (dengan *rate limiting* & penegakan `429 + Retry-After` saat jeda aktif).
  - Tambah rute publik `GET /api/certificates/verify/:code` dengan `Cache-Control: public, max-age=86400` dan integrasi `caches.default`.
  - Perbarui `GET /api/me/export` (sertakan `examPasses` & `certificates` milik user) dan `DELETE /api/me` (hapus cache `caches.default` untuk seluruh sertifikat milik user sebelum `ON DELETE CASCADE`).

**Checkpoint Phase 2**: `npm run lint`, `npm run build`, dan `npm test` lulus penuh.

---

## Phase 3: Antarmuka Ujian Boss, Sertifikat Cetak/Share Card & Verifikasi Publik (US1, US2, US3, US4)

**Goal**: Pelajar dapat menantang boss tiap bab lewat *workbench* tanpa petunjuk, melihat hitung mundur jeda, mengklaim serta mencetak/mengunduh sertifikat, dan siapa pun dapat memverifikasi kode sertifikat di `/verify/:certificateCode`.

- [ ] T007 [P] [US1][US2] Perbarui `src/components/lab/RequestWorkbench.tsx` dan buat `src/pages/ExamPage.tsx` (`plan.md` D4):
  - Tambah prop opsional `mode?: 'mission' | 'sandbox' | 'exam'`, `onExecuteCustom`, dan `disabled` di `RequestWorkbench.tsx` tanpa mengganggu mode misi/sandbox existing.
  - Di `ExamPage.tsx` (`/track/rest-api/exam/:chapterNumber`): tampilkan metadata boss Kodepolis, daftar syarat lulus, indikator sisa kesempatan (`x/3`), hitung mundur jeda `MM:SS`, tombol **Reset Sesi Uji** & **Serahkan Jawaban Boss**, tanpa hint/Isi Contoh, serta banner ramah jika belum login atau `/api/*` belum aktif.
- [ ] T008 [P] [US3][US4] Buat `src/utils/shareCard.ts`, `src/pages/CertificatePage.tsx`, dan `src/pages/VerifyCertificatePage.tsx` (`plan.md` D4):
  - `src/utils/shareCard.ts`: generator gambar PNG `1200×630` lewat HTML5 Canvas 2D browser tanpa paket eksternal.
  - `src/pages/CertificatePage.tsx` (`/certificates/:certificateCode`): tampilan sertifikat resmi + CSS `@media print` bersih untuk PDF + tombol **Unduh Share Card PNG (1200×630)** + tombol salin tautan verifikasi.
  - `src/pages/VerifyCertificatePage.tsx` (`/verify/:certificateCode`): halaman verifikasi publik tanpa login beserta kolom pencarian kode dan label versi kurikulum (`Kurikulum v1`).
- [ ] T009 [US1][US3][US4] Perbarui `src/pages/TrackPage.tsx` dan `src/App.tsx` (`plan.md` D4):
  - Daftarkan rute `/track/rest-api/exam/:chapterNumber`, `/certificates/:certificateCode`, dan `/verify/:certificateCode` di `src/App.tsx`.
  - Di `TrackPage.tsx`: tambah tombol **Tantang Boss** / status **Lulus ✓** / status jeda pada Bab `1..8` (tanpa memblokir akses materi bab selanjutnya) serta kartu **Klaim Sertifikat Track 1** dengan dialog/form konfirmasi `recipientName` *immutable* (tanpa `window.prompt`/`window.alert`).

**Checkpoint Phase 3**: `npm run lint`, `npm run build`, dan `npm test` lulus; mode statis tanpa `/api/*` tetap aman tanpa error konsol.

---

## Phase 4: Suite Tes Otomatis `007`, Sinkronisasi Dokumen & Verifikasi Wrangler (US1..US4)

**Goal**: Seluruh aturan keamanan soal, cooldown anti-reload, mesin penilai server-side, generator & validasi sertifikat, edge cache, dan UU PDP teruji otomatis di Vitest serta siap diverifikasi pemilik di Wrangler + D1 lokal.

- [ ] T010 [P] [US2] Buat `tests/exam-cooldown.test.ts`: uji kuota `3` kesempatan, eskalasi `30 → 60 → 90 → 120` menit mentok, blokir `429` saat cooldown, reset `00.00` waktu lokal IANA, dan fallback zona waktu tidak valid.
- [ ] T011 [P] [US1][US2] Buat `tests/exam-engine.test.ts`: pakai `tests/fixtures/exam-specs.synthetic.json` untuk menguji `sanitizeExamSpecForClient` (0 kebocoran `key`/`hints`/`all`), eksekusi multi-step `VirtualRouter` di sesi D1, dan submit gagal vs lulus.
- [ ] T012 [P] [US3][US4] Buat `tests/certificates.test.ts` dan `tests/api-routes-007.test.ts`: uji Crockford Base32 (`MSB-R1-XXXX-XXXX`), syarat klaim `33/33` & `8/8`, idempotensi klaim, sifat *immutable* `recipientName`, header `Cache-Control: public, max-age=86400` di `/api/certificates/verify/:code`, serta penghapusan & invalidasi cache pada `DELETE /api/me`.
- [ ] T013 [US1..US4] Sinkronkan status Fitur `007` dan panduan seed soal privat (`scripts/seed-exams.ts` + `.private/exams/`) di `README.md`, `catatan/serah-terima.md`, `catatan/catatan-sinkronisasi.md`, dan `src/pages/SupportPages.tsx` (`ChangelogPage`), lalu jalankan `npm run lint`, `npm run build`, dan `npm test`.
- [ ] T014 [Pemilik] Terapkan migrasi `drizzle/` terbaru ke D1 lokal & produksi, jalankan `scripts/seed-exams.ts` dari `.private/exams/*.json` (di luar Git), uji alur penuh di `npx wrangler pages dev dist --d1=DB --persist` (tantang boss, paksa 3x gagal + reload cek cooldown tetap aktif, lulus 8/8 & klaim sertifikat, cetak PDF/PNG `1200×630`, cek `/verify/:code` incognito, dan cek `DELETE /api/me` membersihkan sertifikat), lalu saat siap 🚀 Push ke `main`, cek CI hijau, dan PR `main` → `production`.

**Checkpoint Phase 4**: Seluruh `SC-001` s.d. `SC-005` terpenuhi; sistem ujian bab & sertifikat publik Rilis 2 siap untuk fitur **`008`** (*Spaced Repetition* & profil publik `/u/:username`).

---

## Dependensi dan Urutan

- **Phase 1 (`T001`, `T002`, `T003` paralel)** wajib selesai sebelum Phase 2 agar tabel D1 dan logika cooldown tersedia.
- **Phase 2 (`T004`, `T005` paralel → `T006`)** menyiapkan seluruh endpoint backend sebelum Phase 3 (`T007`, `T008` paralel → `T009`).
- **Phase 4 (`T010`, `T011`, `T012` paralel → `T013`)** menutup verifikasi otomatis & dokumentasi sebelum `T014` oleh pemilik.
