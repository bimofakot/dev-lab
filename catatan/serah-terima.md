# Serah Terima Massbim Dev Lab

Diperbarui: 11 Desember 2026. Status terbaru: Fitur `001`–`005` selesai di kode & terverifikasi tes otomatis penuh (`193` tes), menuntaskan seluruh cakupan **Rilis 1**; siap diverifikasi di preview AI Studio, push ke `main`, lalu PR merge ke `production` sebelum merancang `006`.

## Untuk sesi yang melanjutkan

Baca berurutan: file ini, `.specify/memory/constitution.md`, `AGENTS.md`, lalu `specs/<fitur-aktif>/` (`spec.md`, `plan.md`, `tasks.md`). Cocokkan status di bawah dengan isi repo sebelum melanjutkan; jika berbeda, repo yang benar. Jawab dalam bahasa Indonesia.

## Cara kerja

- **AI Studio** mengerjakan riset (kode nyata + referensi standar di internet), penulisan dokumen `specs/`, penulisan kode, serta menjalankan `npm run lint`, `npm run build`, dan `npm test` secara langsung, bisa **per tugas** (`"kerjakan tugas T0xx"`) maupun **per fase** (`"kerjakan Phase X"`) sesuai pilihan pemilik.
- **Pemilik** memutuskan kapan push dari panel GitHub AI Studio ke `main` (untuk menguji GitHub Actions CI & Cloudflare Preview sambil menghemat kuota 500 build/bulan Cloudflare), serta mengelola PR `main` → `production`, GitHub web, dan dasbor Cloudflare.
- **Ritme Push & PR Merge (Acuan Tetap):**
  - Kerja & verifikasi antar-fase cukup dilakukan lokal (`lint`, `build`, `test`) + preview AI Studio (tidak perlu push tiap tugas kecil).
  - **Jangan menunda PR merge `main` → `production` terlalu jauh (mis. sampai `010`):** lakukan PR merge **per tonggak fitur/rilis** agar lompatan arsitektur tetap aman dan mudah diuji di domain produksi nyata (`lab.massbim.my.id`):
    1. **Tonggak Rilis 1 (`003` + `004` + `005`):** bila `003+004` ditunda untuk hemat build, merge sekaligus setelah `005` tuntas sehingga Rilis 1 statis 100% matang sebelum masuk backend Rilis 2.
    2. **Tonggak Rilis 2 (`006`, lalu `007`):** PR merge per fitur besar (setelah backend Hono/D1/OAuth stabil di `006`, lalu setelah ujian server & sertifikat stabil di `007`) karena OAuth & URL verifikasi butuh pengujian domain produksi nyata.
    3. **Tonggak Rilis 3 (`008+`):** PR merge per track/fitur (SQL WASM + PWA di `008`, Git Lab & Kontributor/Kohort di `009+`).
- Setiap tugas baru yang menambah file perlu dicatat daftar file-nya untuk dicocokkan pada daftar *changed files* sebelum push.
- Pesan commit jangan terlalu ringkas: judul, lalu rincian apa yang berubah dan alasannya.
- Sebelum push dari AI Studio: cocokkan daftar *changed files* (pastikan `vite.config.ts`, `metadata.json`, dan skrip `dev` di `package.json` tidak berubah sembarangan). Jangan pernah force push.
- Pull di AI Studio tidak menghapus file yang sudah dihapus di GitHub; hapus manual di AI Studio bila ada.

## Status Fitur 001 & 002

- **Fitur 001 (`001-fondasi-repo-ci-deploy`) — Selesai (`T001`–`T032`):**
  - `npm` tunggal (`package-lock.json`, `.nvmrc` Node `22`), Vitest, GitHub Actions CI (`ci.yml`), proteksi branch `production`, deploy Cloudflare Pages ke `lab.massbim.my.id`, CSP aktif di `public/_headers`, serta sinkronisasi dokumen & arsip PRD ke `catatan/PRD_v2.md`.
- **Fitur 002 (`002-penilaian-misi-berbasis-data`) — Selesai (`T001`–`T020` tuntas):**
  - Seluruh 25 misi dipindahkan ke JSON murni di `content/rest-api/missions/*.json` (0 fungsi evaluasi) dengan validasi skema Zod `.strict()` (`src/data/missionSchema.ts`, `src/data/missions.ts`).
  - Penilaian berbasis jejak langkah dan katalog pemeriksa tetap di `src/engine/grader.ts` (`after`, `valueFrom`, `waitingFor`, `nextKeyStep`) serta penyimpanan `sessionStorage` per misi di `src/engine/trail.ts` yang terisolasi dari Sandbox global.
  - Uji otomatis penuh di `tests/` (`147` tes di 4 berkas tes: data, unit grader, unit trail-storage, dan 3 bukti `key`/`initialRequest`/`shortcuts` untuk seluruh 25 misi) + uji sensitivitas SC-004 lulus.
  - Perbaikan minor pasca-002: menghapus tanda bintang markdown mentah pada teks deskripsi di `src/pages/LandingPage.tsx`.
