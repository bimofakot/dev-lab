---
description: "Rencana implementasi fitur 009: Track 2 — SQL & Database Lab (sql.js WASM di Web Worker, Penilaian Berbasis Data, SQL Workbench & Sandbox)"
---

# Implementation Plan: Track 2 — SQL & Database Lab (`sql.js` WASM di Web Worker)

**Branch**: `main` | **Date**: 2026-12-11 | **Spec**: `specs/009-track-2-sql-database-lab/spec.md`  
**Prasyarat & Kemandirian Eksekusi**:
- Fitur **`009`** dirancang agar dapat berjalan **100% di browser** di atas fondasi `001`–`003` (dan otomatis menyatu penuh bila `004`–`008` sudah dieksekusi terlebih dahulu).
- Jika dieksekusi setelah `004`–`005` (rencana urutan standar), `009` langsung memakai helper XP `10/20/30`, `trackRanks`, streak, `dailyGoal`, `KODEPOLIS`, dan sapaan `"kamu"`.
- Bila fitur backend `006`–`008` sudah aktif di repo saat `009` dikerjakan, daftar `itemCode` resmi di server sync / sertifikat / review ikut diperbarui pada Phase opsional integrasi `006`–`008`.

---

## Summary

Membangun **Track 2 — SQL & Database Lab** sebagai fitur pembuka **Rilis 3** Massbim Dev Lab (`lab.massbim.my.id`):
1. **Engine `sql.js` WASM di Web Worker (`src/engine/sqlWorker.ts`, `src/engine/sqlRunner.ts`, `public/wasm/sql-wasm.wasm`):**
   - Menjalankan SQLite asli di Web Worker terisolasi dengan batas **`timeout 2.000 ms`** (`worker.terminate()` + auto-respawn saat timeout), pemangkasan output tabel `<= 200` baris, ekstraksi skema tabel/kolom/PK/FK otomatis, dan dukungan `EXPLAIN QUERY PLAN`.
   - Tidak membutuhkan `COOP`/`COEP` (sehingga komentar **Giscus** tetap aman) dan menambah `'wasm-unsafe-eval'` di `public/_headers`.
2. **Penilaian Misi SQL Berbasis Data JSON (`src/data/sqlMissionSchema.ts`, `src/engine/sqlGrader.ts`, `content/sql/missions/*.json`):**
   - `18` misi praktik Bab 2–6 disimpan sebagai data JSON murni (0 fungsi TypeScript) + `4` Fondasi Visual Bab 1 (`src/data/sqlCurriculum.ts`) = **6 Bab · 22 Langkah**.
   - Penilaian jujur membandingkan *result set* (`ordered` atau kanonikal) terhadap `referenceSql`, memeriksa keadaan tabel & indeks pasca-DML (`INSERT`/`UPDATE`/`DELETE`/`CREATE INDEX`), memeriksa `EXPLAIN QUERY PLAN`, serta melarang jalan pintas (`SELECT *`, *hardcoded result*, `UPDATE` tanpa `WHERE`).
3. **UI SQL Query Workbench, Track 2 & SQL Sandbox (`SqlWorkbench.tsx`, `SqlFoundationLab.tsx`, `SqlTrackPage.tsx`, `SqlMissionPage.tsx`, `SandboxPage.tsx`):**
   - Dimuat *on-demand* lewat `React.lazy` + Web Worker sehingga bundel Track 1 tidak membengkak.
   - Mendukung *Schema Explorer*, editor SQL (`Ctrl + Enter`), tabel hasil, tab `EXPLAIN QUERY PLAN`, *Reset Database Misi*, dan `3` skema **SQL Sandbox** (*UMKM POS*, *QRIS Payment*, *Logistik Resi*).

---

## Technical Context

