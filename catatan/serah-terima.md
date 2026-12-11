# Serah Terima Massbim Dev Lab

Diperbarui: 11 Desember 2026. Status terbaru: Fitur `001`–`003` selesai; Fitur `004` (sinkronisasi UI 33 langkah, XP `10/20/30`, pangkat kemajuan, streak harian lokal, serta pengisian `rss.xml` & `sitemap.xml`) selesai di kode, tes & preview AI Studio, siap push ke `main`.

## Untuk sesi yang melanjutkan

Baca berurutan: file ini, `.specify/memory/constitution.md`, `AGENTS.md`, lalu `specs/<fitur-aktif>/` (`spec.md`, `plan.md`, `tasks.md`). Cocokkan status di bawah dengan isi repo sebelum melanjutkan; jika berbeda, repo yang benar. Jawab dalam bahasa Indonesia.

## Cara kerja

- **AI Studio** mengerjakan riset (kode nyata + referensi standar di internet), penulisan dokumen `specs/`, penulisan kode, serta menjalankan `npm run lint`, `npm run build`, dan `npm test` secara langsung, bisa **per tugas** (`"kerjakan tugas T0xx"`) maupun **per fase** (`"kerjakan Phase X"`) sesuai pilihan pemilik.
- **Pemilik** memutuskan kapan push dari panel GitHub AI Studio ke `main` (untuk menguji GitHub Actions CI & Cloudflare Preview sambil menghemat kuota 500 build/bulan Cloudflare), serta mengelola PR `main` → `production`, GitHub web, dan dasbor Cloudflare.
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

### Poin pemantauan live (non-blocking)
- *Managed Transforms* (*Add security headers*) di Cloudflare sudah dimatikan sehingga `public/_headers` (`X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, dan `Content-Security-Policy`) terkirim penuh tanpa tertimpa.
- **Cloudflare Web Analytics** sudah diizinkan di `Content-Security-Policy` (`static.cloudflareinsights.com` & `cloudflareinsights.com`) serta dicatat di halaman Privasi; Google Search Console masih ditunda.
- Widget **Giscus** di halaman Blog (`https://lab.massbim.my.id/blog`), bebas pelanggaran CSP di konsol F12, serta tampilan responsif tema terang/gelap Rilis 1 sudah terverifikasi oleh pemilik di peramban (`ops/QA_CHECKLIST.md` dihapus karena checklist sudah terpusat di `tasks.md` per fitur dan `.github/PULL_REQUEST_TEMPLATE.md`).

## Langkah berikutnya (Peta Jalan Rilis)

- Setelah pemilik memverifikasi preview Fitur `004` (`T012`) dan merge `main` → `production`, kandidat fitur berikutnya (`specs/005-...`): fondasi Rilis 2 (backend Cloudflare Workers + D1, OAuth, sinkronisasi awan, ujian bab, & sertifikat) atau pemolesan lain sesuai prioritas pemilik.
- **Rilis 2 (Backend, Akun & Sertifikat):** Google & GitHub OAuth, *Union-Merge Sync*, *logout hygiene*, ujian bab dinilai server, *Spaced Repetition*, `/verify/:certificateCode`, serta ekspor & hapus akun penuh sesuai **UU PDP**.
- **Rilis 3 (Multi-Track & Kontributor):** materi berikutnya **SQL** (dijalankan di *Web Worker*), lalu **Git** (*Linux CLI* belum diputuskan), serta alur kontributor misi berbasis data.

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