- **Fitur 003 (`003-dua-misi-baru-track-1`) — Selesai (`T001`–`T009`, sudah dipush ke `main`):**
  - Menambah 2 misi JSON baru (`content/rest-api/missions/misi-3.6.json` tentang `409 Conflict` RFC 9110 dan `content/rest-api/missions/misi-7.4.json` tentang verifikasi webhook QRIS, anti-replay, dan idempotensi) sehingga Track 1 genap **33 langkah** (6 fondasi + 27 misi).
  - Menambah dukungan `'cancelled'` pada `VirtualState.orders`, `processedWebhookIds`, serta 2 rute deterministik di `src/engine/virtualRouter.ts` (`POST /v1/orders/:id/cancel` dan `POST /v1/webhooks/qris`), plus validasi `trail.ts`.
  - Sinkronisasi `curriculum.ts`, `glossary.ts`, `blogPosts.ts`, dokumen proyek, dan uji otomatis penuh (`169` tes di 5 berkas tes).
- **Fitur 004 (`004-progres-xp-pangkat-dan-umpan`) — Selesai (`T001`–`T012`, terverifikasi lokal & preview AI Studio, siap push ke `main`):**
  - Sinkronisasi angka dinamis **33 langkah (`6 Fondasi + 27 Misi Praktik`)** di `TrackPage.tsx`, `LandingPage.tsx`, dan `ChangelogPage`.
  - Normalisasi XP kurikulum ke skala `10 / 20 / 30` (total dasar `610 XP`), bonus `+5` percobaan pertama yang bersih (`MissionPage` & `FoundationLab`), serta separuh XP untuk *Isi Contoh* dengan klaim selisih satu kali saat diulang mandiri; kompatibel mundur 100% dengan cadangan `massbim_lab_v3` lama.
  - Penggantian pangkat Inggris berbasis XP menjadi pangkat Bahasa Indonesia berbasis jumlah bab tuntas (`Pendatang`–`Arsitek`, monotonik tidak pernah turun) serta *daily streak* lokal `YYYY-MM-DD` (reset `00.00` waktu setempat, `visibilitychange`, maksimal `2` *Streak Freeze*).
  - Pengisian lengkap 8 artikel blog ke `public/blog/rss.xml` (RFC 822 + `atom:link`), `public/sitemap.xml`, dan `<link rel="alternate">` di `index.html`, beserta tes otomatis (`tests/progress-and-rank.test.ts` & `tests/feeds-and-curriculum.test.ts`).

- **Fitur 005 (`005-kodepolis-alur-baru-dan-lencana`) — Selesai (`T001`–`T011` tuntas, siap cek preview `T012`):**
  - **Tema Perangkat Patuh CSP:** `public/theme-init.js` + `<script src="/theme-init.js">` di `index.html` (nol inline script), `themeMode: 'system' | 'light' | 'dark'`, listener OS real-time, serta tombol pengalih 3 mode (`Sistem` / `Daylight` / `Midnight`) di `AppShell.tsx` dengan kompatibilitas backup pra-005.
  - **Dunia Kodepolis, Ping & Nada *"kamu"*:** `src/data/kodepolis.ts` (8 kawasan & penjaga suasana), `src/components/ui/PingMascot.tsx` (*"Praktik dulu, paham kemudian"*), serta penyeragaman penuh sapaan `"Anda"` → `"kamu"` di UI, kurikulum, blog, `virtualRouter.ts`, dan 6 JSON misi (serta penyelarasan Rilis 3 `ChangelogPage` ke `PRD_v2.md`).
  - **Alur Pengguna Baru, Target Harian & 10 Lencana:** `HeroFlowSimulator.tsx` menjalankan `executeVirtualRequest` nyata pada state terisolasi dengan kontrol parameter cepat; `PlacementQuiz.tsx` memakai alur *Tanya Pengalaman → Kuis Kondisional → Pengenalan Ping*; `src/data/badges.ts` + `storage.ts` + `TrackPage.tsx` menambahkan target harian 3 tingkat (`1 / 2 / 3`) dan 10 lencana kemahiran/temuan monotonik, diuji otomatis di `tests/onboarding-theme-badges.test.ts`.
  - **Daftar file baru Fitur 005 (untuk pencocokan *changed files* sebelum push):** `public/theme-init.js`, `src/data/kodepolis.ts`, `src/data/badges.ts`, `src/components/ui/PingMascot.tsx`, `tests/onboarding-theme-badges.test.ts`, serta folder spesifikasi `specs/005-kodepolis-alur-baru-dan-lencana/{spec.md,plan.md,tasks.md}`.

