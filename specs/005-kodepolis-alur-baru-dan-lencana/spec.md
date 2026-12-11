---
description: "Spesifikasi fitur 005: Dunia Kodepolis, Maskot Ping, Sapaan 'kamu', Tema Perangkat, Alur Pengguna Baru, Target Harian & Lencana Kemahiran"
---

# Feature Specification: Dunia Kodepolis, Alur Pengguna Baru, Tema Perangkat, Target Harian & Lencana

**Feature Branch**: `main` (fitur `005-kodepolis-alur-baru-dan-lencana`)  
**Created**: 2026-12-11  
**Status**: Draft — siap ditinjau sebelum eksekusi (dikerjakan setelah Fitur `004` tuntas)  
**Input**: Keputusan produk Massbim Dev Lab (`.specify/memory/constitution.md` v1.1.0, `catatan/serah-terima.md`), audit codebase Rilis 1, serta pola standar industri (*Duolingo / Brilliant* value-first onboarding, *TryHackMe* skill & discovery badges, W3C `prefers-color-scheme`, dan CSP `script-src 'self'`).

---

## Dasar Penetapan Keputusan dari Standar Internet & Industri

Berdasarkan riset kode nyata di repo dan referensi standar web/edukasi terbuka:

1. **Alur Pengguna Baru *Value-First* & *Experience-Gated Placement* (pola *Duolingo*, *Brilliant*, & *TryHackMe*):**
   - Platform lab modern menurunkan angka *drop-off* dengan membiarkan pengunjung mencoba **satu praktik nyata langsung tanpa login** sebelum menanyakan tingkat pengalaman.
   - Menanyakan pengalaman terlebih dahulu (*Baru mulai dari nol* vs *Sudah pernah pakai API*) mencegah pemula terintimidasi oleh kuis diagnostik dan menghindarkan pengguna berpengalaman dari materi pengantar yang terlalu dasar—tanpa modal pemblokir (`constitution.md` Prinsip I).
2. **Suasana Dunia Kodepolis, Maskot Ping & Nada *"kamu"* (`constitution.md` Prinsip III):**
   - Audit repo menunjukkan seluruh antarmuka dan beberapa misi masih memakai sapaan formal *"Anda"* dan belum memuat tema dunia **Kodepolis**, maskot **Ping**, tagline **"Praktik dulu, paham kemudian"**, maupun nama kawasan/penjaga bab.
   - Sesuai `constitution.md` Prinsip III, metafora Kodepolis dan Ping digunakan khusus untuk **suasana pembuka, peta kawasan, dan penyemangat**, sementara seluruh penjelasan teknis, payload, header, dan kriteria misi tetap memakai **istilah standar industri berbahasa Inggris**.
3. **Tema Mengikuti Pengaturan Perangkat Secara Aman CSP (W3C Media Queries Level 5 + Tailwind v4):**
   - Saat ini `createDefaultProgressStore()` mematok `theme: 'light'`, sehingga mengabaikan `prefers-color-scheme: dark`.
   - Mengikuti pola Tailwind v4 `@custom-variant dark` dengan 3 pilihan (`Sistem` / `Terang` / `Gelap`) dan skrip awal eksternal `/theme-init.js` (`'self'`, bukan inline `<script>` karena `public/_headers` melarang `'unsafe-inline'` pada `script-src`), tema otomatis mengikuti perangkat tanpa kilatan layar (*FOUC*) dan tetap lolos CSP ketat.
4. **Target Harian Opsional 3 Tingkat & Katalog 10 Lencana Kemahiran/Temuan (pola *Duolingo* & *TryHackMe*):**
   - Karena materi Track 1 telah final pada **33 langkah** (`6` fondasi + `27` misi), katalog **10 Lencana (Badges)** dapat ditetapkan secara deterministik dengan dua tema: **Kemahiran** (*Mastery* lintas bab) dan **Temuan & Kebiasaan Baik** (*Discovery & Craft*: pemburu celah OWASP, tembakan presisi percobaan pertama, ritme streak, dan kemandirian tanpa *Isi Contoh*).
   - Target harian opsional **3 tingkat** (`1` Santai, `2` Rutin, `3` Fokus langkah per hari) menyatu dengan tanggal lokal `YYYY-MM-DD` dari Fitur `004` tanpa menghukum pengguna bila dilewati.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Identitas Dunia Kodepolis, Maskot Ping & Sapaan *"kamu"* (Priority: P1)

