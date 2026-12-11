---
description: "Spesifikasi fitur 006: Fondasi Backend Cloudflare (Hono + D1 + Drizzle), Akun OAuth (Better Auth), Union-Merge Sync, Logout Hygiene & Kepatuhan UU PDP"
---

# Feature Specification: Fondasi Backend, Akun OAuth, Union-Merge Sync & Kepatuhan UU PDP

**Feature Branch**: `main` (fitur `006-fondasi-backend-akun-dan-sync`)  
**Created**: 2026-12-11  
**Status**: Draft — siap ditinjau sebelum eksekusi (memulai **Rilis 2** setelah Rilis 1 `004`–`005` tuntas)  
**Input**: Keputusan produk Massbim Dev Lab (`.specify/memory/constitution.md` v1.1.0, `catatan/serah-terima.md`, `catatan/PRD_v2.md`), serta standar industri & regulasi (Cloudflare Pages Functions + D1 + Drizzle ORM, Better Auth OAuth account linking, OWASP / RFC 9700 Open Redirect & CSRF hygiene, dan **UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi / UU PDP**).

---

## Dasar Penetapan Keputusan dari Standar Internet & Industri

Berdasarkan riset kode nyata di repo dan referensi standar terbuka:

1. **Same-Origin Backend via Cloudflare Pages Functions (`functions/api/[[route]].ts` + Hono + D1 + Drizzle):**
   - Repo saat ini di-deploy lewat **Cloudflare Pages** (`dist/` pada branch `production`). Menempatkan API di `functions/api/[[route]].ts` dengan **Hono** (`.basePath('/api')`) menjaga frontend dan API berada pada **origin yang sama** (`https://lab.massbim.my.id`), sehingga tidak membutuhkan pembukaan CORS lintas-origin di `public/_headers` (`connect-src 'self'` tetap utuh) dan cookie sesi dapat memakai atribut ketat `SameSite=Lax; HttpOnly; Secure`.
   - Karena binding D1 (`env.DB`) dan secret OAuth di Cloudflare `workerd` hanya tersedia per-request, instance **Drizzle (`drizzle-orm/d1`)** dan **Better Auth** dibangun lewat fungsi *factory* per-request (`createAuth(env)`).
   - Untuk menjaga pengalaman **Google AI Studio preview** dan mode offline/anonim Rilis 1, seluruh antarmuka **wajib *graceful degradation***: bila `/api/*` belum tersedia (mis. saat menjalankan `vite` statis tanpa `wrangler`), pengguna tetap dapat belajar penuh di `localStorage` (`massbim_lab_v3`) tanpa galat yang memblokir.
2. **Keamanan OAuth Google & GitHub (Better Auth, RFC 9700 / OWASP):**
   - *Account linking* otomatis hanya diizinkan untuk penyedia tepercaya (`google`, `github`) dengan syarat **email terverifikasi (`emailVerified: true`)** dan email cocok (`allowDifferentEmails: false`), guna mencegah kerentanan *pre-hijacking* akun.
   - Seluruh pengalihan pasca-login (`redirect` / `callbackURL`) dijaga oleh **Open Redirect Guard** yang hanya menerima path internal relatif (`^\/(?!\/)[^\\]*$`), menolak URL eksternal maupun `//evil.com`.
3. **Mitigasi Kuota Cloudflare D1 (`100.000 rows written/day`) & Union-Merge Deterministik:**
   - Endpoint `POST /api/me/progress/sync` menggabungkan progres lokal dan awan secara deterministik tanpa pernah menurunkan XP, pangkat, lencana, maupun *longestStreak* (`constitution.md` Prinsip II).
   - Server menghitung selisih (*diff*) sebelum menulis ke D1 dan hanya mengirim baris yang benar-benar baru atau meningkat melalui **`db.batch()`**, menghindari penulisan ulang seluruh 33 item pada setiap sinkronisasi.
