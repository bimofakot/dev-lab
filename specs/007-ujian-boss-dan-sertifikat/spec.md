---
description: "Spesifikasi fitur 007: Ujian Bab (Boss) Server-Side, Jeda Anti-Reload di D1, dan Sertifikat Publik (/verify/:certificateCode)"
---

# Feature Specification: Ujian Bab (Boss) Server-Side & Sertifikat Publik

**Feature Branch**: `main` (fitur `007-ujian-boss-dan-sertifikat`)  
**Created**: 2026-12-11  
**Status**: Draft — siap ditinjau sebelum eksekusi (melanjutkan **Rilis 2** setelah Fitur `006` tuntas)  
**Input**: Keputusan produk Massbim Dev Lab (`.specify/memory/constitution.md` v1.1.0, `catatan/serah-terima.md`, `catatan/PRD_v2.md`), arsitektur backend `006` (`functions/api/[[route]].ts` + Hono + D1 + Drizzle + Better Auth), serta standar industri & keamanan (PortSwigger/TryHackMe practical boss grading, Cloudflare Cache API `caches.default`, Crockford Base32 high-entropy IDs, dan UU No. 27 Tahun 2022 / UU PDP).

---

## Dasar Penetapan Keputusan dari Standar Internet & Industri

Berdasarkan riset kode nyata (`src/engine/virtualRouter.ts`, `src/engine/grader.ts`, `specs/006-fondasi-backend-akun-dan-sync/`) dan referensi standar terbuka:

1. **Ujian Praktik Server-Side Tanpa Membocorkan Soal ke Repo Publik (`constitution.md` Prinsip II):**
   - Repo `bimofakot/dev-lab` bersifat publik, sedangkan `constitution.md` menetapkan: *"Ujian bab (boss) berupa praktik. Sertifikat hanya diterbitkan dari ujian yang dinilai server. Soal ujian dan boss TIDAK BOLEH ada di repo publik."*
   - Oleh karena itu, repo hanya memuat **skema tabel D1 (`chapter_exam_specs`)**, **mesin penilai murni di server (`server/examEngine.ts`)** yang memakai kembali tipe `LabRequest` / `VirtualState` / `MissionCheck` dari `src/engine/virtualRouter.ts` & `src/engine/grader.ts`, serta **fixture soal sintetis** khusus uji unit di `tests/fixtures/`. Paket soal & kunci boss produksi disuntikkan langsung oleh pemilik ke D1 lewat skrip/CLI privat di luar Git (folder `.private/` yang masuk `.gitignore`).
   - Saat siswa membuka ujian, server **hanya** mengirim ringkasan publik soal (*scenario*, *learningObjectives*, *initialRequest*, daftar label `checks` tanpa `key`/`shortcuts`/`all` detail kunci). Seluruh langkah *request* dievaluasi di server terhadap `VirtualState` per-sesi ujian yang disimpan di D1, sehingga kunci & evaluasi tidak pernah terkirim ke browser.
2. **Jeda Ujian Persisten di D1, Anti-Reload & Reset `00.00` Waktu Setempat (`serah-terima.md`):**
   - Setiap bab (`1..8`) memiliki kuota **3 kesempatan submit** per putaran. Bila 3 kesempatan gagal, ujian masuk jeda bertahap (**30 menit** pada putaran gagal ke-1, naik **+30 menit** setiap putaran gagal berikutnya hingga batas atas **2 jam / 120 menit**).
   - Karena status sesi ujian (`attemptsUsed`, `roundFailures`, `cooldownUntil`, `localDateKey`, `trailJson`) disimpan di tabel D1 `chapter_exam_sessions`, menyegarkan halaman (*reload*) atau berpindah perangkat **tidak pernah mereset sisa kesempatan**.
   - Pergantian hari `00.00` waktu setempat pengguna mereset hitungan putaran/kesempatan harian; server memvalidasi zona waktu IANA / *date key* dengan batas kewajaran selisih UTC agar tidak dapat dimanipulasi dengan memajukan jam peramban terus-menerus.
