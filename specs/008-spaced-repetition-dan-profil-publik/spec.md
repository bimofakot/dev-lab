---
description: "Spesifikasi fitur 008: Asah Ingatan 3 Menit (Spaced Repetition Praktik) dan Profil Publik Opt-In (/u/:username) Patuh UU PDP"
---

# Feature Specification: Asah Ingatan 3 Menit (Spaced Repetition) & Profil Publik `/u/:username`

**Feature Branch**: `main` (fitur `008-spaced-repetition-dan-profil-publik`)  
**Created**: 2026-12-11  
**Status**: Draft — siap ditinjau sebelum eksekusi (menutup **Rilis 2** setelah Fitur `004`–`007` tuntas)  
**Input**: Keputusan produk Massbim Dev Lab (`.specify/memory/constitution.md` v1.1.0, `catatan/serah-terima.md`, `catatan/PRD_v2.md`), arsitektur `004`–`007` (`ProgressStoreV3`, 10 lencana Kodepolis, Hono + D1 + Drizzle + Better Auth, dan sertifikat `/verify/:certificateCode`), serta standar industri & regulasi (Leitner/FSRS interval adaptif tanpa *ease hell*, UU No. 27 Tahun 2022 / UU PDP *Privacy by Default*, slug validation & Cloudflare Cache API `caches.default`).

---

## Dasar Penetapan Keputusan dari Standar Internet & Industri

Berdasarkan riset kode nyata (`src/engine/virtualRouter.ts`, `src/engine/grader.ts`, `src/utils/storage.ts`, `specs/006-*`, `specs/007-*`) dan referensi standar terbuka:

1. **Spaced Repetition Praktik (*Asah Ingatan 3 Menit*) Tanpa *Ease Hell* & Hemat Kuota D1:**
   - Dalam praktik rekayasa API & debugging, algoritma klasik SM-2 rentan mengalami *"ease hell"* (item sulit terjebak di interval pendek selamanya), sedangkan sistem **interval bertahap terbatasi (*bounded adaptive ladder*)** berbasis konsep retensi **Leitner / FSRS-inspired** (`1 → 3 → 7 → 14 → 30` hari per `reviewStage` `0..4`) memberi jadwal ulang yang mudah diprediksi, tidak menghukum berlebihan, dan tetap mendorong daya ingat jangka panjang.
   - Bila pelajar menjawab benar secara mandiri pada tantangan ulangan, `reviewStage` naik satu tingkat (maks `4`, `intervalDays = 30`); bila belum tepat atau memilih **Perlu Diulang**, item kembali ke `reviewStage = 0` (`intervalDays = 1` hari berikutnya) agar segera diasah ulang keesokan harinya tanpa menurunkan XP, pangkat, atau status selesai item tersebut (`constitution.md` Prinsip II).
   - **Praktik dulu, paham kemudian:** sesi *Asah Ingatan 3 Menit* memilih hingga `3` item yang sudah jatuh tempo (`nextReviewAt <= todayKey`) dan mengujinya lewat tantangan praktik singkat (uji request langsung via `VirtualRouter` + `gradeMission` untuk misi Bab 2–8 tanpa *Quick-Fill*/*Hints*, atau soal mikro konseptual untuk Fondasi Bab 1), bukan sekadar kartu hafalan pasif.
   - **Berjalan 100% di Browser & Sinkron ke D1:** status jadwal tersimpan di `massbim_lab_v3` (`reviewStates`) bagi pelajar anonim (`constitution.md` Prinsip I), lalu ikut tersinkron melalui *Union-Merge* (`006`) ke kolom `reviewStage`, `intervalDays`, `nextReviewAt`, dan `lastReviewedAt` di tabel `user_progress` lewat satu `db.batch()` saat sesi selesai.
2. **Profil Publik `/u/:username` Berbasis *Privacy by Default* & Opt-In Eksplisit (UU PDP Pasal 5–21 / GDPR Art. 25):**
   - Sesuai prinsip *Privacy by Default*, akun baru **tidak pernah** langsung memiliki profil publik (`isPublicProfile: false`). Pelajar harus mengatur `username` dan menyalakan sakelar **Tampilkan Profil Publik** secara sadar di `/settings`.
   - **Validasi Username & Anti-Hijacking:** slug `username` dibatasi pada huruf kecil `[a-z0-9]`, tanda hubung `-`, dan garis bawah `_` (`3..24` karakter, pola `^[a-z0-9](?:[a-z0-9_-]{1,22}[a-z0-9])?$`), menolak daftar *reserved slugs* (`admin`, `api`, `auth`, `login`, `settings`, `track`, `sandbox`, `blog`, `verify`, `certificates`, `u`, `privacy`, `terms`, `changelog`, `massbim`, `kodepolis`, `ping`, dll.). Bila pengguna mengganti username, username lama masuk masa jeda (*slug cooldown* `30` hari) agar tidak langsung diambil orang lain dan menyalahgunakan tautan lama.
   - **Minimisasi Data PII & Edge Cache:** endpoint publik `GET /api/profiles/:username` hanya mengekspos data belajar yang disetujui (*username*, *displayName*, *bio* singkat opsional, pangkat per track, total XP, *longestStreak*, lencana `005` yang terbuka, dan daftar sertifikat resmi terverifikasi `007`) — **dilarang keras** mengekspos email, penyedia OAuth, riwayat request, atau item yang belum selesai. Respons memakai `Cache-Control: public, max-age=300` + `caches.default` dan otomatis di-invalidasi saat pengguna mengubah profil, mematikan visibilitas, mengklaim sertifikat, menyinkronkan progres, atau menghapus akun (`DELETE /api/me`).

---

## Cakupan Fitur 008 (Penutup Rilis 2)

- **Masuk di Fitur `008`:**
  - Mesin penjadwal *Spaced Repetition* murni (`src/utils/spacedRepetition.ts`), halaman `/review` (**Asah Ingatan 3 Menit**), kartu pengingat jatuh tempo non-blokir di `/track/rest-api` dan `/`, serta sinkronisasi kolom `reviewStage`, `intervalDays`, `nextReviewAt`, `lastReviewedAt` antara `massbim_lab_v3` dan `user_progress` di D1 (`006`).
  - Skema & API profil publik opt-in (`user_public_profiles` + `reserved_username_cooldowns`), tab/bagian pengaturan **Profil Publik** di `/settings`, endpoint publik `GET /api/profiles/:username` (ber-cache `caches.default`), dan halaman `/u/:username` (lencana, pangkat, sertifikat terverifikasi `/verify/:code`, serta `<meta name="robots" content="noindex, nofollow">` saat profil non-aktif/tidak ditemukan).
  - Integrasi penuh UU PDP (`GET /api/me/export` menyertakan profil publik & jadwal review; `DELETE /api/me` menghapus tabel anak dan memanggil `caches.default.delete` untuk `/api/profiles/:username`).
- **Tetap di Rilis 3 (di luar `008`):** Track **SQL** (WASM *Web Worker*), Track **Git**, `/studio` kontributor, `/cohort/:code`, `/admin`, `/roadmap`, dan `/status`.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Penjadwalan *Spaced Repetition* & Sesi "Asah Ingatan 3 Menit" Lokal (Priority: P1)

Sebagai pelajar yang sudah menuntaskan beberapa fondasi atau misi Track 1, saya ingin memiliki sesi latihan kilat **"Asah Ingatan 3 Menit"** di `/review` yang memilihkan maksimal 3 item paling mendesak berdasarkan jadwal ulang, sehingga ingatan teknis saya tetap tajam tanpa harus mengulang seluruh bab dari nol.

**Why this priority**: Memberikan nilai retensi jangka panjang untuk materi yang sudah dipelajari dan menjadi pendorong kebiasaan harian bahkan setelah 33 langkah selesai.

**Independent Test**: Dapat diuji penuh lewat tes unit `spacedRepetition.ts` (inisialisasi jadwal saat item selesai, seleksi item jatuh tempo dengan urutan paling lama tertunda, transisi stage `0 → 1 → 2 → 3 → 4` dengan interval `1 → 3 → 7 → 14 → 30` hari, reset stage ke `0` saat gagal/lupa, serta kompatibilitas mundur cadangan `massbim_lab_v3`).

**Acceptance Scenarios**:
1. **Given** pengguna menyelesaikan suatu langkah Track 1 (`bab1-01` atau `misi-2.1`) untuk pertama kali pada `2026-12-11`, **When** penyelesaian dicatat, **Then** sistem menginisialisasi jadwal review untuk item tersebut dengan `reviewStage = 0`, `intervalDays = 1`, dan `nextReviewAt = '2026-12-12'` (besok waktu setempat) tanpa mengubah XP/pangkat.
2. **Given** pada tanggal `2026-12-14` pengguna memiliki 5 item dengan `nextReviewAt <= '2026-12-14'`, **When** pengguna membuka `/track/rest-api` atau `/`, **Then** muncul kartu non-blokir **Asah Ingatan 3 Menit (`5` siap diulas)** beserta tombol menuju `/review`.
3. **Given** pengguna berada di `/review` mengerjakan 3 item jatuh tempo (`1` fondasi Bab 1 + `2` misi praktik via `VirtualRouter` & `gradeMission` tanpa *Quick-Fill*/*Hints*), **When** pengguna lulus item ke-1 (`stage 1 → 2`, interval `7` hari) dan gagal/menekan **Perlu Diulang** pada item ke-2 (`stage 2 → 0`, interval `1` hari), **Then** `nextReviewAt` diperbarui sesuai tanggal lokal, progres misi asli (`xp`, `completedAt`, `trackRanks`) tidak turun, dan menyelesaikan minimal 1 sesi review hari ini ikut menjaga *streak* serta *daily goal* harian.

