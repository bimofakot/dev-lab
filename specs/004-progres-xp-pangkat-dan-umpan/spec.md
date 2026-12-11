---
description: "Spesifikasi fitur 004: Sinkronisasi UI 33 Langkah, Sistem XP 10/20/30, Pangkat Kemajuan, Streak Harian & Umpan RSS/Sitemap"
---

# Feature Specification: Sistem Progres, XP 10/20/30, Pangkat Kemajuan, Streak & Umpan RSS/Sitemap

**Feature Branch**: `main` (fitur `004-progres-xp-pangkat-dan-umpan`)  
**Created**: 2026-12-11  
**Status**: Selesai  
**Input**: Keputusan produk Massbim Dev Lab (`constitution.md` v1.1.0, `catatan/serah-terima.md`) serta pola standar industri (Duolingo *XP & Streak Freeze*, Boot.dev / TryHackMe *curriculum-tied rank*, RFC 822 / RSS 2.0, sitemaps.org 0.9, W3C `visibilitychange`).

---

## Dasar Penetapan Keputusan dari Standar Internet & Industri

Berdasarkan riset pola industri dan standar web terbuka untuk menyelesaikan seluruh butir perancangan tanpa menebak:

1. **Skala XP `10 / 20 / 30` & Bonus `+5` Percobaan Pertama (pola *Duolingo*):**
   - Duolingo memakai tingkatan XP ringkas (`10 / 20 / 30`) ditambah bonus ketepatan (`+5`) agar pelajar melihat ritme progres yang konsisten dan mudah dipahami tanpa inflasi angka besar.
   - Angka `10`, `20`, `30` seluruhnya **habis dibagi 2** (`5`, `10`, `15`) sehingga aturan penalti separuh XP untuk bantuan *Isi Contoh* menghasilkan bilangan bulat tanpa pembulatan janggal.
2. **Pangkat Berbasis Kemajuan Kurikulum, Bukan XP (pola *Boot.dev* & `constitution.md` Prinsip II):**
   - *Boot.dev* memisahkan XP (aktivitas/usaha) dari *rank*/sertifikasi yang diikat ke penguasaan materi terstruktur.
   - Di Rilis 1, pangkat Track 1 memakai 6 tingkat Bahasa Indonesia (`Pendatang` → `Penjelajah` → `Perakit` → `Penguji` → `Penjaga` → `Arsitek`) berdasarkan **jumlah bab yang tuntas penuh** (`0`, `≥ 1`, `≥ 3`, `≥ 5`, `≥ 7`, `8/8` bab) dan disimpan secara monotonik agar **tidak pernah turun**.
3. **Streak Harian Lokal dengan `YYYY-MM-DD` & *Streak Freeze* (pola *Duolingo* + praktik aman *localStorage*):**
   - Tanggal aktivitas disimpan sebagai string kalender **waktu setempat peramban** (`YYYY-MM-DD`), bukan *timestamp* UTC, agar reset pukul `00.00` akurat di seluruh zona waktu Indonesia (WIB/WITA/WIT) serta aman dari *timezone drift*.
   - Pembaruan pergantian hari dipicu saat inisialisasi, pencatatan langkah selesai, serta *event* `visibilitychange` saat tab kembali aktif. Maksimal **2 *Streak Freeze*** menjaga streak tetap aman ketika terlewat 1–2 hari tanpa memaksa pengguna login atau memakai modal pemblokir.
4. **Umpan RSS 2.0 & Sitemap XML (`public/blog/rss.xml` & `public/sitemap.xml`):**
   - Spesifikasi **RSS 2.0** mewajibkan `xmlns:atom="http://www.w3.org/2005/Atom"`, `<atom:link rel="self" type="application/rss+xml" />`, `<guid isPermaLink="true">`, dan `<pubDate>` berformat **RFC 822 / RFC 1123**, disertai `<link rel="alternate" type="application/rss+xml">` di `index.html` untuk *feed autodiscovery*.
   - **Sitemap 0.9** mendaftarkan seluruh 8 URL artikel `/blog/:slug` beserta `<lastmod>` agar terindeks utuh.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Sinkronisasi Angka 33 Langkah & Tampilan UI Bersih (Priority: P1)

Sebagai pelajar yang mengunjungi halaman utama, peta Track 1, dan Changelog, saya ingin seluruh penghitung langkah dan jumlah misi tampil akurat (**33 langkah** = **6 Fondasi + 27 Misi Praktik**) sesuai kurikulum terkini.