3. **Kode Sertifikat Crockford Base32, Snapshot Nama *Immutable* & Cloudflare Cache API (`caches.default`):**
   - Kode verifikasi publik `/verify/:certificateCode` memakai format **`MSB-R1-XXXX-XXXX`** berbasis **Crockford Base32** (menghilangkan karakter ambigu `I`, `L`, `O`, `U`, acak 40-bit dari `crypto.getRandomValues`) agar tahan tebak (*anti-enumeration*) sekaligus ramah dibaca/diketik ulang.
   - Endpoint `GET /api/certificates/verify/:code` memanfaatkan **Cloudflare Cache API (`caches.default`)** dengan `Cache-Control: public, max-age=86400` (tanpa header `Set-Cookie`) agar verifikasi publik cepat tanpa menghabiskan kuota baca D1, dan di-invalidasi via `cache.delete()` apabila sertifikat dicabut atau akun dihapus lewat `DELETE /api/me` (UU PDP).
   - **Share Card `1200×630`** di-render di peramban via **HTML5 Canvas 2D API** dan **PDF** dicetak lewat **`@media print`** CSS bawaan sehingga tetap **0 dependensi baru** dan aman dari batas CPU `10 ms` Cloudflare Workers Free Tier.

---

## Cakupan dan Pemisahan Rilis 2

- **Masuk di Fitur `007` (Rilis 2 — Bagian 2):**
  - Skema D1 ujian bab & sertifikat (`chapter_exam_specs`, `chapter_exam_sessions`, `chapter_exam_passes`, `certificates`).
  - Mesin eksekusi & penilaian ujian praktik server-side (`server/examEngine.ts`) + skrip seed privat dari file lokal non-Git.
  - Endpoint `/api/me/exams/*` (status 8 ujian, mulai/lanjutkan sesi, kirim step ke VirtualRouter server, submit ujian dengan jeda anti-reload, klaim sertifikat) dan endpoint publik `GET /api/certificates/verify/:code` ber-cache.
  - Halaman `/track/rest-api/exam/:chapterNumber` (mode ujian praktik tanpa petunjuk/tanpa *Isi Contoh* + indikator jeda), panel **Ujian Boss & Klaim Sertifikat** di `/track/rest-api`, halaman `/certificates/:certificateCode` (pratinjau, cetak `@media print`, unduh PNG Share Card `1200×630`), dan halaman verifikasi publik `/verify/:certificateCode`.
- **Tetap di Fitur `008` (di luar `007`):** *Spaced Repetition* ("Asah Ingatan 3 Menit") dan profil publik `/u/:username`.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Ujian Bab (Boss) Praktik Server-Side Tanpa Petunjuk & Boleh Dilewati (Priority: P1)

Sebagai pelajar Kodepolis yang sudah masuk akun, saya ingin menantang ujian praktik (boss) di akhir tiap bab (`1..8`) langsung di *workbench* nyata tanpa petunjuk maupun *Isi Contoh*, sambil tetap bebas melompat atau belajar bab lain jika saya memilih melewatinya sementara.

**Why this priority**: Menjamin standar penilaian jujur `constitution.md` Prinsip II (ujian praktik dinilai server, soal privat tidak di repo publik) sekaligus menjaga alur belajar fleksibel tanpa memblokir bab.

**Independent Test**: Dapat diuji otomatis lewat integrasi Hono `server/examEngine.ts` + fixture uji privat di `tests/fixtures/` (memastikan `GET /api/me/exams/:chapter` tidak pernah mengembalikan kunci/hint, eksekusi step mengubah `VirtualState` sesi di server, dan submit hanya lulus bila seluruh `checks` terpenuhi).

**Acceptance Scenarios**:
1. **Given** pengguna belum mengerjakan ujian Bab 1, **When** membuka `/track/rest-api`, **Then** seluruh Bab 1–8 tetap dapat diakses bebas (ujian boleh dilewati untuk lanjut belajar), sementara kartu boss menampilkan status **Belum Ditantang** / **Tersedia** dan tombol **Tantang Boss**.
2. **Given** pengguna masuk ke `/track/rest-api/exam/3` (sudah login), **When** halaman memuat spesifikasi ujian dari `GET /api/me/exams/3`, **Then** server mengirim skenario dan daftar syarat lulus secara aman tanpa kunci jawaban, tanpa *3-Level Hints*, dan tanpa tombol *Isi Contoh*.
3. **Given** pengguna mengirim rangkaian request melalui *workbench* ujian (`POST /api/me/exams/3/step`) lalu menekan **Serahkan Jawaban Boss** (`POST /api/me/exams/3/submit`), **When** seluruh kriteria praktik terpenuhi di server, **Then** server mencatat kelulusan di `chapter_exam_passes`, memperbarui pangkat Track 1 secara monotonik (`trackRanks`), dan menampilkan pesan kemenangan Kodepolis.