---

### User Story 2 — Sinkronisasi Jadwal *Spaced Repetition* ke D1 (Priority: P2)

Sebagai pelajar yang masuk dengan akun (`006`), saya ingin jadwal *Spaced Repetition* saya ikut tersinkron secara aman antara browser dan Cloudflare D1 tanpa menggandakan penulisan baris database atau menurunkan capaian progres yang sudah ada.

**Why this priority**: Menjaga konsistensi jadwal latihan lintas perangkat di Rilis 2 sambil tetap hemat kuota penulisan D1.

**Independent Test**: Dapat diuji lewat tes unit `mergeProgressSnapshots` (aturan merge `reviewStates`: mengambil state dengan `lastReviewedAt` terbaru yang sah, atau `reviewStage` tertinggi bila tanggal identik) dan tes endpoint `POST /api/me/review/complete` / `POST /api/me/progress/sync`.

**Acceptance Scenarios**:
1. **Given** pengguna login dan menyelesaikan sesi *Asah Ingatan 3 Menit* berisi 3 kartu di `/review`, **When** sesi diselesaikan, **Then** klien mengirim hasil review terstruktur (`POST /api/me/review/complete` atau `POST /api/me/progress/sync`) dan server menulis hanya baris item yang diulas lewat `db.batch()` (maks 3 baris `user_progress` + metadata streak/dailyGoal bila berubah).
2. **Given** pengguna membuka `/review` di perangkat baru setelah login, **When** sinkronisasi `GET /api/me/progress` berjalan, **Then** seluruh `reviewStage`, `intervalDays`, dan `nextReviewAt` dari D1 langsung tersedia secara identik.
3. **Given** backend `/api/*` belum aktif (mode statis preview atau offline), **When** pengguna menjalankan `/review`, **Then** seluruh latihan dan pembaruan jadwal tetap berjalan 100% di `localStorage` (`massbim_lab_v3`) tanpa error konsol.

---