**Why this priority**: Saat ini masih terdapat angka usang `31 langkah` / `25 Misi` di `TrackPage.tsx`, `LandingPage.tsx`, dan `SupportPages.tsx` (`ChangelogPage`) setelah Fitur `003` menambah `misi-3.6` dan `misi-7.4`.

**Independent Test**: Dapat diverifikasi lewat tes unit yang mengecek render atau sumber data dinamis dari `TRACK_REST_API_ITEMS` serta inspeksi teks pada ketiga halaman.

**Acceptance Scenarios**:
1. **Given** Track 1 memiliki 6 fondasi dan 27 misi JSON (`33` total item), **When** pengguna membuka `/track/rest-api`, **Then** ringkasan bab menulis `6 Fondasi Visual + 27 Misi Praktik` serta tab filter menulis `Semua (33)`, `Fondasi Bab 1 (6)`, dan `Misi Praktik (27)` secara dinamis.
2. **Given** pengguna membuka `/` (saat progres `0`) dan `/changelog`, **When** halaman dirender, **Then** statistik halaman depan menampilkan `6 Fondasi + 27 Misi` dan Changelog Rilis 1 menyebut `8 Bab · 33 Langkah` serta `27 Misi Praktik`.

---

### User Story 2 — Sistem XP `10/20/30`, Bonus Percobaan Pertama `+5` & Aturan *Isi Contoh* (Priority: P1)

Sebagai pelajar Track 1, saya ingin sistem XP terasa adil dan jujur: materi Dasar bernilai **10 XP**, Menengah **20 XP**, Produksi/Capstone **30 XP**, mendapat bonus **+5 XP** bila berhasil pada percobaan pertama tanpa bantuan *Isi Contoh*, dan hanya memperoleh **separuh XP** bila memakai *Isi Contoh* (dengan kesempatan mengklaim selisihnya **satu kali** saat mengulang tanpa bantuan).

**Why this priority**: Menyamakan kode nyata dengan keputusan produk di `catatan/serah-terima.md` serta mematuhi `constitution.md` Prinsip II (penilaian jujur & XP tidak pernah turun).

**Independent Test**: Dapat diuji otomatis lewat tes unit `calculateAwardedXp` dan `markItemCompleted` (termasuk kasus ulang tanpa bantuan, tanpa klaim ganda, dan kompatibilitas cadangan `massbim_lab_v3` lama).

**Acceptance Scenarios**:
1. **Given** misi dasar (`10 XP`), menengah (`20 XP`), atau produksi (`30 XP`), **When** pelajar menyelesaikannya pada percobaan pertama tanpa gagal sebelumnya dan tanpa menekan *Isi Contoh*, **Then** XP yang dicatat adalah `15`, `25`, atau `35` XP (`baseXp + 5`) dengan `firstTryBonus: true`.
2. **Given** pelajar sempat gagal (`failedAttempts > 0`) lalu akhirnya lulus tanpa *Isi Contoh*, **When** misi diselesaikan, **Then** XP yang dicatat adalah `10`, `20`, atau `30` XP (tanpa bonus `+5`).
3. **Given** pelajar memakai tombol *Isi Contoh* pada misi `quick-fill` (Bab 2–3), **When** misi selesai, **Then** XP yang dicatat adalah separuh nilai dasar (`5` atau `10` XP) dengan `usedQuickFill: true`, dan terdapat penanda teks yang jelas bahwa memakai *Isi Contoh* memberi setengah XP.
4. **Given** pelajar telah menyelesaikan misi dengan *Isi Contoh* (`usedQuickFill: true`), **When** pelajar menekan **Reset Misi** lalu menyelesaikan ulang secara mandiri tanpa *Isi Contoh*, **Then** XP item dinaikkan **satu kali** menjadi nilai dasar penuh (`10` atau `20` XP, tanpa bonus `+5` percobaan pertama), dan pengulangan berikutnya tidak menambah XP lagi.
5. **Given** pengguna lama mengimpor atau memuat `massbim_lab_v3` lama (yang hanya berisi `{ xp, completedAt }` dengan angka lama mis. `50`, `100`), **When** divalidasi `ProgressStoreV3Schema`, **Then** seluruh progres lama tetap diterima tanpa error dan XP yang sudah diperoleh **tidak diturunkan**.