- **Stack Eksisting:** React 19, TypeScript, React Router 7, Vite 8, Tailwind CSS 4, Zod, `lz-string`, Vitest.
- **Dependensi Baru (`constitution.md` Prinsip V — Alasan Tertulis):**
  - **`sql.js`** (`dependencies`) dan **`@types/sql.js`** (`devDependencies`): dibutuhkan untuk menjalankan mesin SQLite relasional nyata (mendukung *Window Functions*, `CTE`, `FOREIGN KEY`, `CHECK`, `ON CONFLICT`, transaksi `BEGIN/COMMIT/ROLLBACK`, dan `EXPLAIN QUERY PLAN`) 100% di sisi browser di dalam Web Worker tanpa memerlukan container backend maupun header `COOP`/`COEP`. Untuk menjaga ukuran bundel halaman lain, `sql.js` hanya diimpor dari modul Worker / lazy chunk `/track/sql*` & `/sandbox`.
- **Aset WASM Tanpa Mengubah `vite.config.ts`:**
  - Salin `node_modules/sql.js/dist/sql-wasm.wasm` ke `public/wasm/sql-wasm.wasm` (atau tambahkan skrip salin/cek di `package.json` `postinstall` ringan bila perlu, dengan file `public/wasm/sql-wasm.wasm` terverifikasi ada) sehingga `initSqlJs({ locateFile: () => '/wasm/sql-wasm.wasm' })` bekerja identik pada `vite dev`, `vite build`, dan Cloudflare Pages `dist/`, **tanpa menyentuh `vite.config.ts`**.
- **Constraints:**
  - `constitution.md` Prinsip I & II: nol `fetch()` jaringan keluar dari simulator/worker, sanitasi input tetap aman, misi SQL berupa JSON murni tanpa kode `.ts`, serta wajib ada tes 3 bukti (`key` lulus, `initialSql` gagal, semua `shortcuts` gagal) untuk ke-18 misi.
  - `AGENTS.md`: dilarang mengubah blok terlindungi di `vite.config.ts`, skrip `dev` di `package.json`, dan `metadata.json`.

---

## Constitution Check

| Prinsip | Kepatuhan | Catatan |
|---|---|---|
| I. Praktik Aman di Browser | Lulus | `sql.js` berjalan 100% di Web Worker lokal tanpa koneksi eksternal; timeout `2.000 ms` mencegah tab hang; CSP hanya menambah `'wasm-unsafe-eval'` (tanpa `'unsafe-eval'`); nol `window.alert`/`window.confirm`. |
| II. Penilaian yang Jujur | Lulus | Misi SQL berbentuk JSON murni (`content/sql/missions/*.json`); penilai memeriksa *result set* nyata, state tabel pasca-DML, dan `EXPLAIN QUERY PLAN`; setiap misi diuji untuk `key`, `initialSql`, dan `shortcuts`; `trackRanks['sql']` terpisah dari `trackRanks['rest-api']`. |
| III. Bahasa dan Nada | Lulus | Narasi memakai bahasa Indonesia ramah `"kamu"`, suasana Kodepolis (Distrik Data), sedangkan istilah teknis tetap standar industri (`SELECT`, `JOIN`, `PRIMARY KEY`, `FOREIGN KEY`, `CTE`, `INDEX`, `EXPLAIN QUERY PLAN`). |
| IV. Ramah untuk Semua Pengguna | Lulus | *Schema Explorer*, editor SQL, tabel hasil, dan *Mobile Tab Switcher* (`<768px`) aksesibel keyboard, kontras `>= 4,5:1`, panel editor/hasil menjaga keterbacaan Daylight & Midnight Lab, dan `aria-live="polite"` aktif saat hasil query masuk. |
| V. Sederhana dan Terverifikasi | Lulus | Penambahan `sql.js` beralasan tertulis dan diisolasi via lazy loading; seluruh 18 misi SQL, timeout/runner logic, grader, dan kompatibilitas `massbim_lab_v3` diuji otomatis di Vitest. |

---

## Keputusan Desain & Arsitektur