### User Story 3 — Pengaturan Profil Publik Opt-In (`/settings`) & Validasi Username (Priority: P1)

Sebagai pelajar yang sudah memiliki akun (`006`), saya ingin memilih sendiri `username` unik, biodata singkat opsional, serta kontrol mana yang boleh tampil di profil publik saya lewat `/settings` dengan keadaan bawaan **tertutup (privat)** sesuai UU PDP.

**Why this priority**: Menegakkan *Privacy by Default* (UU No. 27/2022) dan mencegah konflik route maupun pembajakan slug username.

**Independent Test**: Dapat diuji lewat tes unit `validatePublicUsername` (panjang `3..24`, regex karakter aman, normalisasi lowercase, penolakan *reserved slugs* seperti `admin`/`api`/`settings`/`verify`) dan tes integrasi `PUT /api/me/public-profile`.

**Acceptance Scenarios**:
1. **Given** akun pengguna baru saja dibuat lewat OAuth (`006`), **When** pengguna belum pernah mengaktifkan profil publik, **Then** `isPublicProfile` bernilai `false` dan halaman `/u/...` tidak dapat diakses publik.
2. **Given** pengguna membuka bagian **Profil Publik** di `/settings` dan memasukkan `username` terlarang seperti `admin`, `api`, `verify`, atau `Bimo!@#`, **When** pengguna mencoba menyimpan, **Then** server dan formulir menolak dengan pesan ramah bahasa Indonesia beserta saran format yang sah.
3. **Given** pengguna menyimpan `username: "bimo-dev"`, `isPublicProfile: true`, `showXpAndStreak: true`, dan `bio: "Belajar REST API di Kodepolis"`, **When** nanti pengguna mengganti `username` menjadi `"bimo-api"`, **Then** slug lama `"bimo-dev"` masuk masa jeda (*cooldown* `30` hari) di `reserved_username_cooldowns` agar tidak langsung diklaim pihak lain, dan cache untuk `/api/profiles/bimo-dev` langsung dihapus.

---

### User Story 4 — Halaman Portofolio Publik `/u/:username`, Edge Cache & Kepatuhan UU PDP (Priority: P1)

Sebagai perekrut atau rekan yang mengunjungi tautan `https://lab.massbim.my.id/u/bimo-dev`, saya ingin melihat ringkasan pangkat, 10 lencana Kodepolis yang diraih, dan daftar sertifikat terverifikasi milik pelajar tersebut secara cepat tanpa perlu login; dan sebagai pemilik akun, saya ingin profil publik langsung lenyap seketika jika saya menonaktifkannya atau menghapus akun.

**Why this priority**: Menyatukan lencana (`005`), progres (`004`–`006`), dan sertifikat (`007`) menjadi portofolio publik yang aman secara privasi dan hemat kuota baca D1.

**Independent Test**: Dapat diuji lewat tes integrasi `GET /api/profiles/:username` (200 dengan `Cache-Control: public, max-age=300` saat aktif, nol kebocoran email/token/item belum selesai, `404` saat privat/tidak ada, dan invalidasi `caches.default` saat dimatikan atau `DELETE /api/me`).

**Acceptance Scenarios**:
1. **Given** pelajar `"bimo-dev"` mengaktifkan `isPublicProfile: true`, **When** pengunjung anonim (tanpa login) membuka `/u/bimo-dev`, **Then** tampil kartu portofolio bersih berisi nama tampilan, `@bimo-dev`, bio singkat, pangkat Track 1, lencana Kemahiran/Temuan yang terbuka (`earnedBadges`), serta daftar sertifikat resmi dengan tautan langsung ke `/verify/:certificateCode` — tanpa menampilkan email maupun detail akun OAuth.
2. **Given** pelajar mematikan toggle `isPublicProfile` menjadi `false` (atau tidak mengizinkan `showXpAndStreak`), **When** pengunjung memuat `/u/bimo-dev` kembali, **Then** cache edge dihapus sehingga profil langsung mengembalikan status privat (`404` ramah + `<meta name="robots" content="noindex, nofollow">`).
3. **Given** pemilik akun menghapus akunnya lewat `DELETE /api/me` di `/settings`, **When** transaksi selesai, **Then** seluruh data `user_public_profiles` terhapus via `ON DELETE CASCADE`, `caches.default.delete` dijalankan untuk `/api/profiles/:username`, dan `GET /api/me/export` sebelumnya juga menyertakan data profil publik & jadwal review sesuai hak portabilitas UU PDP.