Sebagai pelajar yang belajar di Massbim Dev Lab, saya ingin disapa dengan ramah menggunakan kata **"kamu"**, melihat tagline **"Praktik dulu, paham kemudian"**, serta menjelajahi 8 bab yang memiliki suasana kawasan **Kodepolis** dan pendamping maskot **Ping** tanpa mengaburkan istilah teknis REST API.

**Why this priority**: Memenuhi kewajiban langsung `constitution.md` Prinsip III (*Bahasa dan Nada*) dan keputusan produk di `catatan/serah-terima.md`.

**Independent Test**: Dapat diverifikasi lewat pencarian otomatis bebas kata `"Anda"` yang tidak semestinya pada teks UI/kurikulum serta uji render komponen `PingMascot` dan metadata 8 kawasan Kodepolis.

**Acceptance Scenarios**:
1. **Given** pengguna membuka `/`, `/track/rest-api`, `/sandbox`, `/blog`, atau halaman misi, **When** narasi, instruksi, toast, dan panduan dibaca, **Then** sapaan memakai kata **"kamu"** secara konsisten dengan nada ramah dan tidak menggurui.
2. **Given** halaman beranda `/` dan peta `/track/rest-api`, **When** dirender, **Then** tampil maskot vektor **Ping**, tagline **"Praktik dulu, paham kemudian"**, serta nama kawasan Kodepolis dan penjaga suasana per bab (dari *Gerbang Kodepolis / Penjaga Gerbang* hingga *Puncak Observatorium / Raja Insiden*), sementara judul konsep dan istilah teknis tetap dalam bahasa Inggris standar.

---

### User Story 2 — Tema Otomatis Mengikuti Perangkat + Tombol Pengganti 3 Mode (Priority: P1)

Sebagai pengguna di desktop maupun mobile, saya ingin tampilan awal otomatis mengikuti pengaturan tema perangkat (*Daylight Studio* atau *Midnight Lab*) tanpa kilatan warna salah saat halaman dimuat, serta tetap memiliki tombol pengganti mode tema kapan saja.

**Why this priority**: Memenuhi `constitution.md` Prinsip IV (*"Tema terang dan gelap mengikuti pengaturan perangkat, dengan tombol pengganti"*) dan `public/_headers` CSP ketat.

**Independent Test**: Dapat diuji lewat tes unit fungsi resolusi tema (`system` + `prefersDark` true/false, `light`, `dark`, dan cadangan JSON lama yang hanya punya field `theme`) serta uji pemuatan `public/theme-init.js` tanpa inline `<script>`.

**Acceptance Scenarios**:
1. **Given** pengunjung baru membuka situs pada perangkat bertema gelap (`prefers-color-scheme: dark`) tanpa data tersimpan di `localStorage`, **When** halaman pertama kali dimuat, **Then** skrip `/theme-init.js` dan `LabContext` mengaktifkan tema gelap (`Midnight Lab`) sejak awal render tanpa FOUC dan tanpa melanggar CSP `script-src 'self'`.
2. **Given** pengguna menekan tombol pengganti tema di bilah utilitas `AppShell`, **When** mode berpindah (`Sistem` → `Daylight` → `Midnight`), **Then** preferensi `themeMode` tersimpan di `massbim_lab_v3`; dan saat berada pada mode `Sistem`, perubahan tema OS langsung diikuti secara real-time.
3. **Given** pengguna lama mengimpor atau memuat cadangan JSON `massbim_lab_v3` versi sebelum Fitur `005` (tanpa field `themeMode`), **When** divalidasi `ProgressStoreV3Schema`, **Then** preferensi `theme` dari cadangan lama tetap dihormati (`themeMode` jatuh ke nilai `theme` cadangan tersebut).