### D1. Arsitektur Multi-Track di `src/types/lab.ts` & `src/utils/storage.ts`
- **Tipe Track (`src/types/lab.ts`):**
  - `export type TrackSlug = 'rest-api' | 'sql';`
  - Perbarui `CurriculumItem.trackSlug` agar menjadi `'rest-api'` (untuk Track 1) dan definisikan `SqlCurriculumItem` / `SqlMissionDefinition` dengan `trackSlug: 'sql'`.
  - Tipe struktur hasil & schema SQL:
    - `SqlTableColumnMeta`: `{ name: string; type: string; notNull: boolean; primaryKey: boolean; defaultValue: string | null }`
    - `SqlForeignKeyMeta`: `{ fromColumn: string; toTable: string; toColumn: string }`
    - `SqlTableSchemaMeta`: `{ name: string; columns: SqlTableColumnMeta[]; foreignKeys: SqlForeignKeyMeta[]; rowCount: number }`
    - `SqlQueryResultTable`: `{ statementSql: string; columns: string[]; rows: Array<Array<string | number | null>>; totalRowCount: number; truncated: boolean }`
    - `SqlExecutionResult`: `{ ok: boolean; statements: SqlQueryResultTable[]; lastResult: SqlQueryResultTable | null; queryPlan: string[]; schemaSnapshot: SqlTableSchemaMeta[]; durationMs: number; timedOut?: boolean; error?: string }`
- **Penyimpanan Lokal (`src/utils/storage.ts` & `src/context/LabContext.tsx`):**
  - `ProgressStoreV3Schema`: tetap menerima kunci `rest-api:*` dan `sql:*` di `completedItems`, serta `trackRanks['rest-api']` dan `trackRanks['sql']` (`6` tingkat sama: `Pendatang` → `Penjelajah` → `Perakit` → `Penguji` → `Penjaga` → `Arsitek` berdasarkan jumlah bab tuntas di track tersebut, `0..6` bab dipetakan ke `0, >=1, >=2, >=3, >=5, 6/6` bab untuk Track 2).
  - Pisahkan `sessionStorage` trail misi SQL per item (`massbim_lab_sql_trail_v1:<itemCode>`) agar state database SQLite per misi bersih dan terisolasi dari misi lain maupun SQL Sandbox.

### D2. Web Worker `sql.js`, Keamanan CSP & Timeout `2.000 ms` (`public/_headers`, `src/engine/sqlWorker.ts`, `src/engine/sqlRunner.ts`)
- **`public/_headers`:**
  - Perbarui direktif `script-src` pada header `Content-Security-Policy`:
    - Dari: `script-src 'self' https://giscus.app https://static.cloudflareinsights.com;`
    - Menjadi: `script-src 'self' 'wasm-unsafe-eval' https://giscus.app https://static.cloudflareinsights.com;`
  - Pertahankan tidak adanya `COOP`/`COEP` sehingga Giscus tetap bekerja mulus.