---

### Edge Cases

- Pengguna baru (`0` langkah selesai) membuka `/review`: tampilkan state kosong yang ramah (*"Belum ada materi yang perlu diasah ulang. Selesaikan minimal 1 fondasi atau misi di Track 1 dulu, ya!"*) beserta tombol menuju `/track/rest-api`.
- Item yang diselesaikan sudah lama dan pengguna absen berminggu-minggu (`nextReviewAt` sangat tertinggal): saat berhasil dijawab hari ini, `nextReviewAt` dihitung dari **hari ini (`todayKey + intervalDays`)**, bukan menumpuk pengingat masa lalu, dan bila *streak* harian belum tercatat hari ini, sesi review dapat memicu aktivitas harian (opsional: 1 sesi review = 1 aktivitas menjaga ritme harian, **tanpa** menggandakan XP misi).
- Pengguna mencoba mengganti username ke slug yang sama persis dengan milik sendiri (hanya ubah huruf besar `"Bimo-Dev"` → `"bimo-dev"` atau edit bio): diperbolehkan tanpa memicu *self-conflict* atau cooldown terhadap diri sendiri.
- Nama tampilan atau `bio` di profil publik mengandung karakter HTML/script (`<script>...`): React men-escape secara alami dan server melakukan sanitasi/penolakan karakter kontrol serta batas panjang (`displayName` `2..60`, `bio` `0..160`).
- `/u/:username` dibuka saat backend `/api/*` belum aktif (mode statis preview AI Studio): tampilkan pesan sopan bahwa profil publik membutuhkan layanan akun aktif bersama tautan kembali ke `/`.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001 (Model Jadwal *Spaced Repetition* & Kompatibilitas `massbim_lab_v3`):** `src/types/lab.ts` dan `src/utils/storage.ts` MUST memperluas `CompletedProgressRecord` (atau menambah `reviewStates` terindeks `trackSlug:itemCode` yang opsional di `ProgressStoreV3Schema`) dengan field `reviewStage` (`0..4`), `intervalDays` (`1 | 3 | 7 | 14 | 30`), `nextReviewAt` (`YYYY-MM-DD` lokal), `lastReviewedAt` (`YYYY-MM-DD`), dan `reviewCount` (`>= 0`), sambil menjaga cadangan JSON `massbim_lab_v3` versi lama (`001`–`007`) tetap lolos validasi tanpa kehilangan data.
- **FR-002 (Mesin *Spaced Repetition* Murni & Katalog Tantangan Ulasan):** `src/utils/spacedRepetition.ts` MUST menyediakan fungsi murni teruji:
  - `INTERVAL_LADDER_DAYS = [1, 3, 7, 14, 30]`.
  - `createInitialReviewState(completedAtDateKey)` → stage `0`, interval `1` hari, `nextReviewAt = addLocalDays(dateKey, 1)`.
  - `selectDueReviewItems(store, allItems, todayKey, limit = 3)` → memilih item selesai dengan `nextReviewAt <= todayKey`, diurutkan dari yang paling mendesak/lama tertunda.
  - `recordReviewOutcome(currentState, passed, todayKey)` → jika `passed === true`, naikkan stage `Math.min(4, stage + 1)` dan hitung `nextReviewAt = todayKey + INTERVAL_LADDER_DAYS[nextStage]`; jika `false`, reset `reviewStage = 0`, `intervalDays = 1`, `nextReviewAt = todayKey + 1`.
  - Untuk 6 fondasi Bab 1 (`bab1-01..06`), tersedia bank soal kilat praktik/konsep terstruktur (`src/data/reviewQuestions.ts`, masing-masing minimal 1 pertanyaan verifikasi konkret berbasis skenario dunia nyata); untuk 27 misi Bab 2–8, sesi menguji request langsung lewat `executeVirtualRequest` + `gradeMission` tanpa *Quick-Fill* atau *Hints*.