---

### User Story 2 — Kuota 3 Kesempatan, Jeda Bertahap Persisten di D1 & Anti-Reload (Priority: P1)

Sebagai pengelola integritas lab, saya ingin setiap ujian bab membatasi 3 kali submit gagal sebelum masuk jeda bertahap (`30` menit, naik `+30` menit tiap putaran gagal hingga maks `2` jam, reset `00.00` waktu setempat), dan status ini tetap utuh meski pelajar me-reload browser atau berganti tab/perangkat.

**Why this priority**: Mencegah *brute-force* jawaban ujian dan menegakkan aturan jeda ujian resmi di `catatan/serah-terima.md`.

**Independent Test**: Dapat diuji penuh lewat tes unit `computeNextAttemptState` (simulasi 3 kali gagal → jeda `30m`, putaran 2 → `60m`, putaran 3 → `90m`, putaran 4+ → cap `120m`, reset tanggal lokal `00.00`, serta penolakan step/submit saat status masih *cooldown* dengan HTTP `429` + `Retry-After`).

**Acceptance Scenarios**:
1. **Given** pelajar gagal mengirim submit ke-3 pada putaran ke-1 di Bab 4, **When** server memproses `POST /api/me/exams/4/submit`, **Then** server menyimpan `cooldownUntil = now + 30 menit` dan `roundFailures = 1` di D1 serta mengembalikan sisa waktu tunggu yang jelas dalam bahasa Indonesia.
2. **Given** ujian sedang dalam masa jeda dan pelajar menekan *Refresh* (`F5`) atau membuka di browser lain dengan akun sama, **When** `GET /api/me/exams/4` dipanggil, **Then** server tetap mengembalikan sisa waktu jeda dari D1 dan menolak permintaan submit (`429 Too Many Requests` + `Retry-After`) sampai jeda berakhir.
3. **Given** pelajar mengalami gagal putaran ke-2, ke-3, dan ke-4 pada hari yang sama, **When** jeda dihitung server, **Then** durasi berturut-turut adalah `60`, `90`, dan mentok di `120` menit (`2` jam).
4. **Given** tanggal kalender lokal pelajar berganti ke hari berikutnya (`00.00` waktu setempat), **When** pelajar membuka kembali ujian bab terkait, **Then** kuota `3` kesempatan dan hitungan putaran gagal direset bersih untuk hari baru.

---

### User Story 3 — Klaim Sertifikat Resmi, Snapshot Nama *Immutable* & Versi Kurikulum (Priority: P1)

Sebagai pelajar yang sudah menyelesaikan seluruh **33 langkah** Track 1 dan lulus seluruh **8 ujian bab**, saya ingin mengklaim sertifikat resmi dengan mengonfirmasi nama cetak saya satu kali, mengunduh PDF (`@media print`) dan kartu bagikan `1200×630` PNG tanpa watermark palsu.

**Why this priority**: Menjadi puncak nilai Rilis 2 bagi pelajar sekaligus mematuhi syarat klaim sertifikat di `constitution.md` dan `catatan/serah-terima.md`.

**Independent Test**: Dapat diuji lewat tes integrasi `POST /api/me/certificates/claim` (menolak dengan `403`/`422` jika langkah `< 33` atau ujian lulus `< 8`, sukses menerbitkan kode unik `MSB-R1-...` saat lengkap, idempoten saat diklaim ulang untuk versi yang sama, dan nama sertifikat tetap tidak berubah meski `users.name` diubah).