- **`src/engine/sqlWorker.ts` (Web Worker):**
  - Memuat `initSqlJs({ locateFile: () => '/wasm/sql-wasm.wasm' })` satu kali per worker lifecycle dan menyimpan instance DB sementara per pesan atau per sesi runner.
  - Protokol pesan Worker terstruktur (`id`, `type: 'run'`, `setupSql`, `userSql`, `inspectPlan?: boolean`, `inspectTables?: string[]`):
    1. Selalu membangun `new SQL.Database()` baru dari `setupSql` (atau memelihara state sesi Sandbox/misi lalu melakukan `exec` deterministik — catatan desain: untuk *misi* agar setiap `trail` deterministik atau resetable, Worker mengeksekusi `setupSql` + riwayat step atau memelihara DB sesi aktif dengan fungsi `reset` eksplisit; pendekatan *memelihara DB sesi + snapshot replayable* membuat transaksi `BEGIN`/`COMMIT` dan *multi-step DML* terasa cepat tanpa re-seed ribuan baris, sedangkan `reset` membangun ulang dari `setupSql`!).
    2. Mengaktifkan `PRAGMA foreign_keys = ON;` pada setiap database baru agar pelanggaran `FOREIGN KEY` benar-benar terdeteksi.
    3. Memecah/menjalankan query via `db.exec(userSql)` (menangkap error SQLite dan mengubahnya menjadi pesan bantu yang ramah bila ada kesalahan umum seperti `no such table` / `ambiguous column` / `FOREIGN KEY constraint failed`).
    4. Memangkas tampilan `rows` setiap statement pada batas maksimal `200` baris (`truncated = totalRowCount > 200`).
    5. Jika `inspectPlan === true`, menjalankan `EXPLAIN QUERY PLAN <lastSelectOrDmlStatement>` secara terpisah di `try/catch` untuk mengumpulkan baris rencana query (`SCAN` vs `SEARCH ... USING INDEX`).
    6. Mengekstrak `schemaSnapshot` dari `sqlite_master` + `PRAGMA table_info(...)` + `PRAGMA foreign_key_list(...)` (kecuali tabel internal `sqlite_*`).
- **`src/engine/sqlRunner.ts`:**
  - Pembungkus berbasis `Promise` di sisi UI yang memegang instance `Worker` dan memasang `setTimeout(..., 2000)`:
    - Bila timer `2.000 ms` habis sebelum worker membalas: memanggil `worker.terminate()`, mereset referensi worker agar pemanggilan berikutnya membuat Worker baru yang bersih, dan mengembalikan `{ ok: false, timedOut: true, error: 'Eksekusi query melewati batas waktu 2 detik. Periksa kondisi JOIN, WHERE, atau batas LIMIT pada recursive CTE kamu.', ... }`.
  - Juga menyediakan fungsi murni sinkron/Node-compatible `executeSqlInMemory(SQL, setupSql, userSql, options)` (berbagi logika inti `src/engine/sqlCore.ts`) sehingga **Vitest** dapat menguji seluruh 18 misi SQL dan penilai tanpa bergantung pada DOM `Worker`!

### D3. Skema Misi SQL JSON & Penilai *Result-Set* / State (`src/data/sqlMissionSchema.ts`, `src/engine/sqlGrader.ts`)
- **Struktur `SqlMissionDefinitionSchema` (`src/data/sqlMissionSchema.ts`, Zod `.strict()`):**
  - `trackSlug: z.literal('sql')`
  - `itemCode`, `slug`, `chapterNumber` (`2..6`), `chapterTitle`, `orderInChapter`, `type: 'mission'`, `helpTier` (`'quick-fill' | 'socratic' | 'openapi'` atau `'sql-spec'`)
  - `title`, `subtitle`, `durationMinutes`, `xp` (`10 | 20 | 30`), `domainTag`
  - `scenario`, `learningObjectives`, `schemaSummary` (daftar tabel & tujuan ringkas)
  - `setupSql: string` (DDL + seed rows deterministik)
  - `initialSql: string` (query awal yang belum memenuhi misi)
  - `referenceSql?: string` (query pembanding hasil untuk evaluasi otomatis bila misi menilai *result set*)
  - `hints?: [string, string, string]`
  - `checks: SqlMissionCheck[]`
  - `key: string[]` (array langkah SQL solusi sah; biasanya `1` query atau rangkaian `2–3` langkah untuk transaksi/indeks)
  - `shortcuts: Array<{ name: string; steps: string[] }>` (minimal 1 jalan pintas yang **wajib gagal**)
  - `productionTakeaway`, `relatedBlogSlug`, `glossaryTerms`