---

### User Story 3 — Alur Pengguna Baru: Coba 1 Request Nyata, Tanya Pengalaman, Kuis Kondisional & Pengenalan (Priority: P1)

Sebagai pengunjung baru tanpa login, saya ingin langsung mencoba menembakkan satu request API nyata di beranda, memilih apakah saya baru mulai dari nol atau sudah pernah memakai API (sehingga kuis penempatan hanya muncul bagi yang sudah pernah), lalu melihat pengenalan singkat sebelum memulai bab.

**Why this priority**: Mengimplementasikan alur pengguna baru yang telah ditetapkan di `catatan/serah-terima.md` tanpa menambah modal pemblokir (`constitution.md` Prinsip I).

**Independent Test**: Dapat diuji otomatis dengan memastikan simulator beranda mengeksekusi `executeVirtualRequest` (`VirtualRouter`) secara lokal tanpa `fetch()`, dan komponen alur mulai memisahkan jalur pemula vs berpengalaman secara deterministik.

**Acceptance Scenarios**:
1. **Given** pengunjung baru di beranda `/` melihat `HeroFlowSimulator`, **When** pengunjung mengganti parameter/header contoh (mis. kota atau token) lalu menekan **Kirim Simulasi**, **Then** request diproses nyata oleh `VirtualRouter` lokal (terlihat jalur paket + status HTTP + respons JSON asli) tanpa menyentuh jaringan keluar dan tanpa login.
2. **Given** pengunjung baru berinteraksi dengan bagian **Mulai Perjalanan di Kodepolis** (`#placement-quiz`), **When** memilih **"Baru mulai dari nol"**, **Then** kuis penempatan dilewati dan Ping menampilkan pengenalan singkat 3 langkah beserta tombol langsung **"Mulai Bab 1: Gerbang Kodepolis"**.
3. **Given** pengunjung memilih **"Sudah pernah pakai API"**, **When** memilih opsi tersebut, **Then** 5 soal kuis penempatan ditampilkan; setelah selesai dikirim, skor, rekomendasi bab awal, dan pengenalan singkat tampil bersama tombol menuju bab yang direkomendasikan (seluruh 8 bab tetap terbuka bebas).
4. **Given** pengguna sudah punya progres lokal (`completedCount > 0`), **When** membuka `/`, **Then** bagian atas menampilkan kartu kontekstual **"Lanjutkan Belajar"** berisi kawasan Kodepolis aktif, streak/pangkat, dan tautan satu klik ke langkah berikutnya.

---

### User Story 4 — Target Harian Opsional 3 Tingkat & 10 Lencana Kemahiran/Temuan (Priority: P2)

Sebagai pelajar yang sudah menyelesaikan misi, saya ingin dapat memilih target harian opsional (**Santai 1**, **Rutin 2**, atau **Fokus 3** langkah/hari) dan membuka koleksi **Lencana (Badges)** bertema kemahiran serta temuan secara otomatis saat syarat tercapai, dengan umpan balik visual yang menghormati `prefers-reduced-motion`.

**Why this priority**: Melengkapi rasa game Rilis 1 secara adil dan terukur setelah penilaian misi (`002`) dan XP/pangkat/streak (`004`) beres (`catatan/serah-terima.md`).

**Independent Test**: Dapat diuji penuh lewat tes unit deterministik pada `setDailyGoalTarget`, `recordDailyGoalProgress`, dan `evaluateUnlockedBadges` untuk semua 10 lencana serta sifat monotoniknya saat impor cadangan.

