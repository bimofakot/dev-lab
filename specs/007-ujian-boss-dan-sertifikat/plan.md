---
description: "Rencana implementasi fitur 007: Ujian Bab (Boss) Server-Side, Jeda Anti-Reload di D1, dan Sertifikat Publik (/verify/:certificateCode)"
---

# Implementation Plan: Ujian Bab (Boss) Server-Side & Sertifikat Publik

**Branch**: `main` | **Date**: 2026-12-11 | **Spec**: `specs/007-ujian-boss-dan-sertifikat/spec.md`  
**Prasyarat Urutan**: Fitur **`004`** (XP & `trackRanks`), **`005`** (`KODEPOLIS_CHAPTERS` & sapaan *"kamu"*), dan **`006`** (Hono + D1 + Drizzle + Better Auth + `/api/me/*` + UU PDP) wajib sudah tuntas di codebase sebelum eksekusi `007`.

---

## Summary

Melanjutkan **Rilis 2** Massbim Dev Lab di atas fondasi backend `006`:
1. **Skema D1 Ujian & Sertifikat + Migrasi Drizzle (`server/db/schema.ts`, `drizzle/`):** Menambah 4 tabel (`chapter_exam_specs`, `chapter_exam_sessions`, `chapter_exam_passes`, `certificates`) seluruhnya dengan relasi `ON DELETE CASCADE` ke `users.id` untuk menjaga kepatuhan UU PDP.
2. **Privasi Soal & Mesin Penilai Praktik Server-Side (`server/examEngine.ts`, `scripts/seed-exams.ts`):** Soal boss produksi tidak pernah masuk ke repo publik; skrip seed membaca JSON lokal dari `.private/exams/` (di-ignore Git) ke D1. Server mengeksekusi step `RequestWorkbench` via `executeVirtualRequest` (`src/engine/virtualRouter.ts`) pada `VirtualState` sesi D1 dan menilai lewat `gradeMission` (`src/engine/grader.ts`), dengan jeda `30 → 60 → 90 → 120` menit persisten di D1 dan reset `00.00` waktu lokal.
3. **Kode Sertifikat Crockford Base32, Snapshot *Immutable* & Edge Cache (`server/certificates.ts`, `server/apiApp.ts`):** Penerbitan sertifikat (`MSB-R1-XXXX-XXXX`) hanya setelah `33/33` langkah dan `8/8` ujian lulus di server, snapshot `recipientName` *immutable*, serta rute publik `/api/certificates/verify/:code` dengan Cloudflare Cache API (`caches.default`, `max-age=86400`) + invalidasi cache saat `DELETE /api/me`.
4. **Antarmuka Ujian, Cetak PDF & Canvas Share Card (`ExamPage.tsx`, `CertificatePage.tsx`, `VerifyCertificatePage.tsx`):** Memanfaatkan kembali `RequestWorkbench` dalam mode ujian tanpa petunjuk/*Isi Contoh*, cetak PDF lewat `@media print`, dan gambar `1200×630` PNG via Canvas 2D browser (0 paket baru).

---

## Technical Context

- **Stack Terpakai:** React 19, TypeScript, React Router 7, Vite 8, Tailwind CSS 4, Zod, Hono, Drizzle ORM (`drizzle-orm/d1`), Better Auth, Vitest (seluruhnya sudah terpasang di `001`–`006`).
- **Dependensi Baru (`constitution.md` Prinsip V):** **0 paket baru.**
  - PDF menggunakan CSS `@media print` bawaan browser.
  - Share Card `1200×630` menggunakan HTML5 Canvas 2D API bawaan browser.
  - Kode sertifikat acak menggunakan `crypto.getRandomValues` standar Web Crypto API.
- **Reuse Mesin Rilis 1:**
  - `src/engine/virtualRouter.ts` (`createInitialVirtualState`, `executeVirtualRequest`) dan `src/engine/grader.ts` (`gradeMission`) adalah fungsi murni TypeScript tanpa ketergantungan DOM, sehingga dapat diimpor langsung oleh `server/examEngine.ts` di Cloudflare Workers / Pages Functions!
  - `src/components/lab/RequestWorkbench.tsx` menerima `request`, `onChangeRequest`, `onExecuted`, dan `assertionResults`, sehingga dapat dibungkus `ExamPage.tsx` dengan mode eksekusi server (`onExecuteRemote`) atau handler kustom tanpa memanggil `VirtualRouter` lokal untuk ujian.
- **Constraints:**
  - `constitution.md` Prinsip II: soal ujian & kunci boss **dilarang** ada di repo publik (`bimofakot/dev-lab`); seluruh pengujian unit/integrasi di repo memakai fixture sintetis non-produksi di `tests/fixtures/exam-specs.synthetic.json`.
  - `public/_headers`: `Content-Security-Policy` sudah mengizinkan `img-src 'self' data:` sehingga preview/unduh PNG Canvas (`canvas.toDataURL('image/png')` / `toBlob`) tetap lolos CSP tanpa perubahan header berisiko.
  - `AGENTS.md`: tidak menyentuh blok terlindungi `vite.config.ts`, `metadata.json`, atau skrip `dev` di `package.json`.

---

## Constitution Check

| Prinsip | Kepatuhan | Catatan |
|---|---|---|
| I. Praktik Aman di Browser | Lulus | Tanpa `fetch()` ke host luar (hanya same-origin `/api/*`), sanitasi `stripDangerousKeys` pada payload step/klaim, nol `window.alert`/`window.confirm`, dan verifikasi publik `/verify/:code` aman tanpa login. |
| II. Penilaian yang Jujur | Lulus | Ujian bab berupa praktik nyata dinilai penuh di server; tanpa *hints* atau *Quick-Fill*; soal privat tidak masuk repo publik; jeda & kuota 3 kesempatan tersimpan di D1 sehingga anti-reload; sertifikat diterbitkan hanya jika `33/33` langkah + `8/8` boss lulus. |
| III. Bahasa dan Nada | Lulus | Seluruh teks ujian, jeda cooldown, dialog konfirmasi nama sertifikat, dan halaman `/verify/:code` memakai sapaan `"kamu"` dengan istilah industri asli (Status Code, Header, Payload, Certificate ID). |
| IV. Ramah untuk Semua Pengguna | Lulus | Mode ujian, kartu sertifikat, tombol cetak PDF/PNG, dan `/verify/:code` ramah keyboard, kontras `>= 4,5:1`, tidak bergantung warna semata, dan mematuhi `prefers-reduced-motion`. |
| V. Sederhana dan Terverifikasi | Lulus | Nol dependensi baru; perubahan terfokus pada ujian server-side & sertifikat; suite tes Vitest mencakup mesin ujian, jeda eskalasi/reset `00.00`, privasi respons publik, klaim sertifikat, *edge cache*, dan *cascade* UU PDP. |

---

## Keputusan Desain & Arsitektur

### D1. Skema D1, Privasi Soal & Skrip Seed Privat (`server/db/schema.ts`, `scripts/seed-exams.ts`)
- **Tabel baru di `server/db/schema.ts`:**
  1. `chapter_exam_specs`:
     - `chapterNumber` (`integer`, PK `1..8`), `trackSlug` (`text`, default `'rest-api'`), `title` (`text`), `guardianName` (`text`), `curriculumVersion` (`text`, default `'v1'`), `specJson` (`text` berisi JSON tervalidasi Zod: `scenario`, `learningObjectives`, `initialRequest`, `checks` berformat `MissionCheck[]`, `domainTag`), `updatedAt` (`text`).
  2. `chapter_exam_sessions`:
     - `id` (`text`, PK), `userId` (`text`, FK `users.id` `ON DELETE CASCADE`), `chapterNumber` (`integer`), `localDateKey` (`text`, `YYYY-MM-DD`), `attemptsUsed` (`integer`, `0..3`), `roundFailures` (`integer`, `>= 0`), `cooldownUntil` (`text | null`), `trailJson` (`text` menyimpan `{ steps: TrailEntry[], currentState: VirtualState }`), `updatedAt` (`text`).
     - Indeks unik: `(userId, chapterNumber)`.
  3. `chapter_exam_passes`:
     - `id` (`text`, PK), `userId` (`text`, FK `users.id` `ON DELETE CASCADE`), `trackSlug` (`text`), `chapterNumber` (`integer`), `curriculumVersion` (`text`), `passedAt` (`text`), `attemptsInPassingRound` (`integer`).
     - Indeks unik: `(userId, trackSlug, chapterNumber, curriculumVersion)`.
  4. `certificates`:
     - `id` (`text`, PK), `certificateCode` (`text`, unik), `userId` (`text`, FK `users.id` `ON DELETE CASCADE`), `trackSlug` (`text`), `curriculumVersion` (`text`), `recipientName` (`text`, *immutable snapshot*), `rankTitle` (`text`), `totalXpSnapshot` (`integer`), `issuedAt` (`text`), `revokedAt` (`text | null`).
     - Indeks unik: `(userId, trackSlug, curriculumVersion)` untuk idempotensi klaim per versi kurikulum.
- **Jalur Seed Privat (Anti-Kebocoran Soal di GitHub):**
  - Tambahkan `.private/` ke `.gitignore`.
  - Buat `.private/exams.example.json` (contoh format kosong/non-soal, atau dokumentasi struktur di `specs/007/plan.md`) dan skrip `scripts/seed-exams.ts` yang membaca `.private/exams/*.json`, memvalidasi dengan `ExamSpecSchema` (Zod `.strict()`), lalu menghasilkan berkas SQL sementara atau mengeksekusi `wrangler d1 execute` ke D1 lokal/remote. Dengan demikian file soal asli tidak pernah ter-commit ke Git.

### D2. Mesin Penilai Ujian Server-Side & Jeda Anti-Reload (`server/examEngine.ts`, `server/examCooldown.ts`)
- **Fungsi Murni Cooldown & Zona Waktu (`server/examCooldown.ts`):**
  - `resolveSafeLocalDateKey(timeZone?: string, now = new Date()): string`:
    - Memvalidasi string `timeZone` lewat `Intl.DateTimeFormat('en-CA', { timeZone })` (fallback aman ke `'Asia/Jakarta'` bila tidak valid), menghasilkan `YYYY-MM-DD`.
  - `reconcileExamSessionForDate(session, todayKey)`:
    - Jika `session.localDateKey !== todayKey`, reset `localDateKey = todayKey`, `attemptsUsed = 0`, `roundFailures = 0`, `cooldownUntil = null` (sambil tetap mempertahankan riwayat kelulusan di `chapter_exam_passes`).
  - `calculateCooldownMinutes(nextRoundFailures: number): number`:
    - `Math.min(120, nextRoundFailures * 30)` → putaran 1 = `30`, putaran 2 = `60`, putaran 3 = `90`, putaran 4+ = `120` menit (`2` jam).
  - `recordFailedExamSubmit(session, now, todayKey)`:
    - Jika `now < cooldownUntil`: lempar status terstruktur `{ blocked: true, retryAfterSeconds }` (`429`).
    - Tambah `attemptsUsed + 1`. Jika `< 3`, simpan sisa kesempatan (`3 - attemptsUsed`). Jika `>= 3`: naikkan `roundFailures + 1`, reset `attemptsUsed = 0`, set `cooldownUntil = now + calculateCooldownMinutes(roundFailures) * 60_000`.
- **Eksekusi Praktik Server-Side (`server/examEngine.ts`):**
  - `sanitizeExamSpecForClient(spec, session, passRecord, now)`:
    - Mengembalikan **hanya** `chapterNumber`, `title`, `guardianName`, `domainTag`, `scenario`, `learningObjectives`, `initialRequest`, `checkPrompts` (`{ id, label, expected }` **tanpa `all` kondisi & tanpa `after`/`valueFrom` detail teknis kunci**), serta `attemptsUsed`, `attemptsMax: 3`, `roundFailures`, `cooldownUntil`, `passed`, `passedAt`, dan ringkasan `steps` (`rawRequest`, `response` tanpa `stateAfter` internal jika sensitif, `assertionResults` per langkah).
  - `executeExamStep(spec, session, rawRequest, now)`:
    - Memastikan tidak sedang *cooldown* (atau mengizinkan eksperimen? Keputusan tajam: saat *cooldown* terkunci penuh agar pelajar beristirahat dan meninjau materi dulu; `POST /step` dan `POST /submit` sama-sama mengembalikan `429` selama *cooldown*).
    - Memanggil `executeVirtualRequest(req, {}, currentState)` (maks 20 langkah per sesi untuk membatasi ukuran `trailJson` di D1) dan menghitung `gradeMission(itemForGrader, nextTrail)` sehingga pelajar langsung melihat checklist syarat mana yang sudah terpenuhi atau masih gagal (`AssertionResult[]`).
  - `submitExamSession(spec, session, now)`:
    - Menilai `trail` terakhir terhadap seluruh `spec.checks`; jika `passed === true`: simpan ke `chapter_exam_passes`, hitung ulang `trackRanks['rest-api']` di `user_sync_metadata` (monotonik sesuai jumlah bab tuntas + ujian lulus bila berlaku, tidak pernah turun), dan bersihkan status terkunci; jika `false`: jalankan `recordFailedExamSubmit`.

### D3. Kode Sertifikat Crockford Base32, Klaim & Edge Cache (`server/certificates.ts`, `server/apiApp.ts`)
- **Generator Kode (`server/certificates.ts`):**
  - Alfabet Crockford Base32 (`0123456789ABCDEFGHJKMNPQRSTVWXYZ` — 32 karakter tanpa `I`, `L`, `O`, `U`).
  - Mengambil 8 byte acak via `crypto.getRandomValues` → 8 karakter acak terkelompok menjadi `MSB-R1-XXXX-XXXX` (40 bit entropi, mudah dibaca manusia, URL-safe).
  - Normalisasi input verifikasi: huruf besar, hapus spasi berlebih, serta toleransi alias Crockford standar (`I/L -> 1`, `O -> 0`) sebelum pencocokan.
- **Syarat & Idempotensi Klaim (`POST /api/me/certificates/claim`):**
  - Validasi body Zod: `recipientName` (string `2..80` karakter, trim spasi ganda, bebas karakter kontrol).
  - Cek D1:
    1. Jika `certificates` sudah ada untuk `(userId, 'rest-api', 'v1')`: langsung kembalikan sertifikat tersebut (`200`, `alreadyIssued: true`) agar *immutable* dan idempoten.
    2. Hitung `completedCount` di `user_progress` untuk `userId` terhadap seluruh `33` `itemCode` resmi Track 1 (`>= 33`).
    3. Hitung `passedChapters` di `chapter_exam_passes` untuk `userId` (`1..8` lengkap `8/8`).
    4. Jika belum lengkap, balas `422` dengan `{ missingStepsCount, missingExamChapters }` agar UI menampilkan kekurangan secara spesifik.
- **Verifikasi Publik + Cloudflare Cache API (`GET /api/certificates/verify/:code`):**
  - Membentuk cache key berdasarkan request URL kanonik (`/api/certificates/verify/${normalizedCode}`).
  - Jika `typeof caches !== 'undefined' && caches.default`: cek `caches.default.match(cacheKey)`.
  - Jika *miss*, query tabel `certificates` di D1:
    - Bila tidak ditemukan / `revokedAt !== null`: kembalikan `404` dengan `Cache-Control: public, max-age=60` (cegah cache 404 terlalu lama).
    - Bila ditemukan: kembalikan `200` JSON publik (`certificateCode`, `recipientName`, `trackSlug`, `curriculumVersion`, `rankTitle`, `issuedAt`, `status: 'valid'`) dengan `Cache-Control: public, max-age=86400` dan simpan ke `caches.default.put` lewat `executionCtx.waitUntil` (jika tersedia).
  - **Integrasi UU PDP (`DELETE /api/me`):** sebelum menghapus user (yang memicu `ON DELETE CASCADE` ke `certificates`), ambil daftar `certificateCode` milik user tersebut lalu panggil `caches.default.delete(...)` untuk setiap kode agar sertifikat yang dihapus tidak tertinggal di cache edge!

### D4. Halaman Frontend Ujian, Sertifikat & Verifikasi (`ExamPage.tsx`, `CertificatePage.tsx`, `VerifyCertificatePage.tsx`, `TrackPage.tsx`)
- **Rute baru di `src/App.tsx`:**
  - `/track/rest-api/exam/:chapterNumber` → `ExamPage`
  - `/certificates/:certificateCode` → `CertificatePage`
  - `/verify/:certificateCode` → `VerifyCertificatePage`
- **Modifikasi `RequestWorkbench.tsx` (ringan, tetap kompatibel mundur):**
  - Tambah prop opsional `mode?: 'mission' | 'sandbox' | 'exam'` dan `onExecuteCustom?: (req: LabRequest) => Promise<void> | void` serta `disabled?: boolean` sehingga `ExamPage` memakai UI *workbench* yang familier bagi pengguna tanpa menjalankan `VirtualRouter` di sisi browser dan tanpa tombol *Share/Snippets* yang tidak relevan saat ujian.
- **`src/pages/ExamPage.tsx`:**
  - Memanggil `GET /api/me/exams/:chapterNumber` (lewat header zona waktu `X-User-Timezone: Intl.DateTimeFormat().resolvedOptions().timeZone`).
  - Jika tamu / `/api/*` belum tersedia: tampilkan banner ramah (sapaan `"kamu"`) dengan tautan `/login?next=/track/rest-api/exam/:chapterNumber` dan tombol kembali ke `/track/rest-api`.
  - Jika siap: menampilkan header **Ujian Bab X · Penjaga Kodepolis**, skenario masalah, *checklist* syarat lulus (tanpa kunci/hint/Isi Contoh), indikator **Kesempatan (`x/3`)** atau **Hitung Mundur Jeda (`MM:SS`)**, `RequestWorkbench` mode `'exam'`, tombol **Reset Sesi Uji** (reset *trail* saja, bukan kuota), dan tombol **Serahkan Jawaban Boss**.
- **`src/pages/TrackPage.tsx`:**
  - Di setiap header/kartu Bab `1..8`: tampilkan status ujian boss (`Tantang Boss` / `Lulus ✓` / `Jeda MM:SS`) di samping tombol materi — tidak mengunci akses ke bab berikutnya.
  - Tambah kartu **Sertifikat Track 1** di bagian ringkasan atau bawah peta bab: menampilkan progres syarat (`x/33 langkah`, `y/8 ujian boss`), input konfirmasi nama cetak saat syarat terpenuhi (`33/33` & `8/8`), atau tautan langsung ke `/certificates/:code` bila sudah terbit.
- **`src/pages/CertificatePage.tsx` & `src/utils/shareCard.ts`:**
  - Memuat data sertifikat via `GET /api/certificates/verify/:code` (atau state klaim).
  - Menyediakan layout sertifikat profesional bertema Kodepolis (`MS` Monogram, nama penerima *immutable*, badge versi `Kurikulum v1`, pangkat `Arsitek`, kode `MSB-R1-XXXX-XXXX`, tanggal terbit) yang dilengkapi aturan CSS `@media print` (`print:hidden` pada tombol & header AppShell).
  - Helper `renderCertificateShareCardPng(cert)` (`src/utils/shareCard.ts`): menggambar kartu `1200×630` pada `<canvas>` offscreen memakai palet Daylight/Midnight resmi Massbim Dev Lab dan mengunduh file `sertifikat-massbim-${cert.certificateCode}.png`.
- **`src/pages/VerifyCertificatePage.tsx`:**
  - Halaman publik bersih tanpa login (`/verify/:certificateCode`), mengizinkan input pencarian kode sertifikat lain, menampilkan status validasi, versi kurikulum, dan tautan untuk mencoba belajar di `/`.

---

## Verification & Testing Plan

- **Unit & Integration Tests (`tests/`):**
  1. `tests/exam-cooldown.test.ts`: menguji `calculateCooldownMinutes` (`30 → 60 → 90 → 120` mentok), kuota `3` kesempatan, penolakan `429` saat jeda aktif, reset `00.00` waktu lokal IANA (WIB/WITA/WIT), serta penolakan zona waktu palsu.
  2. `tests/exam-engine.test.ts`: menguji `server/examEngine.ts` menggunakan `tests/fixtures/exam-specs.synthetic.json` — memastikan `sanitizeExamSpecForClient` bebas `key`/`hints`/`all`, eksekusi step `VirtualRouter` persisten di `trailJson`, dan submit gagal/lulus sesuai `checks`.
  3. `tests/certificates.test.ts`: menguji generator & normalizer Crockford Base32 (`MSB-R1-XXXX-XXXX`, anti-karakter ambigu `I/L/O/U`), syarat klaim `33/33` + `8/8`, idempotensi klaim, sifat *immutable* `recipientName`, serta `GET /api/certificates/verify/:code` (`Cache-Control: public, max-age=86400`, `404` kode palsu, dan invalidasi cache + penghapusan D1 saat `DELETE /api/me`).
  4. `tests/api-routes-007.test.ts`: uji end-to-end seluruh endpoint `/api/me/exams/*`, `/api/me/certificates/claim`, `/api/certificates/verify/:code`, dan integrasi `GET /api/me/export` + `DELETE /api/me` terhadap D1 test harness.
- **Cek Standar:** `npm run lint` (termasuk `tsconfig.functions.json`), `npm run build`, dan `npm test`, diikuti uji preview lokal `npx wrangler pages dev dist --d1=DB --persist` bersama skrip seed privat `.private/exams/*.json`.