---

### User Story 3 — Pangkat Per Materi Berbasis Kemajuan & Streak Harian Lokal (Priority: P1)

Sebagai pelajar, saya ingin melihat pangkat saya naik seiring tuntasnya bab (`Pendatang` sampai `Arsitek`) dan melihat *streak* harian lokal (reset `00.00` waktu setempat dengan maksimal **2 *Streak Freeze***) yang memberi dorongan belajar ringan tanpa paksaan.

**Why this priority**: Mengganti pangkat Inggris berbasis XP (`Novice Explorer` → `Principal Architect`) yang bertentangan dengan `constitution.md` Prinsip II & III, sekaligus menghadirkan motivasi harian lokal yang ramah pemula.

**Independent Test**: Dapat diuji penuh lewat tes unit deterministik dengan parameter tanggal lokal tiruan (`YYYY-MM-DD`) untuk transisi pangkat monotonik, streak harian, penggunaan *Streak Freeze*, dan reset saat melewati masa freeze tanpa menurunkan `longestStreak`.

**Acceptance Scenarios**:
1. **Given** progres awal `0` bab selesai, **When** pelajar menuntaskan seluruh langkah pada `1`, `3`, `5`, `7`, dan `8` bab di Track 1, **Then** pangkat berturut-turut menjadi `Pendatang`, `Penjelajah`, `Perakit`, `Penguji`, `Penjaga`, dan `Arsitek`.
2. **Given** pangkat tertinggi yang pernah dicapai tercatat di `trackRanks["rest-api"]`, **When** di masa depan ada langkah baru ditambahkan atau cadangan lama dipulihkan, **Then** pangkat pengguna **tidak pernah turun** di bawah capaian tertingginya.
3. **Given** pelajar menyelesaikan minimal 1 langkah pada hari lokal `D` lalu aktif lagi pada hari `D+1`, **When** progres disimpan, **Then** `currentStreak` bertambah `1` dan `longestStreak` diperbarui bila melampaui rekor sebelumnya.
4. **Given** pelajar memiliki `currentStreak = 4`, `freezesRemaining = 2`, dan melewatkan 1 hari (`D+2`), **When** kembali aktif pada `D+2` (atau tab dibuka kembali setelah lewat tengah malam), **Then** `1` *Streak Freeze* otomatis terpakai untuk melindungi streak (`freezesRemaining = 1`) sehingga streak tetap terjaga dan menjadi `5` setelah menyelesaikan 1 langkah.
5. **Given** hari terlewat melebihi `freezesRemaining` yang tersedia, **When** `reconcileStreakForToday` atau aktivitas baru berjalan, **Then** `currentStreak` direset ke `0` (saat rekonsiliasi) atau `1` (saat aktivitas baru) namun `longestStreak` tetap utuh.

---

### User Story 4 — Pengisian 8 Artikel di RSS Feed & Sitemap XML (Priority: P2)

Sebagai pembaca dan pengelola situs `lab.massbim.my.id`, saya ingin berkas `/blog/rss.xml` dan `/sitemap.xml` berisi seluruh 8 artikel blog teknis secara lengkap dan valid standar agar pembaca umpan RSS dan mesin pencari dapat menemukan setiap panduan.

**Why this priority**: Menyelesaikan backlog Rilis 1 yang tercatat di `catatan/serah-terima.md` tanpa perlu infrastruktur backend tambahan.

**Independent Test**: Tes otomatis Vitest membandingkan seluruh `slug` di `BLOG_POSTS` (`src/data/blogPosts.ts`) terhadap isi `public/blog/rss.xml` dan `public/sitemap.xml`, memvalidasi format tanggal RFC 822 pada `<pubDate>`, serta mengecek tag autodiscovery di `index.html`.

**Acceptance Scenarios**:
1. **Given** 8 artikel aktif di `src/data/blogPosts.ts`, **When** berkas `public/blog/rss.xml` diperiksa, **Then** terdapat tepat 8 `<item>` berurutan dari artikel terbaru dengan `<title>`, `<link>`, `<guid isPermaLink="true">`, `<pubDate>` (format RFC 822/1123 +0700), dan `<description>` bebas ampersand mentah.
2. **Given** 8 artikel aktif di `src/data/blogPosts.ts`, **When** berkas `public/sitemap.xml` diperiksa, **Then** seluruh 7 halaman statis dan 8 URL `/blog/<slug>` tercantum lengkap dengan `<lastmod>`.
3. **Given** `index.html`, **When** diperiksa bagian `<head>`, **Then** terdapat `<link rel="alternate" type="application/rss+xml" ... href="https://lab.massbim.my.id/blog/rss.xml" />`.