**Acceptance Scenarios**:
1. **Given** pelajar berada di `/track/rest-api`, **When** memilih salah satu dari 3 tingkat target harian (`1`, `2`, atau `3` langkah/hari), **Then** status progres hari ini (`completedToday / targetSteps`) tampil jelas beserta ikon + teks saat target harian tercapai.
2. **Given** tanggal kalender lokal berganti hari (`YYYY-MM-DD`), **When** progres dibuka atau aktivitas baru dicatat, **Then** `completedToday` target harian otomatis kembali ke `0` untuk hari baru tanpa memengaruhi total XP, streak, atau lencana yang sudah terbuka.
3. **Given** pelajar memenuhi syarat salah satu dari 10 lencana (mis. menuntaskan Bab 1, menuntaskan audit OWASP Bab 6, atau meraih ≥ 5 percobaan pertama bersih), **When** langkah diselesaikan, **Then** lencana tercatat di `earnedBadges` secara monotonik (tidak pernah hilang) dan toast ringan memberitahu lencana baru yang terbuka.
4. **Given** pengguna mengaktifkan `prefers-reduced-motion: reduce` di OS, **When** simulator berjalan atau lencana/misi selesai, **Then** animasi transisi dipersingkat/dimatikan dan seluruh informasi tetap terbaca penuh.

---

### Edge Cases

- Cadangan JSON `massbim_lab_v3` dari Fitur `004` atau versi lebih lama (tanpa `themeMode`, `onboarding`, `dailyGoal`, `earnedBadges`) **wajib** tetap 100% lolos validasi `ProgressStoreV3Schema`.
- Jika pengguna memilih `Reset Semua Progres`, `dailyGoal` dan `earnedBadges` ikut direset ke kondisi awal (dengan tombol **Undo** di toast seperti perilaku existing), sedangkan preferensi `themeMode` dan `theme` tetap dipertahankan agar tampilan tidak berkedip.
- Simulator beranda (`HeroFlowSimulator`) harus menjaga state virtual terisolasi di memori komponen beranda sendiri (tidak mencemari `VirtualState` sandbox global atau jejak misi `sessionStorage`).
- Penggantian `"Anda"` menjadi `"kamu"` **dilarang** mengubah string teknis milik sistem/kode yang diuji di `grader` atau mengubah makna contoh pesan UI aplikasi di dalam materi ajar bila memang bagian dari kutipan (namun seluruh teks narasi kepada pelajar diseragamkan memakai `"kamu"`).

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Seluruh narasi antarmuka pengguna, pesan toast, glosarium/blog yang menyapa pembaca, `curriculum.ts`, `virtualRouter.ts` (`humanHint`), dan berkas JSON misi yang memakai `"Anda"` MUST diseragamkan ke sapaan ramah **"kamu"** (`constitution.md` Prinsip III), dengan tetap menjaga seluruh istilah teknis dalam bahasa Inggris standar industri.
- **FR-002**: `src/data/kodepolis.ts` (atau metadata terhubung di `curriculum.ts`) MUST mendefinisikan 8 kawasan Kodepolis, nama penjaga/boss suasana, dan pengantar singkat per bab, serta `src/components/ui/PingMascot.tsx` MUST menyediakan ilustrasi SVG ringan maskot **Ping** bersama tagline **"Praktik dulu, paham kemudian"** yang tampil pada beranda dan peta Track 1.
- **FR-003**: `ProgressStoreV3` (`src/types/lab.ts`) dan `ProgressStoreV3Schema` (`src/utils/storage.ts`) MUST tetap memakai `schemaVersion: 3` dan menambahkan field opsional berikut secara kompatibel mundur:
  - `themeMode?: 'system' | 'light' | 'dark'`;
  - `onboarding?: { experience?: 'beginner' | 'experienced'; introCompletedAt?: string }`;
  - `dailyGoal?: { targetSteps: 1 | 2 | 3; dateKey: string | null; completedToday: number }`;
  - `earnedBadges?: Record<string, { earnedAt: string }>`.