- **Katalog Pemeriksa Tetap (`src/engine/sqlGrader.ts`):**
  - Target & Operator tetap (tanpa fungsi eval/JS di JSON):
    1. `result.matchesReference`: membandingkan `lastResult` milik pengguna terhadap hasil eksekusi `referenceSql` pada `setupSql` yang sama, dengan parameter `ordered: boolean` (true = urutan baris wajib sama; false = baris diurutkan secara kanonikal terlebih dahulu), `strictColumns: boolean` (memeriksa nama/alias kolom cocok), dan normalisasi angka/string yang aman.
    2. `result.columns`: `equals` / `contains` / `notContains` / `lengthEquals`.
    3. `result.rowCount`: `equals` / `gt` / `gte` / `lt` / `lte`.
    4. `query.forbidsPattern` / `query.requiresPattern` (berbasis pencocokan aman bebas-komentar SQL — mis. menanggalkan komentar `--` dan `/* */` sebelum memeriksa `SELECT *` atau keberadaan klausa `JOIN` / `GROUP BY` / `HAVING` / `OVER (` / `BEGIN` / `CREATE INDEX` agar tidak tertipu komentar palsu!).
    5. `query.planContains` / `query.planNotContains`: memeriksa output `EXPLAIN QUERY PLAN` (mis. wajib berisi `USING INDEX` dan tidak mengandung `SCAN orders` pada Bab 5!).
    6. `db.tableCount` / `db.tableMatchesReference` / `db.indexExists`: setelah menjalankan langkah pengguna pada `setupSql` vs menjalankan `key` pada `setupSql`, membandingkan isi tabel target di database SQLite (memastikan `UPDATE`/`DELETE`/`INSERT` mengubah baris yang tepat **dan tidak merusak baris lain**).
    7. `execution.ok`: memastikan tidak ada error SQL maupun timeout.
- **Anti Jalan Pintas Bawaan:**
  - Misi `SELECT` yang melarang `SELECT *`: menyertakan shortcut `SELECT * FROM ...`.
  - Misi yang menuntut `JOIN` / `GROUP BY` / `CTE` / `Window Function` / `INDEX`: menyertakan shortcut hasil *hardcoded* (`SELECT 'Nasi Goreng' AS name, 150000 AS total`) atau *scan* tanpa indeks yang langsung tertangkap oleh `query` / `planContains` / `matchesReference`.
  - Misi DML (`UPDATE`/`DELETE`): menyertakan shortcut `UPDATE ... SET ...` tanpa `WHERE` yang tertangkap oleh `db.tableMatchesReference` karena baris lain ikut berubah!

### D4. Kurikulum Track 2: 6 Bab · 22 Langkah (`src/data/sqlCurriculum.ts`, `content/sql/missions/*.json`)
- **Bab 1 — Fondasi Data Relasional (`4` Fondasi Visual `sql-bab1-01..04`, `10 XP` tiap langkah, Kawasan: *Gudang Skema*):**
  1. `sql-bab1-01`: Anatomi Tabel, Baris, Kolom & Tipe Data (`INTEGER`, `TEXT`, `REAL`)
  2. `sql-bab1-02`: `PRIMARY KEY`, `FOREIGN KEY` & Relasi `1:N`
  3. `sql-bab1-03`: Nilai `NULL` vs Kosong & Logika 3-Nilai (`IS NULL`, `COALESCE`)
  4. `sql-bab1-04`: Urutan Logis Eksekusi SQL (`FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`)
- **Bab 2 — Mengambil & Menyaring Data (`4` Misi `sql-misi-2.1..2.4`, `10 XP`, Kawasan: *Pasar Kueri*):**
  - `sql-misi-2.1`: Proyeksi Kolom & Alias (`SELECT col AS ...`, tolak `SELECT *`)
  - `sql-misi-2.2`: Filter `WHERE`, `AND`/`OR`, `IN`, dan `BETWEEN` (katalog produk POS)
  - `sql-misi-2.3`: Pencarian `LIKE`, `IS NULL` & `COALESCE` (pelanggan & catatan pengiriman)
  - `sql-misi-2.4`: `ORDER BY` Multi-Kolom & Paginasi `LIMIT` / `OFFSET`