- **FR-003 (Halaman `/review` & Pengingat Non-Blokir):**
  - `src/pages/ReviewPage.tsx` (`/review`): menyajikan alur **Asah Ingatan 3 Menit** (`3` kartu per sesi dengan indikator progres `1/3`, `2/3`, `3/3`, dukungan keyboard penuh, penghormatan `prefers-reduced-motion`, dan sapaan `"kamu"`).
  - Menyelesaikan item di `/review` **tidak menambah XP misi secara berulang** (`constitution.md` Prinsip II), tetapi mencatat pembaruan jadwal di `LabContext` (dan opsional menjaga `streak` / `dailyGoal` bila user menekan selesai sesi minimal 1 kartu hari ini).
  - `src/pages/TrackPage.tsx` & `src/pages/LandingPage.tsx`: menampilkan kartu ringkas **Asah Ingatan 3 Menit** yang muncul hanya ketika terdapat item jatuh tempo (`dueCount > 0`), tanpa memblokir peta kurikulum.
- **FR-004 (Skema D1 & Sinkronisasi *Spaced Repetition*):**
  - `server/db/schema.ts` + migrasi SQL `drizzle/` MUST menambahkan kolom `reviewStage`, `intervalDays`, `nextReviewAt`, `lastReviewedAt`, `reviewCount` pada `user_progress`, serta tabel baru `user_public_profiles` (`userId` PK FK `users.id` `ON DELETE CASCADE`, `username` unik lowercase, `displayName`, `bio`, `isPublicProfile` default `false`, `showXpAndStreak` default `true`, `updatedAt`) dan `reserved_username_cooldowns` (`username` PK, `previousUserId`, `expiresAt`).
  - `src/utils/syncMerge.ts` MUST menggabungkan metadata review per item secara deterministik (mengambil rekaman dengan `lastReviewedAt` terbaru yang valid, atau `reviewCount` / `reviewStage` lebih tinggi jika tanggal sama).
  - `server/apiApp.ts` MUST menyediakan `POST /api/me/review/complete` yang memvalidasi array maksimal 5 item hasil review dengan Zod + `stripDangerousKeys` + daftar `itemCode` resmi, memperbarui `user_progress` via `db.batch()`, dan menjaga anti-turun progres utama.
- **FR-005 (API & Validasi Profil Publik + Edge Cache):**
  - `server/publicProfiles.ts` MUST menyediakan `validatePublicUsername(raw)` (regex `^[a-z0-9](?:[a-z0-9_-]{1,22}[a-z0-9])?$`, daftar *reserved slugs*, normalisasi lowercase) dan `sanitizePublicBio`.
  - `server/apiApp.ts` MUST menyediakan:
    - `GET /api/me/public-profile` & `PUT /api/me/public-profile` (autentikasi wajib, cek keunikan username & cooldown `reserved_username_cooldowns`, catat slug lama ke cooldown `30` hari saat ganti username, invalidasi `caches.default` untuk slug lama & baru).
    - `GET /api/profiles/:username` (rute publik tanpa auth, `Cache-Control: public, max-age=300` + `caches.default`, mengembalikan `404` bila `isPublicProfile === false` atau tidak ditemukan, dan **dilarang** menyertakan email, id internal sensitif, atau token OAuth).