- **FR-004**: `public/theme-init.js` dan `<script src="/theme-init.js"></script>` di `index.html` MUST menerapkan kelas `.dark` pada `<html>` sebelum React mount sesuai `themeMode` tersimpan atau `window.matchMedia('(prefers-color-scheme: dark)').matches` tanpa memakai inline script (patuh `Content-Security-Policy: script-src 'self'`). `LabContext.tsx` MUST mendengarkan perubahan preferensi OS saat `themeMode === 'system'`, dan `AppShell.tsx` MUST menyediakan tombol pengalih mode tema yang jelas (`Sistem` / `Daylight` / `Midnight`).
- **FR-005**: `HeroFlowSimulator.tsx` MUST mengeksekusi permintaan interaktif langsung melalui `executeVirtualRequest` (`VirtualRouter`) pada state lokal terisolasi (termasuk minimal 1 kontrol cepat yang bisa diubah pengunjung seperti parameter `city` atau header `Authorization` selain memilih 4 skenario status), tanpa pernah memanggil `fetch()` eksternal.
- **FR-006**: `PlacementQuiz.tsx` (beserta alur mulai di `LandingPage.tsx`) MUST menerapkan alur bertahap non-blokir: pilihan pengalaman (*Baru mulai dari nol* vs *Sudah pernah pakai API*) → kuis penempatan 5 soal **hanya** untuk yang sudah pernah → kartu pengenalan singkat bersama Ping → tautan langsung ke bab awal / rekomendasi, dan tetap mengizinkan pengguna mengulang atau membuka semua 8 bab bebas.
- **FR-007**: `src/data/badges.ts` dan `src/utils/storage.ts` MUST mendefinisikan tepat **10 Lencana (Badges)** Rilis 1 bertema kemahiran (`kemahiran`) dan temuan/kebiasaan baik (`temuan`) serta fungsi murni `evaluateUnlockedBadges` dan helper `dailyGoal` (`1 / 2 / 3` langkah/hari berbasis `getLocalDateKey`). Lencana yang sudah terbuka bersifat monotonik (tidak pernah hilang), dan `TrackPage.tsx` MUST menampilkan kontrol target harian + galeri lencana yang ramah keyboard serta tidak hanya mengandalkan warna.
- **FR-008**: Suite tes di `tests/` MUST menguji resolusi tema `system`/`light`/`dark`, kompatibilitas mundur cadangan `massbim_lab_v3` pra-005, logika target harian 3 tingkat & pergantian hari lokal, evaluasi deterministik seluruh 10 lencana, metadata 8 kawasan Kodepolis, serta kepatuhan larangan `"Anda"` pada narasi UI & misi.

### Key Entities

- **KodepolisChapterTheme**: Metadata suasana per bab (kawasan Kodepolis, penjaga/boss suasana, kalimat pengantar Ping).
- **DailyGoalState**: Preferensi target harian opsional (`1 | 2 | 3` langkah) dan penghitung `completedToday` per tanggal lokal `YYYY-MM-DD`.
- **BadgeDefinition & EarnedBadgeRecord**: Katalog 10 lencana kemahiran dan temuan beserta catatan waktu buka per pengguna.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Nol kemunculan kata sapaan `"Anda"` pada narasi UI/kurikulum/misi/blog (terverifikasi tes otomatis), dan identitas Kodepolis + Ping + *"Praktik dulu, paham kemudian"* tampil bersih di `/` dan `/track/rest-api`.
- **SC-002**: Pengunjung baru di perangkat bertema gelap maupun terang otomatis mendapat tema yang sesuai sejak muat awal tanpa FOUC, tanpa melanggar `Content-Security-Policy` di `public/_headers`, dan dapat beralih antar `Sistem` / `Daylight` / `Midnight`.
- **SC-003**: Alur pengguna baru berjalan lengkap tanpa login dan tanpa modal pemblokir: coba 1 request nyata di `HeroFlowSimulator` → pilih pengalaman → kuis penempatan hanya untuk yang sudah pernah → pengenalan singkat → masuk ke bab & misi.
- **SC-004**: Target harian 3 tingkat (`1 / 2 / 3`) dan 10 lencana kemahiran/temuan berfungsi akurat, monotonik, kompatibel mundur dengan cadangan `massbim_lab_v3` versi sebelumnya, dan aksesibel (`prefers-reduced-motion`, ikon + teks, kontras ≥ 4,5:1).
- **SC-005**: `npm run lint`, `npm run build`, dan seluruh `npm test` (termasuk tes baru Fitur `005` dan seluruh tes `001`–`004`) lulus tanpa galat, serta `vite.config.ts`, `metadata.json`, dan skrip `dev` di `package.json` tidak berubah.