- **Bab 3 — Agregasi & Pengelompokan (`3` Misi `sql-misi-3.1..3.3`, `20 XP`, Kawasan: *Lumbung Rekap*):**
  - `sql-misi-3.1`: Ringkasan QRIS (`COUNT`, `SUM`, `AVG`, `ROUND`)
  - `sql-misi-3.2`: Pengelompokan `GROUP BY` per Metode Pembayaran / Kurir
  - `sql-misi-3.3`: Menyaring Kelompok dengan `HAVING` vs `WHERE`
- **Bab 4 — Relasi Multi-Tabel & CTE (`4` Misi `sql-misi-4.1..4.4`, `20 XP`, Kawasan: *Simpul Relasi*):**
  - `sql-misi-4.1`: `INNER JOIN` Pesanan & Pelanggan
  - `sql-misi-4.2`: `LEFT JOIN` Menemukan Pelanggan Tanpa Transaksi (`WHERE o.id IS NULL`)
  - `sql-misi-4.3`: Multi-Table `JOIN` 3 Tabel (`orders` → `order_items` → `products`)
  - `sql-misi-4.4`: *CTE* (`WITH ... AS`) & *Subquery* Perbandingan di Atas Rata-Rata
- **Bab 5 — Mutasi Aman, Transaksi & Indeks (`4` Misi `sql-misi-5.1..5.4`, `20–30 XP`, Kawasan: *Brankas Transaksi*):**
  - `sql-misi-5.1`: `INSERT` Terstruktur & `ON CONFLICT DO UPDATE` (`20 XP`)
  - `sql-misi-5.2`: `UPDATE` & `DELETE` Bersyarat yang Aman (`20 XP` — gagal bila baris lain ikut terubah)
  - `sql-misi-5.3`: Transaksi Atomik `BEGIN TRANSACTION` ... `COMMIT` / `ROLLBACK` (`30 XP`)
  - `sql-misi-5.4`: `CREATE INDEX` & Membaca `EXPLAIN QUERY PLAN` (`30 XP` — `SEARCH ... USING INDEX`)
- **Bab 6 — *Window Functions* & Capstone Audit Produksi (`3` Misi `sql-misi-6.1..6.3`, `30 XP`, Kawasan: *Menara Analitik*):**
  - `sql-misi-6.1`: *Window Function* (`ROW_NUMBER() OVER`, `SUM() OVER` *running total*)
  - `sql-misi-6.2`: *Capstone 1 — Rekonsiliasi Pembayaran QRIS* (`CTE` + `LEFT JOIN` + `HAVING` audit selisih)
  - `sql-misi-6.3`: *Capstone 2 — Optimasi & Perbaikan Data Logistik Resi* (perbaikan data aman + `CREATE INDEX` + laporan akhir)

### D5. Antarmuka SQL Workbench, Halaman Track 2 & SQL Sandbox
- **`src/components/lab/SqlWorkbench.tsx`:**
  - Layout responsif konsisten dengan `RequestWorkbench.tsx` (*split-pane* di desktop `>= 1280px`, *Mobile Tab Switcher* `<768px` `[1. Instruksi & Skema] | [2. Editor SQL] | [3. Hasil & Plan]`):
    - *Panel Kiri*: Skenario, tab ringkas **Instruksi & Checklist** vs **Schema Explorer** (daftar tabel, kolom, tipe, PK/FK, dan contoh klik cepat menyisipkan nama tabel/kolom), serta bantuan bertingkat (`Isi Contoh` atau `3-Level Socratic Hints`).
    - *Panel Kanan Atas*: Editor SQL monospace gelap (`JetBrains Mono`), tombol **Jalankan Query (`Ctrl + Enter`)**, tombol **Lihat Query Plan**, tombol **Reset Database Misi**, serta indikator shortcut keyboard.
    - *Panel Kanan Bawah*: Tabel hasil terformat (`tabular-nums`, penanda `NULL` halus berlabel teks `NULL`), jumlah baris + status pemotongan `>200` baris, durasi eksekusi (`ms`), tab **EXPLAIN QUERY PLAN**, serta pesan galat SQL ramah.