4. **Shared PC Logout Hygiene & Kepatuhan UU PDP (UU No. 27/2022 Pasal 5–13):**
   - Menindaklanjuti hak **Portabilitas Data** (`GET /api/me/export`, format JSON *machine-readable* tanpa membocorkan token OAuth rahasia) dan hak **Penghapusan Data Pribadi** (`DELETE /api/me`, relasi `ON DELETE CASCADE` + pencabutan sesi).
   - Saat pengguna keluar (*Logout*) atau menghapus akun di satu tab, **`BroadcastChannel`** menyiarkan pembaruan ke tab lain pada origin yang sama, dan mode **Perangkat Bersama (*Shared PC*)** membersihkan data progres lokal serta variabel sensitif di browser.

---

## Cakupan dan Pemisahan Rilis 2

- **Masuk di Fitur `006` (Rilis 2 — Bagian 1):** Backend Hono + Cloudflare Pages Functions + D1 + Drizzle ORM, Better Auth (Google & GitHub OAuth), halaman `/login`, `/settings`, *Loss Aversion Banner* non-blokir, *Deterministic Union-Merge Sync*, *Shared PC Logout Hygiene* + `BroadcastChannel`, serta ekspor & hapus akun UU PDP.
- **Ditunda ke Fitur `007` & `008` (di luar `006`):** Ujian bab (*boss*) server-side & sertifikat publik `/verify/:certificateCode` (`007`); *Spaced Repetition* ("Asah Ingatan 3 Menit") & profil publik `/u/:username` (`008`).

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Fondasi Backend D1, Masuk OAuth Opsional & Keamanan Sesi (Priority: P1)

Sebagai pelajar Massbim Dev Lab, saya ingin tetap bebas belajar tanpa login, namun saat ingin menyimpan progres antar perangkat saya bisa masuk lewat **Google** atau **GitHub** di `/login` dengan aman tanpa risiko pengalihan URL berbahaya.

**Why this priority**: Menjadi prasyarat identitas pengguna dan penyimpanan awan sebelum fitur sinkronisasi, ekspor/hapus UU PDP, maupun ujian/sertifikat (`007`) dapat berjalan.

**Independent Test**: Dapat diuji otomatis lewat tes unit `sanitizeRedirectPath` (Open Redirect Guard), konfigurasi `createAuth` (verifikasi `emailVerified` + `trustedProviders`), serta uji endpoint Hono `/api/health` dan `/api/auth/*` dengan D1 mock / SQLite lokal.

**Acceptance Scenarios**:
1. **Given** pengunjung belum login dan membuka `/`, `/track/rest-api`, atau misi apa pun, **When** `/api/auth/get-session` mengembalikan kosong atau endpoint API belum aktif (mode statis), **Then** seluruh lab lokal tetap berjalan penuh tanpa modal login pemblokir (`constitution.md` Prinsip I).
2. **Given** pengguna membuka `/login?next=https://evil.com` atau `/login?next=//evil.com`, **When** alur login diproses, **Then** Open Redirect Guard menolak target eksternal dan mengembalikan tujuan ke path internal aman bawaan (`/track/rest-api`).
3. **Given** pengguna login via Google atau GitHub dengan `emailVerified: true`, **When** OAuth callback selesai di `/api/auth/callback/:provider`, **Then** sesi `HttpOnly; SameSite=Lax; Secure` dibuat di D1, profil pengguna tercatat, dan pengguna kembali ke halaman internal yang dituju.

---

### User Story 2 — Deterministic Union-Merge Sync & Loss Aversion Banner Non-Blokir (Priority: P1)

Sebagai pelajar yang sudah mengumpulkan progres di browser (`massbim_lab_v3`), ketika saya masuk dengan akun atau berpindah perangkat, saya ingin progres lokal dan awan digabung secara adil tanpa pernah kehilangan XP, pangkat, lencana, atau rekor streak yang sudah diraih.

**Why this priority**: Melindungi integritas progres pelajar (`constitution.md` Prinsip II) sekaligus menekan jumlah penulisan D1 lewat *diff-only batch sync*.

**Independent Test**: Dapat diuji penuh lewat tes unit fungsi murni `mergeProgressStores` (uji simetri, sifat monotonik XP/pangkat/lencana/streak, upgrade `usedQuickFill`, serta penolakan `itemCode` ilegal & key pollution `__proto__`), ditambah tes integrasi endpoint `POST /api/me/progress/sync`.