---

### Edge Cases

- Cadangan JSON `massbim_lab_v3` yang diekspor sebelum Fitur `004` (tanpa field `trackRanks`, `streak`, `usedQuickFill`, `firstTryBonus`, `baseXpAwarded`) **wajib** tetap berhasil diimpor lewat `BackupModal` maupun dibaca `loadProgressStore()`.
- Saat `FoundationLab` selesai, pengguna dapat mengulang latihan tanpa error, namun bonus `+5` hanya berlaku bila tidak pernah memilih jawaban keliru / gagal validasi sebelum lulus pertama kali; jika sudah tuntas sebelumnya, mengulang fondasi tidak menambah XP kedua kali.
- Saat tombol **Isi Contoh** diklik lalu pengguna langsung menekan **Reset Misi** sebelum menyelesaikan misi, `usedQuickFill` ikut direset ke `false` sehingga percobaan mandiri yang bersih tetap dinilai jujur (tetapi bila sebelumnya sudah pernah gagal kirim request di sesi itu lalu menekan Reset, percobaan bersih setelah Reset dihitung sebagai percobaan pertama yang bersih pada sesi baru atau tetap terjaga konsisten oleh `failedAttempts = 0`).
- Pada tampilan header/ringkasan XP (`AppShell`, `TrackPage`, `LandingPage`), angka XP tampil sebagai `{totalXp} XP` agar tidak membingungkan ketika bonus `+5` membuat total XP melampaui total XP dasar (`610 XP` dasar vs maksimal `775 XP`).
- Peringatan dan indikator di UI (status *Isi Contoh*, *Streak*, *Freeze*, dan *Pangkat*) wajib selalu menyertakan label teks/ikon yang terbaca jelas, tidak hanya mengandalkan warna (`constitution.md` Prinsip IV).

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: `TrackPage.tsx`, `LandingPage.tsx`, dan `SupportPages.tsx` (`ChangelogPage`) MUST mengambil atau menyelaraskan jumlah langkah dinamis menjadi **33 langkah** (**6 Fondasi + 27 Misi Praktik**).
- **FR-002**: Seluruh nilai `xp` kurikulum di `FOUNDATION_ITEMS` (`src/data/curriculum.ts`) dan 27 berkas `content/rest-api/missions/*.json` MUST dinormalisasi ke skala standar **10 / 20 / 30 XP** (`10` untuk Bab 1–2, `20` untuk Bab 3–6, `30` untuk Bab 7–8), dan `MissionDefinitionSchema` (`src/data/missionSchema.ts`) tetap memvalidasi nilai XP bilangan bulat positif.
- **FR-003**: `src/utils/storage.ts` MUST menyediakan helper murni `calculateAwardedXp({ baseXp, isFirstTry, usedQuickFill })` yang menghasilkan `baseXp / 2` bila `usedQuickFill` aktif, `baseXp + 5` bila `isFirstTry && !usedQuickFill`, dan `baseXp` pada penyelesaian reguler; serta `markItemCompleted` (`LabContext.tsx` / helper storage) MUST mendukung penambahan selisih satu kali saat item yang sebelumnya berstatus `usedQuickFill: true` diselesaikan ulang tanpa *Isi Contoh* (menjadi `Math.max(prev.xp, baseXp)` tanpa bonus `+5`) dan **tidak pernah menurunkan** XP yang sudah tercatat.
- **FR-004**: `ProgressStoreV3` (`src/types/lab.ts`) dan `ProgressStoreV3Schema` (`src/utils/storage.ts`) MUST mempertahankan `schemaVersion: 3` dengan kompatibilitas mundur penuh serta menambahkan field **opsional**:
  - `usedQuickFill?: boolean`, `firstTryBonus?: boolean`, `baseXpAwarded?: number` pada `CompletedProgressRecord`;
  - `trackRanks?: Record<string, number>` untuk penguncian pangkat monotonik per materi;
  - `streak?: { currentStreak: number; longestStreak: number; lastActiveDate: string | null; freezesRemaining: number; freezeUsedDates?: string[] }`.