**Acceptance Scenarios**:
1. **Given** pengguna baru menyelesaikan `30/33` langkah atau baru lulus `7/8` ujian bab, **When** mencoba `POST /api/me/certificates/claim`, **Then** server menolak dengan rincian item/ujian yang masih kurang dalam bahasa Indonesia tanpa menerbitkan sertifikat.
2. **Given** pengguna telah menuntaskan `33/33` langkah di D1 dan lulus `8/8` ujian bab, **When** mengonfirmasi nama penerima (mis. `"Bimo Praharbiyanto"`) dan menekan **Terbitkan Sertifikat Track 1**, **Then** server menyimpan snapshot `recipientName` *immutable*, `curriculumVersion: 'v1'`, `rankTitle: 'Arsitek'`, `certificateCode` unik `MSB-R1-XXXX-XXXX`, serta mengarahkan ke `/certificates/:certificateCode`.
3. **Given** pengguna nanti mengganti nama akun di `/settings`, **When** membuka sertifikat yang sudah terbit atau URL verifikasinya, **Then** nama pada sertifikat tetap mengikuti snapshot awal saat terbit.
4. **Given** pengguna berada di `/certificates/:certificateCode`, **When** menekan **Cetak / Simpan PDF** atau **Unduh Kartu Bagikan (1200×630)**, **Then** tampilan cetak `@media print` menghasilkan layout sertifikat bersih A4/landscape dan tombol gambar menghasilkan file PNG `1200×630` langsung dari Canvas browser.

---

### User Story 4 — Halaman Verifikasi Publik `/verify/:certificateCode` Ber-Cache Edge & Selaras UU PDP (Priority: P2)

Sebagai perekrut atau rekan yang menerima tautan verifikasi sertifikat, saya ingin memindai QR / membuka `/verify/:certificateCode` untuk memastikan keaslian sertifikat beserta versi kurikulumnya secara cepat tanpa perlu login, dan sebagai pemilik akun yang menghapus akunnya di `/settings`, saya ingin data sertifikat ikut terhapus & cache publiknya dibersihkan sesuai UU PDP.

**Why this priority**: Memberikan kredibilitas publik bagi lulusan sekaligus menjaga kuota baca D1 dan kepatuhan regulasi UU PDP.

**Independent Test**: Dapat diuji lewat tes endpoint `GET /api/certificates/verify/:code` (`200` untuk kode sah dengan header `Cache-Control: public, max-age=86400`, `404` untuk kode palsu, serta terhapus dan cache dibersihkan saat `DELETE /api/me` dijalankan).

**Acceptance Scenarios**:
1. **Given** pengunjung anonim (tanpa login) membuka `/verify/MSB-R1-ABCD-2345`, **When** kode valid di D1/Cache API, **Then** tampil kartu verifikasi resmi berisi status **Terverifikasi Sah**, nama penerima, track (`REST API & HTTP Engineering`), pangkat (`Arsitek`), tanggal terbit, dan label versi (`Kurikulum v1`).
2. **Given** pengunjung membuka `/verify/MSB-R1-TIDAK-ADA`, **When** server memeriksa D1, **Then** tampil status `404` yang rapi dan sopan bahwa kode sertifikat tidak ditemukan atau sudah dicabut.
3. **Given** pemilik akun menghapus akunnya di `/settings` (`DELETE /api/me`), **When** penghapusan `ON DELETE CASCADE` selesai, **Then** seluruh baris `chapter_exam_*` dan `certificates` milik user terhapus dan entry `caches.default` untuk `/api/certificates/verify/:code` ikut dihapus.

---

### Edge Cases