**Acceptance Scenarios**:
1. **Given** pengguna memiliki progres lokal (mis. Bab 1–2) dan progres di D1 (mis. Bab 3), **When** sinkronisasi `POST /api/me/progress/sync` berjalan, **Then** hasil gabungan memuat Bab 1–3 secara utuh, mengambil `xp` tertinggi per item, mempertahankan `firstTryBonus: true` jika salah satu bernilai `true`, dan menganggap item mandiri (`usedQuickFill: false`) jika salah satu sudah menyelesaikannya tanpa bantuan.
2. **Given** klien mengirim payload sync berisi key `__proto__`, `constructor`, `itemCode` tak dikenal, atau `xp` di luar batas wajar (`> 35` untuk item standar tanpa catatan legacy yang sah), **When** server memvalidasi dengan Zod & katalog resmi, **Then** item ilegal ditolak/dibersihkan dengan status HTTP `422` atau tersaring ketat tanpa merusak data D1.
3. **Given** pengguna anonim sudah menyelesaikan minimal `5` langkah (atau masuk tahap akhir/Bab 8) dan belum login, **When** membuka `/track/rest-api`, **Then** muncul *Loss Aversion Banner* ringan dan bisa ditutup yang mengajak menyimpan progres ke awan tanpa mengganggu ruang kerja.

---

### User Story 3 — Shared PC Logout Hygiene & Sinkronisasi Antar-Tab (`BroadcastChannel`) (Priority: P2)

Sebagai pelajar yang kadang memakai komputer kampus/kantor bersama (*Shared PC*), saya ingin saat keluar atau mencabut semua sesi, data progres akun dan token variabel pribadi di peramban ikut dibersihkan dengan jelas serta tab lain yang sedang terbuka ikut keluar otomatis.

**Why this priority**: Mencegah kebocoran sesi dan progres akun di komputer bersama tanpa merepotkan pengguna perangkat pribadi.

**Independent Test**: Dapat diuji lewat tes unit helper `logoutHygiene` (pembersihan storage selektif mode *Shared PC* vs mode standar) dan simulasi pesan `BroadcastChannel`.

**Acceptance Scenarios**:
1. **Given** pengguna login dan membuka 2 tab aplikasi pada origin yang sama, **When** pengguna menekan **Keluar** di salah satu tab, **Then** sesi di server dicabut dan tab lain menerima pesan `BroadcastChannel` sehingga status sesi langsung berubah menjadi tamu.
2. **Given** pengguna memilih opsi **Keluar & Bersihkan Data Perangkat Bersama**, **When** proses keluar selesai, **Then** selain mencabut sesi server, `localStorage` `massbim_lab_v3` dan `sessionStorage` jejak misi di browser dikembalikan ke state bersih tamu (tanpa token/riwayat akun tertinggal).
3. **Given** pengguna membuka tab **Sesi & Perangkat** di `/settings`, **When** menekan **Keluar dari Semua Perangkat**, **Then** seluruh sesi aktif milik akun tersebut di D1 dicabut (`revokeSessions`).

---

### User Story 4 — Halaman `/settings` & Hak Portabilitas / Penghapusan Akun UU PDP (Priority: P1)

Sebagai pemilik akun, saya ingin melihat profil dan akun OAuth terhubung di `/settings`, mengunduh seluruh salinan data pribadi & progres belajar saya dalam format JSON terstruktur (`GET /api/me/export`), dan dapat menghapus akun beserta seluruh datanya secara permanen (`DELETE /api/me`) sesuai **UU PDP**.

**Why this priority**: Kewajiban kepatuhan regulasi **UU No. 27 Tahun 2022 (UU PDP)** dan `catatan/serah-terima.md` sejak akun pengguna pertama kali disimpan di server.

**Independent Test**: Dapat diuji lewat tes endpoint Hono `/api/me/export` (memastikan seluruh entitas user muncul dan seluruh token OAuth rahasia seperti `accessToken`/`refreshToken` **tidak pernah** terekspos) serta `DELETE /api/me` (memastikan baris `users` terhapus, cascade ke seluruh tabel anak, dan sesi dicabut).