### Poin pemantauan live (non-blocking)
- *Managed Transforms* (*Add security headers*) di Cloudflare sudah dimatikan sehingga `public/_headers` (`X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, dan `Content-Security-Policy`) terkirim penuh tanpa tertimpa.
- **Cloudflare Web Analytics** sudah diizinkan di `Content-Security-Policy` (`static.cloudflareinsights.com` & `cloudflareinsights.com`) serta dicatat di halaman Privasi; Google Search Console masih ditunda.
- Widget **Giscus** di halaman Blog (`https://lab.massbim.my.id/blog`), bebas pelanggaran CSP di konsol F12, serta tampilan responsif tema terang/gelap Rilis 1 sudah terverifikasi oleh pemilik di peramban (`ops/QA_CHECKLIST.md` dihapus karena checklist sudah terpusat di `tasks.md` per fitur dan `.github/PULL_REQUEST_TEMPLATE.md`).

## Langkah berikutnya (Peta Jalan Rilis)

- **Tonggak Tutup Rilis 1 (Sekarang):** setelah pemilik selesai meninjau preview AI Studio (`T012`), 🚀 push ke `main`, verifikasi CI hijau & preview Cloudflare, lalu buat **1 PR `main` → `production` dan merge** untuk menayangkan Rilis 1 penuh (`003` + `004` + `005`) di `lab.massbim.my.id`.
- **Rilis 2 (`006` & `007` — dirancang setelah Tonggak Rilis 1 tayang):**
  - **`006` (Fondasi Backend, Akun & UU PDP):** Cloudflare Workers (Hono) + D1 (Drizzle ORM) + Better Auth (Google & GitHub OAuth, *Global Session Revocation*, *Logout Hygiene*), *Union-Merge Sync*, serta ekspor & hapus akun sesuai **UU PDP**.
  - **`007` (Ujian Bab Server, Sertifikat & Asah Ingatan):** ujian bab privat dinilai server (3 kesempatan + cooldown bertingkat), penerbitan sertifikat PDF + Share Card + `/verify/:certificateCode`, profil `/u/:username`, dan *Spaced Repetition* ("Asah Ingatan 3 Menit").
- **Rilis 3 (`008+` — Multi-Track & Kontributor):** materi berikutnya **SQL** (`sql.js` WASM di *Web Worker* + *IndexedDB* + PWA), lalu **Git** (*Linux CLI* belum diputuskan), serta alur kontributor misi berbasis data (`/studio`, DCO) & `/cohort/:code`.

## Keputusan produk (ringkasan acuan)

- Dunia Kodepolis, maskot Ping, tagline "Praktik dulu, paham kemudian".
- 8 bab inti dengan boss per bab (Penjaga Gerbang sampai Raja Insiden). 33 langkah (6 fondasi + 27 misi JSON).
- Prioritas: benarkan penilaian misi dulu, baru rasa game dan animasi.
- XP 10/20/30, bonus percobaan pertama +5, tanpa booster, total per akun, tidak pernah turun. Isi Contoh: XP separuh; mengulang tanpa bantuan menambah selisihnya satu kali.
- Pangkat per materi (Pendatang sampai Arsitek) dihitung dari bab dan ujian yang diselesaikan, bukan XP; tidak pernah turun.
- Ujian bab boleh dilewati untuk lanjut. Sertifikat hanya jika semua dikerjakan dan semua ujian lulus. Ujian tanpa petunjuk; soal privat, dinilai server.
- Jeda ujian: 3 kesempatan, lalu jeda 30 menit, naik 30 menit tiap putaran gagal, batas atas usulan 2 jam; reset jam 00.00 waktu setempat.
- Muat ulang tidak menambah kesempatan. Sertifikat lama tetap sah berlabel versi. Progres lama dipindah, tetapi bukan bukti kelulusan.
- Streak target harian kecil, reset 00.00, maksimal 2 streak freeze (angka masih usulan). Target harian opsional 3 tingkat (usulan).
- Badge bertema kemahiran dan temuan; daftarnya dibuat setelah materi final.
- Bab baru menjadi bab lanjutan/pilihan. Sertifikat v2 hanya jika bab baru jadi inti atau lebih dari sekitar sepertiga isi inti berubah. Kode misi tetap.
- Akun dan sertifikat menyusul setelah lab matang. Daftar akun baru diminta di tahap capstone/sertifikat.
- Alur pengguna baru: coba satu request tanpa login, mulai, tanya pengalaman, kuis penempatan (hanya yang sudah pernah), pengenalan, bab dan misi, ujian, lanjutkan belajar.
- Materi berikutnya: SQL (dalam *Web Worker*), lalu Git. Linux CLI belum diputuskan. Misi kontributor berupa data, bukan kode.
- Tema mengikuti pengaturan perangkat.
- Referensi desain: W3Schools, TryHackMe, Duolingo, Brilliant, dan sumber lain.