- Pengguna mengunjungi `/track/rest-api/exam/:chapterNumber` saat belum login atau saat `/api/*` belum aktif (mode statis AI Studio): tampilkan penjelasan sopan berbahasa Indonesia *"kamu"* bahwa ujian bab & sertifikat membutuhkan akun aktif yang tersimpan di server, lengkap dengan tautan ke `/login` dan tombol kembali ke `/track/rest-api` (tanpa error konsol atau modal pemblokir paksa).
- Pengguna mencoba menyuntikkan `__proto__`, `constructor`, atau payload besar (> 64 KB) ke `/api/me/exams/:chapter/step`: server menolaknya dengan sanitasi `stripDangerousKeys` dan batas ukuran body seperti pada sandbox/sync.
- Seorang pengguna mengklaim sertifikat dua kali pada `curriculumVersion = 'v1'`: endpoint bersifat idempoten dan mengembalikan sertifikat `v1` yang sudah ada (bukan menerbitkan kode ganda).
- Di masa depan bila kurikulum merilis `v2` (syarat sertifikat baru per `serah-terima.md`), sertifikat `v1` lama tetap sah dengan label `v1` tanpa otomatis terhapus atau berubah versi.
- Zona waktu lokal pengguna dikirim sebagai header/field IANA (mis. `Asia/Jakarta`, `Asia/Makassar`, `Asia/Jayapura`) dan divalidasi dengan `Intl.DateTimeFormat`; jika tidak valid, server memakai fallback `Asia/Jakarta` (`UTC+7`).

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001 (Skema D1 Ujian & Sertifikat):** `server/db/schema.ts` + migrasi SQL `drizzle/` MUST menambahkan tabel:
  1. `chapter_exam_specs`: `chapterNumber` (PK `1..8`), `trackSlug`, `title`, `guardianName`, `curriculumVersion`, `specJson` (skenario + `initialRequest` + `checks` privat + `gradingConfig`), `updatedAt`.
  2. `chapter_exam_sessions`: `id`, `userId` (FK `users.id` `ON DELETE CASCADE`), `chapterNumber`, `localDateKey`, `attemptsUsed` (`0..3`), `roundFailures`, `cooldownUntil`, `trailJson` (riwayat request + `VirtualState` ujian aktif), `updatedAt` — indeks unik `(userId, chapterNumber)`.
  3. `chapter_exam_passes`: `id`, `userId` (FK `users.id` `ON DELETE CASCADE`), `chapterNumber`, `trackSlug`, `curriculumVersion`, `passedAt`, `bestAttemptsUsed` — indeks unik `(userId, trackSlug, chapterNumber, curriculumVersion)`.
  4. `certificates`: `id`, `certificateCode` (unik), `userId` (FK `users.id` `ON DELETE CASCADE`), `trackSlug`, `curriculumVersion`, `recipientName` (*immutable snapshot*), `rankTitle`, `totalXpSnapshot`, `issuedAt`, `revokedAt`.
- **FR-002 (Privasi Soal Ujian di Repo Publik):** Soal ujian produksi (`chapter_exam_specs.specJson`) MUST NOT disimpan di repo publik (`src/`, `content/`, `specs/`, atau git history). Repo hanya menyimpan skema, mesin evaluasi (`server/examEngine.ts`), skrip seed CLI (`scripts/seed-exams.ts`) yang membaca berkas lokal ter-ignore (`.private/exams/*.json`), serta fixture uji sintetis di `tests/fixtures/exam-specs.synthetic.json`.
- **FR-003 (Mesin Penilai Ujian Server-Side & Jeda Anti-Reload):** `server/examEngine.ts` MUST mengeksekusi langkah ujian via `executeVirtualRequest` (`src/engine/virtualRouter.ts`) pada `VirtualState` terisolasi milik sesi di D1, menilai seluruh `checks` memakai `gradeMission` (`src/engine/grader.ts`), dan menerapkan aturan jeda `calculateExamCooldownMs` (`30m`, `60m`, `90m`, batas `120m`, reset pergantian `00.00` waktu lokal IANA tervalidasi).
- **FR-004 (API Ujian & Sertifikat di Hono):** `server/apiApp.ts` MUST menyediakan:
  - `GET /api/me/exams` (ringkasan status 8 ujian bab + kelayakan klaim sertifikat).
  - `GET /api/me/exams/:chapter` (detail publik soal tanpa kunci/hint + status jeda + jejak sesi aktif).
  - `POST /api/me/exams/:chapter/step` (eksekusi 1 request pada sesi ujian aktif di D1; menolak saat *cooldown* dengan `429` + `Retry-After`).
  - `POST /api/me/exams/:chapter/reset` (membersihkan *trail* sesi aktif tanpa mereset `attemptsUsed`, `roundFailures`, atau `cooldownUntil`).
  - `POST /api/me/exams/:chapter/submit` (evaluasi akhir; lulus → simpan `chapter_exam_passes` & naikkan `trackRanks` di `user_sync_metadata`; gagal → tambah `attemptsUsed` atau aktifkan jeda `30..120` menit).
  - `POST /api/me/certificates/claim` (syarat: `33/33` langkah selesai di `user_progress` & `8/8` bab lulus di `chapter_exam_passes`, menerima `recipientName` tervalidasi, menghasilkan kode `MSB-R1-XXXX-XXXX` via `crypto.getRandomValues` Crockford Base32).
  - `GET /api/certificates/verify/:code` (rute publik tanpa auth, `Cache-Control: public, max-age=86400`, terintegrasi `caches.default` bila tersedia).