**Acceptance Scenarios**:
1. **Given** pengguna terautentikasi membuka `/settings` dan menekan **Unduh Salinan Data (UU PDP)**, **When** `GET /api/me/export` dipanggil, **Then** server mengembalikan berkas JSON terstruktur berisi profil, penyedia akun tertaut (tanpa secret/token OAuth), seluruh progres belajar, dan metadata tanggal ekspor.
2. **Given** pengguna membuka bagian **Hapus Akun Permanen** di `/settings`, **When** pengguna mengetik frasa konfirmasi (`HAPUS AKUN`) dan mengirim `DELETE /api/me` (tanpa memakai `window.confirm`/`window.alert`), **Then** server menghapus pengguna di D1 (memicu `ON DELETE CASCADE` ke `sessions`, `accounts`, `user_progress`, `user_onboarding_profiles`, `user_sync_metadata`), mencabut cookie sesi, membersihkan state akun lokal, dan mengarahkan ke `/` dengan toast konfirmasi.

---

### Edge Cases

- Pengguna menutup browser saat offline atau saat `/api/*` gagal dijangkau: seluruh progres tetap aman di `massbim_lab_v3` dengan penanda status sinkron tertunda (*pending sync*), lalu otomatis melakukan *Union-Merge* saat kembali terhubung dan login.
- Pengguna mengklik tombol sinkronisasi berulang kali dengan cepat: klien mendebounce permintaan dan server tidak menulis baris ke D1 bila `updatedAt`/nilai gabungan identik dengan kondisi D1 (hemat kuota `100.000 rows written/day`).
- Akun GitHub dengan email privat/belum terverifikasi: tidak di-link otomatis ke akun Google yang sudah ada agar terhindar dari pengambilalihan akun; pengguna diberi pesan ramah berbahasa Indonesia untuk memakai metode masuk yang sama atau memverifikasi email di penyedia terkait.
- Ekspor data UU PDP (`GET /api/me/export`) **wajib** menyaring kolom sensitif (`accessToken`, `refreshToken`, `idToken`, `session.token`, `ipAddress` mentah jika tidak perlu) agar file JSON aman disimpan atau diunggah ulang oleh pengguna.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001 (Backend Runtime & Skema D1):** Proyek MUST menyediakan backend **Hono** pada Cloudflare Pages Functions (`functions/api/[[route]].ts` dengan `.basePath('/api')`), konfigurasi `wrangler.toml`, `drizzle.config.ts`, skema **Drizzle ORM** (`server/db/schema.ts`), dan migrasi SQL (`drizzle/`) untuk tabel: `users`, `sessions`, `accounts`, `verifications`, `user_onboarding_profiles`, `user_progress`, `user_sync_metadata`, dan `user_saved_snippets` dengan relasi `ON DELETE CASCADE` serta indeks kolom terarah.
- **FR-002 (Otentikasi Better Auth & Keamanan Redirect):** `server/auth.ts` MUST mengekspor factory `createAuth(env)` per-request untuk Google & GitHub OAuth dengan `accountLinking` (`trustedProviders: ['google', 'github']`, `allowDifferentEmails: false`), cookie `SameSite=Lax; HttpOnly; Secure`, **Open Redirect Guard** (`sanitizeRedirectPath`) pada seluruh URL tujuan login, serta *rate limiting* dasar pada rute sensitif.
- **FR-003 (Graceful Client Auth & `/login`):** `src/context/AuthContext.tsx` (atau integrasi di `LabContext.tsx`) dan `/login` MUST mendukung mode anonim penuh tanpa error bila `/api/*` tidak aktif (seperti pada Vite dev statis), menampilkan status masuk secara opsional, dan tidak pernah memblokir materi Rilis 1.
- **FR-004 (Union-Merge Sync & Anti-Pollution):** Fungsi murni `mergeProgressSnapshots` (`src/utils/syncMerge.ts`) dan endpoint `GET /api/me/progress` + `POST /api/me/progress/sync` MUST memvalidasi input dengan Zod, membersihkan `__proto__`/`constructor`/`prototype`, memverifikasi `itemCode` terhadap daftar resmi Track 1, menggabungkan progres secara monotonik (XP, pangkat, lencana, dan `longestStreak` tidak pernah turun), dan memakai `db.batch()` **hanya untuk baris yang berubah** guna menghemat kuota penulisan D1.
- **FR-005 (Loss Aversion Banner Non-Blokir):** `TrackPage.tsx` (dan/atau banner ringkas di layout belajar) MUST menampilkan ajakan non-blokir yang dapat ditutup (*dismissible*) untuk menyimpan progres ke awan saat pengguna anonim mencapai ambang kemajuan (mis. `completedCount >= 5`).
- **FR-006 (Logout Hygiene & `BroadcastChannel`):** Aplikasi MUST menyediakan aksi keluar standar, **Keluar & Bersihkan Perangkat Bersama (*Shared PC*)**, dan **Keluar dari Semua Perangkat** (`POST /api/auth/revoke-sessions` / Better Auth `revokeSessions`), serta sinkronisasi lintas tab lewat `BroadcastChannel('massbim_auth_sync')`.
- **FR-007 (`/settings` & Kepatuhan UU PDP):** Halaman `/settings` MUST menyediakan pengaturan profil/tautan OAuth, manajemen sesi aktif, tombol unduh **Portabilitas Data (`GET /api/me/export`)**, dan alur konfirmasi aman **Penghapusan Akun Permanen (`DELETE /api/me`)** tanpa `window.alert`/`window.confirm`.
- **FR-008 (Keamanan Lingkungan & AI Studio):** Rahasia OAuth (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `BETTER_AUTH_SECRET`) MUST hanya disimpan di `.dev.vars` lokal (di-ignore Git) dan Cloudflare Secrets — **dilarang** memakai awalan `VITE_` atau menaruh rahasia di `wrangler.toml`, `.env.example` hanya memuat placeholder non-rahasia, serta `vite.config.ts`, `metadata.json`, dan skrip `dev` di `package.json` tidak berubah.
- **FR-009 (Verifikasi Otomatis):** Suite tes di `tests/` MUST menguji `sanitizeRedirectPath`, `mergeProgressSnapshots` (simetri, anti-turun, upgrade `usedQuickFill`, anti-pollution, penolakan `itemCode` liar), logika *diff-only sync*, *logout hygiene*, serta endpoint Hono (`/api/health`, `/api/me/progress/sync`, `/api/me/export`, `DELETE /api/me`) dengan D1 test adapter / SQLite in-memory.