- **`src/components/lab/SqlFoundationLab.tsx`:**
  - Komponen interaktif khusus untuk 4 fondasi Bab 1 Track 2 (simulasi tipe data & relasi PK/FK, lab interaktif logika 3-nilai `NULL`, penyusun urutan eksekusi query SQL, dan *Concept Check* sebelum menandai selesai).
- **`src/pages/SqlTrackPage.tsx` (`/track/sql`), `src/pages/SqlMissionPage.tsx` (`/track/sql/mission/:missionSlug`), dan `src/pages/SandboxPage.tsx`:**
  - `src/App.tsx`: mendaftarkan `/track/sql` dan `/track/sql/mission/:missionSlug` dengan `React.lazy`.
  - `src/pages/SandboxPage.tsx`: menambah sakelar tab atas yang bersih antara **REST API Sandbox** dan **SQL Sandbox** (dimuat *lazy*, berisi `3` skema siap pakai: *UMKM POS*, *QRIS Payment*, *Logistik Resi*).
  - `src/components/layout/AppShell.tsx`, `src/pages/LandingPage.tsx`, `src/components/modals/CommandPalette.tsx`: menampilkan **Track 1 (REST API)** dan **Track 2 (SQL)** secara sejajar dan rapi tanpa kepadatan nav.
- **`src/data/glossary.ts` & `src/data/blogPosts.ts`:**
  - Menambahkan istilah glosarium SQL inti (`primary-key`, `foreign-key`, `join`, `cte`, `sql-index`, `window-function`, `acid-transaction`) serta minimal `1`–`2` artikel pendamping SQL di `/blog` (dengan tombol *"Coba Query Ini di SQL Lab"*).

---

## Verification & Testing Plan

- **Unit & Integration Tests (`tests/`):**
  1. `tests/sql-missions.data.test.ts`: memvalidasi seluruh `18` file JSON di `content/sql/missions/*.json` dengan `SqlMissionDefinitionSchema` (Zod `.strict()`), memastikan kelengkapan `22` item Track 2 (`4` fondasi + `18` misi), keunikan `itemCode`/`slug`, serta referensi `glossaryTerms` & `relatedBlogSlug`.
  2. `tests/sql-missions.grading.test.ts`: mengeksekusi engine `sql.js` nyata pada Node terhadap seluruh `18` misi SQL untuk memverifikasi 3 bukti wajib (`key` lulus 100%, `initialSql` gagal, dan **setiap `shortcuts` gagal**), termasuk uji kasus equivalensi *result set* (spasi/kapitalisasi berbeda tetap lulus) dan uji `EXPLAIN QUERY PLAN` + integritas DML.
  3. `tests/sql-runner-and-storage.test.ts`: menguji batas baris `200`, pesan error ramah saat sintaks salah / pelanggaran `FOREIGN KEY`, mekanisme pembatalan/timeout `2.000 ms`, serta kompatibilitas `ProgressStoreV3` gabungan progres `rest-api:*` dan `sql:*` + `trackRanks['sql']` terpisah dari `trackRanks['rest-api']`.
- **Verifikasi Build & Preview:**
  - `npm run lint`, `npm run build` (verifikasi chunk `sql.js` terpisah dari entry utama & `dist/wasm/sql-wasm.wasm` tersedia), dan `npm test`, diikuti pengecekan manual di preview AI Studio / `wrangler pages dev dist` pada `/track/sql`, `/track/sql/mission/sql-misi-2.1`, `/sandbox`, serta konfirmasi bahwa komentar Giscus di `/blog` dan konsol F12 bebas pelanggaran CSP.