- **FR-006 (Integrasi Lintas Fitur `006` & `007` untuk UU PDP & Cache Invalidation):**
  - `GET /api/me/export` MUST ikut menyertakan data `publicProfile` dan metadata `review` per item.
  - `DELETE /api/me` MUST menghapus `user_public_profiles` lewat `ON DELETE CASCADE` serta memanggil `caches.default.delete` untuk URL `/api/profiles/:username` milik pengguna sebelum dihapus.
  - Event sinkronisasi progres (`POST /api/me/progress/sync`) dan klaim sertifikat (`POST /api/me/certificates/claim` di `007`) MUST ikut menginvalidasi cache `/api/profiles/:username` bila pengguna memiliki profil publik aktif agar lencana, pangkat, dan sertifikat baru langsung terlihat.
- **FR-007 (Antarmuka `/settings` Tab Profil Publik & Halaman `/u/:username`):**
  - `src/pages/SettingsPage.tsx`: menambah kontrol **Profil Publik** (sakelar opt-in default mati, input `@username` dengan pratinjau URL `lab.massbim.my.id/u/...`, nama tampilan, bio maks 160 karakter, opsi tampilkan XP & streak, serta tombol buka halaman publik).
  - `src/pages/PublicProfilePage.tsx` (`/u/:username`): menampilkan portofolio publik pelajar (pangkat Track 1, lencana terbuka dari `BADGE_CATALOG`, daftar sertifikat terverifikasi bertautan ke `/verify/:certificateCode`, serta CTA sopan mencoba Massbim Dev Lab). Saat profil privat / `404`, menampilkan halaman status sopan dan menyetel `<meta name="robots" content="noindex, nofollow">` dinamis lewat `useEffect` (bersih saat unmount).
- **FR-008 (Kepatuhan Kualitas, Bahasa & Nol Dependensi Baru):** Seluruh antarmuka memakai sapaan `"kamu"`, istilah teknis bahasa Inggris standar, kontras `>= 4,5:1`, ramah keyboard, tanpa `window.alert`/`window.confirm`, tanpa inline `<script>`, dan **0 paket npm baru**.

### Key Entities

- **ItemReviewState**: Rekaman jadwal ulang per item selesai (`reviewStage`, `intervalDays`, `nextReviewAt`, `lastReviewedAt`, `reviewCount`).
- **DueReviewCard**: Representasi tantangan kilat pada `/review` (`item`, `kind: 'foundation-check' | 'mission-drill'`, `dueDaysOverdue`, `reviewState`).
- **PublicProfileSettings & PublicProfileView**: Pengaturan privasi opt-in di `/settings` dan proyeksi publik bebas PII di `/u/:username` (username, displayName, bio, rank, badges, verifiedCertificates).

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Sesi **Asah Ingatan 3 Menit** (`/review`) berjalan penuh di mode lokal anonim maupun akun terautentikasi, menaikkan/mereset `intervalDays` (`1 → 3 → 7 → 14 → 30`) secara deterministik tanpa pernah menurunkan XP, pangkat, atau status selesai item.
- **SC-002**: `validatePublicUsername` menolak seluruh slug tidak sah dan *reserved routes*, profil publik bawaan selalu privat (`isPublicProfile: false`), dan penggantian username menjaga cooldown slug lama selama `30` hari.
- **SC-003**: `GET /api/profiles/:username` terbukti bebas kebocoran PII (`email`, `tokens`, progres belum selesai), memakai `Cache-Control: public, max-age=300` + `caches.default`, dan langsung terinvalidasi saat profil dinonaktifkan atau akun dihapus lewat `DELETE /api/me`.
- **SC-004**: Halaman `/u/:username` menyetel `noindex, nofollow` bila profil tidak ditemukan/privat dan menampilkan lencana (`005`), pangkat (`004`), serta tautan verifikasi sertifikat (`007`) saat aktif.
- **SC-005**: `npm run lint` (termasuk `tsconfig.functions.json`), `npm run build`, dan seluruh `npm test` lulus penuh dengan `0` dependensi baru serta `vite.config.ts`, `metadata.json`, dan skrip `dev` di `package.json` tetap utuh.