### Key Entities

- **AuthSessionUser**: Representasi ringkas pengguna terautentikasi (`id`, `name`, `email`, `image`, `linkedProviders`).
- **SyncProgressPayload & SyncMergeResult**: Struktur payload sinkronisasi tervalidasi Zod antara `massbim_lab_v3` dan tabel `user_progress` / `user_sync_metadata` di D1.
- **UupdpDataExport**: Dokumen JSON portabilitas data pribadi bebas token rahasia sesuai UU No. 27/2022.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Pengguna anonim tetap dapat menjalankan 100% lab lokal di Rilis 1 tanpa login dan tanpa galat konsol sekalipun `/api/*` tidak aktif (mode statis AI Studio).
- **SC-002**: OAuth Google & GitHub, Open Redirect Guard, serta pencabutan sesi lintas tab (`BroadcastChannel`) dan *Shared PC Logout Hygiene* lulus uji otomatis dan verifikasi preview Wrangler + D1 lokal.
- **SC-003**: *Union-Merge Sync* terbukti deterministik, anti-turun (`constitution.md` Prinsip II), tahan terhadap `__proto__`/`itemCode` palsu, dan hanya menulis baris *diff* via `db.batch()`.
- **SC-004**: `/settings` memenuhi hak UU PDP: `GET /api/me/export` menghasilkan JSON lengkap tanpa token rahasia OAuth dan `DELETE /api/me` menghapus tuntas seluruh data terkait lewat `ON DELETE CASCADE`.
- **SC-005**: `npm run lint`, `npm run build`, dan seluruh `npm test` lulus penuh; `vite.config.ts`, `metadata.json`, dan skrip `dev` di `package.json` tetap utuh.