- **FR-005 (Integrasi UU PDP dengan `006`):** `GET /api/me/export` MUST ikut menyertakan ringkasan `examPasses` dan `certificates` milik pengguna; `DELETE /api/me` MUST menghapus tabel ujian & sertifikat via `ON DELETE CASCADE` serta memanggil `caches.default.delete` untuk setiap URL verifikasi sertifikat milik pengguna yang dihapus.
- **FR-006 (Antarmuka Ujian Boss Tanpa Petunjuk & Klaim Sertifikat):**
  - `src/pages/ExamPage.tsx` (`/track/rest-api/exam/:chapterNumber`): memakai `RequestWorkbench` dalam mode ujian (tanpa petunjuk Socratic, tanpa *Isi Contoh*, tanpa bocoran kunci), menampilkan panel syarat lulus, status sisa kesempatan (`x/3`), hitung mundur jeda bila terkunci, serta fallback ramah bila belum login / mode statis.
  - `src/pages/TrackPage.tsx`: setiap kartu bab menampilkan status ujian boss dan tombol **Tantang Boss** (tidak memblokir bab berikutnya), serta panel **Klaim Sertifikat Track 1** saat progres & kelulusan memenuhi syarat atau tautan ke sertifikat yang sudah terbit.
- **FR-007 (Halaman Sertifikat, Cetak PDF, Share Card & Verifikasi Publik):**
  - `src/pages/CertificatePage.tsx` (`/certificates/:certificateCode`): menampilkan sertifikat resmi Kodepolis, tombol **Cetak / Simpan PDF** (`@media print` bersih menyembunyikan navigasi), tombol **Unduh Share Card PNG (1200×630)** via Canvas 2D browser, dan tombol salin tautan `/verify/:certificateCode`.
  - `src/pages/VerifyCertificatePage.tsx` (`/verify/:certificateCode`): halaman verifikasi publik yang dapat diakses tanpa login, menampilkan status sah/tidak ditemukan beserta badge versi kurikulum dan metadata penerima.
- **FR-008 (Keamanan, Aksesibilitas & Zero New Dependencies):** Seluruh halaman baru memakai sapaan `"kamu"`, patuh kontras `>= 4,5:1`, ramah keyboard, menghormati `prefers-reduced-motion`, tanpa `window.alert`/`window.confirm`, tanpa inline `<script>`, dan tanpa menambah paket npm baru.

### Key Entities

- **ChapterExamPublicView**: Representasi soal ujian aman untuk klien (metadata bab, nama boss Kodepolis, `scenario`, `initialRequest`, label target `checks` tanpa kondisi/kunci, serta status `attemptsUsed`, `roundFailures`, `cooldownUntil`, `passed`).
- **ExamCooldownState**: Status kuota 3 kesempatan, putaran gagal harian, dan `cooldownUntil` yang persisten di D1 lintas refresh/perangkat.
- **IssuedCertificate**: Rekaman sertifikat *immutable* dengan kode Crockford Base32 `MSB-R1-XXXX-XXXX`, `recipientName`, `curriculumVersion`, `rankTitle`, dan tanggal terbit.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Tidak ada soal atau kunci jawaban boss produksi yang tersimpan di repo publik; respons `GET /api/me/exams/:chapter` terbukti tidak memuat `key`, `shortcuts`, ataupun `hints`.
- **SC-002**: Kuota 3 kesempatan dan eskalasi jeda `30 → 60 → 90 → 120` menit serta reset `00.00` waktu lokal lulus 100% uji otomatis, dan uji *reset/reload* membuktikan sisa kesempatan tidak berubah.
- **SC-003**: Klaim sertifikat hanya berhasil jika seluruh `33/33` langkah Track 1 selesai dan `8/8` ujian bab lulus di server; kode sertifikat berformat `MSB-R1-XXXX-XXXX` Crockford Base32 dan `recipientName` terbukti *immutable* meski nama akun diubah.
- **SC-004**: `/verify/:certificateCode` berjalan publik tanpa login, memanfaatkan `Cache-Control: public, max-age=86400` + `caches.default`, dan dibersihkan saat `DELETE /api/me` dieksekusi.
- **SC-005**: `npm run lint` (termasuk `tsconfig.functions.json`), `npm run build`, dan seluruh `npm test` lulus penuh dengan `0` dependensi baru serta `vite.config.ts`, `metadata.json`, dan skrip `dev` di `package.json` tetap utuh.