- **FR-005**: `src/utils/storage.ts` MUST mengganti `getLearnerRank(totalXp)` dengan `getTrackRank(completedItems, prevTier?)` (dan `getCompletedChaptersCount`) yang menentukan pangkat **Pendatang → Penjelajah → Perakit → Penguji → Penjaga → Arsitek** dari jumlah bab tuntas pada Track 1 serta tidak pernah turun di bawah `prevTier`.
- **FR-006**: `src/utils/storage.ts` dan `src/context/LabContext.tsx` MUST menerapkan *daily streak* lokal memakai format kalender setempat `YYYY-MM-DD`, reset `00.00` waktu setempat, maksimal `2` *Streak Freeze* yang otomatis melindungi hari terlewat selama jatah freeze mencukupi (dan isi ulang +1 setiap kelipatan 7 hari streak hingga batas `2`), serta memicu rekonsiliasi tanggal saat tab aktif kembali (`visibilitychange`).
- **FR-007**: `MissionPage.tsx` dan `FoundationLab.tsx` MUST melacak penggunaan *Isi Contoh* (`usedQuickFill`) dan keberhasilan percobaan pertama (`failedAttempts === 0` / bebas kesalahan klik), menampilkan keterangan transparan bahwa *Isi Contoh* memberi separuh XP (yang selisihnya dapat dikejar saat mengulang tanpa bantuan), dan menampilkan `{totalXp} XP` + *Streak* secara ringkas di `AppShell.tsx`, `TrackPage.tsx`, dan `LandingPage.tsx`.
- **FR-008**: `public/blog/rss.xml` MUST berisi lengkap 8 `<item>` artikel dari `src/data/blogPosts.ts` sesuai standar RSS 2.0 (termasuk `xmlns:atom`, `<atom:link>`, `<guid>`, `<pubDate>` RFC 822/1123), `index.html` MUST memuat `<link rel="alternate" type="application/rss+xml">`, dan `public/sitemap.xml` MUST memuat seluruh 8 URL `/blog/<slug>`.
- **FR-009**: Suite tes di `tests/` MUST menguji perhitungan XP `10/20/30` + `+5` + *Isi Contoh* + klaim selisih sekali, kompatibilitas mundur impor JSON v3 lama, pangkat monotonik per bab, *streak* harian lokal + *Streak Freeze*, jumlah dinamis 33 langkah, serta sinkronisasi 8 artikel di `rss.xml` dan `sitemap.xml`.

### Key Entities

- **TrackRank (`Pendatang`–`Arsitek`)**: Pangkat progresif berbasis bab selesai per materi (`rest-api`), disimpan sebagai indeks tingkat monotonik di `trackRanks`.
- **DailyStreak (`streak` di `ProgressStoreV3`)**: Status kebiasaan harian lokal berbasis tanggal kalender peramban (`YYYY-MM-DD`) dengan maksimal 2 *Streak Freeze*.
- **CompletedProgressRecord**: Catatan penyelesaian per `itemCode` berisi `xp` serta metadata opsional `usedQuickFill`, `firstTryBonus`, dan `baseXpAwarded`.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Seluruh tampilan angka Track 1 di `/`, `/track/rest-api`, dan `/changelog` akurat menampilkan **33 langkah** (**6 Fondasi + 27 Misi Praktik**).
- **SC-002**: Seluruh 33 langkah kurikulum memakai skala XP `10 / 20 / 30` (total XP dasar = `610 XP`), bonus `+5` percobaan pertama dan penalti separuh + klaim selisih sekali untuk *Isi Contoh* berfungsi akurat dan teruji 100% otomatis.
- **SC-003**: Pangkat tampil dalam Bahasa Indonesia (`Pendatang` sampai `Arsitek`) berdasarkan kemajuan bab dan tidak pernah turun; cadangan `massbim_lab_v3` versi sebelumnya tetap dapat dipulihkan tanpa menurunkan XP maupun pangkat.
- **SC-004**: `public/blog/rss.xml` dan `public/sitemap.xml` memuat lengkap ke-8 artikel blog beserta format tanggal/XML yang sah dan lolos tes konsistensi otomatis.
- **SC-005**: `npm run lint`, `npm run build`, dan seluruh `npm test` lulus tanpa galat, dan tidak ada perubahan pada `vite.config.ts`, `metadata.json`, maupun skrip `dev` di `package.json`.
