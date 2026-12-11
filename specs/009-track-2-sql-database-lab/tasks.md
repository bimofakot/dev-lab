---
description: "Daftar tugas fitur 009: Track 2 — SQL & Database Lab (sql.js WASM di Web Worker, Penilaian Berbasis Data, SQL Workbench & Sandbox)"
---

# Tasks: Track 2 — SQL & Database Lab (`sql.js` WASM di Web Worker)

**Input**: `specs/009-track-2-sql-database-lab/spec.md`, `specs/009-track-2-sql-database-lab/plan.md`, `.specify/memory/constitution.md` v1.1.0, dan `catatan/serah-terima.md`.  
**Prasyarat & Kemandirian**:
- Dapat dikerjakan setelah Fitur `003` (atau setelah `004`–`005` agar langsung menyatu dengan XP `10/20/30`, pangkat `trackRanks`, streak, dan tema Kodepolis).
- **Phase 6** bersifat opsional/sinkronisasi lanjutan hanya apabila backend `006`–`008` sudah aktif di codebase.

**Tests**: Wajib (`constitution.md` Prinsip I, II, V — validasi Zod `.strict()` untuk seluruh 18 JSON misi SQL, 3 bukti uji `key` lulus / `initialSql` gagal / `shortcuts` gagal di `sql.js` nyata, uji timeout `2.000 ms` & batas `200` baris, serta pemisahan `trackRanks['sql']` vs `trackRanks['rest-api']`).

## Format dan Cara Pakai

- Format: `- [ ] T0xx [P?] [Story] Deskripsi`
- **[P]**: boleh dikerjakan bersamaan (file berbeda, tidak saling bergantung).
- Pemilik dapat memerintah **per tugas** (`"kerjakan tugas T001"`) atau **per fase** (`"kerjakan Phase 1"`).
- Setiap fase ditutup dengan `npm run lint`, `npm run build`, dan `npm test`, lalu laporan daftar file yang diubah serta cara pengecekannya.

---

## Phase 1: Dependensi `sql.js`, CSP `'wasm-unsafe-eval'` & Fondasi Multi-Track (US1, US2, US4)

**Goal**: Paket `sql.js` terpasang aman, aset `.wasm` tersedia statis di `public/wasm/`, CSP mengizinkan WASM tanpa `'unsafe-eval'` dan tanpa `COOP`/`COEP`, serta tipe dan penyimpanan `massbim_lab_v3` mendukung `trackSlug: 'sql'`.

- [ ] T001 [US2] Pasang paket `sql.js` (`dependencies`) dan `@types/sql.js` (`devDependencies`), salin `node_modules/sql.js/dist/sql-wasm.wasm` ke `public/wasm/sql-wasm.wasm`, dan perbarui `public/_headers` untuk menambahkan `'wasm-unsafe-eval'` pada `script-src` di `Content-Security-Policy` (`plan.md` D2). *(Pastikan blok terlindungi di `vite.config.ts`, `metadata.json`, dan skrip `dev` di `package.json` tetap utuh.)*
- [ ] T002 [P] [US1][US4] Perbarui `src/types/lab.ts` (`plan.md` D1):
  - Tambah `TrackSlug = 'rest-api' | 'sql'`, tipe `SqlFoundationKind`, `SqlMissionDefinition`, `SqlTableSchemaMeta`, `SqlQueryResultTable`, `SqlExecutionResult`, serta tipe `SqlMissionCheck` & `SqlAssertionResult`.
- [ ] T003 [P] [US1][US4] Perbarui `src/utils/storage.ts` dan `src/context/LabContext.tsx` (`plan.md` D1):
  - Pastikan `ProgressStoreV3Schema`, `trackRanks['sql']` (`6` jenjang berdasarkan `6` bab Track 2), dan metode helper konteks mendukung penyimpanan progres `sql:*` berdampingan aman dengan `rest-api:*` tanpa merusak cadangan `massbim_lab_v3` lama.

**Checkpoint Phase 1**: `npm run lint`, `npm run build`, dan `npm test` lulus; aset `dist/wasm/sql-wasm.wasm` ikut ter-build.

---

## Phase 2: Engine Web Worker `sql.js` (Timeout `2.000 ms`) & Penilai SQL Berbasis Data (US2, US3)

**Goal**: Query SQL berjalan di Web Worker terisolasi dengan timeout `2.000 ms`, batas tampilan `200` baris, ekstraksi metadata skema + `EXPLAIN QUERY PLAN`, skema misi JSON Zod `.strict()`, dan penilai *Result-Set Equivalence* + state tabel SQLite.

- [ ] T004 [US2] Buat `src/engine/sqlCore.ts`, `src/engine/sqlWorker.ts`, dan `src/engine/sqlRunner.ts` (`plan.md` D2):
  - `sqlCore.ts`: fungsi eksekusi murni terhadap instance `SQL.Database` (`PRAGMA foreign_keys = ON`, eksekusi `setupSql` + `userSql`, pemangkasan tampilan `200` baris, ekstraksi `schemaSnapshot` via `sqlite_master`/`PRAGMA table_info`/`PRAGMA foreign_key_list`, `EXPLAIN QUERY PLAN`, serta penerjemah error SQLite ramah berbahasa Indonesia *"kamu"*).
  - `sqlWorker.ts`: Web Worker yang memuat `initSqlJs({ locateFile: () => '/wasm/sql-wasm.wasm' })` dan melayani `run` / `reset`.
  - `sqlRunner.ts`: pembungkus `Promise` dengan **`timeout 2.000 ms`** yang memanggil `worker.terminate()` dan otomatis mengganti worker baru saat timeout, plus helper trail per misi di `sessionStorage` (`massbim_lab_sql_trail_v1:<itemCode>`).
- [ ] T005 [P] [US3] Buat `src/data/sqlMissionSchema.ts` (`plan.md` D3):
  - Definisikan `SqlMissionDefinitionSchema` (Zod `.strict()`) untuk misi SQL (`setupSql`, `initialSql`, `referenceSql`, `checks`, `key`, `shortcuts`, `schemaSummary`, `xp`, `helpTier`) beserta validator referensi internal `check.id` / `after` tanpa fungsi kode JS/TS.
- [ ] T006 [US3] Buat `src/engine/sqlGrader.ts` (`plan.md` D3):
  - Implementasikan penilai deterministik berbasis katalog target tetap: `result.matchesReference` (`ordered` vs kanonikal, cek nama/alias kolom), `result.columns`, `result.rowCount`, `query.forbidsPattern` / `query.requiresPattern` (setelah mengupas komentar `--` dan `/* */`), `query.planContains` / `query.planNotContains`, `db.tableMatchesReference`, `db.tableCount`, `db.indexExists`, dan `execution.ok`.

**Checkpoint Phase 2**: `npm run lint`, `npm run build`, dan `npm test` lulus; engine eksekusi + grader SQL siap menerima konten misi.

---

## Phase 3: Konten Kurikulum Track 2 — 6 Bab · 22 Langkah & Skema SQL Sandbox (US1, US3, US4)

**Goal**: Seluruh `4` Fondasi Visual Bab 1, `18` Misi JSON Bab 2–6 (`content/sql/missions/*.json`), `3` skema SQL Sandbox, serta glosarium & artikel pendamping SQL lengkap dan tervalidasi.

- [ ] T007 [US1] Buat `src/data/sqlCurriculum.ts` dan `src/data/sqlSandboxSchemas.ts` (`plan.md` D4, D5):
  - Definisikan `4` Fondasi Visual Bab 1 (`sql-bab1-01..04`, `10 XP` tiap langkah), metadata `6` Bab Track 2 (termasuk suasana kawasan Kodepolis bila `005` aktif), pemuat otomatis `content/sql/missions/*.json` via `import.meta.glob`, serta `3` skema **SQL Sandbox** (*UMKM POS*, *QRIS Payment*, *Logistik Resi*).
- [ ] T008 [P] [US3] Buat misi JSON Bab 2 & Bab 3 (`content/sql/missions/sql-misi-2.1.json` s.d. `sql-misi-2.4.json` bernilai `10 XP` dan `sql-misi-3.1.json` s.d. `sql-misi-3.3.json` bernilai `20 XP`):
  - Mencakup proyeksi kolom/alias (anti `SELECT *`), filter `WHERE`/`IN`/`BETWEEN`, `LIKE`/`NULL`/`COALESCE`, `ORDER BY` + `LIMIT`/`OFFSET`, agregasi QRIS, `GROUP BY`, dan `HAVING`—masing-masing dengan `key`, `initialSql`, dan `shortcuts`.
- [ ] T009 [P] [US3] Buat misi JSON Bab 4 (`content/sql/missions/sql-misi-4.1.json` s.d. `sql-misi-4.4.json`, masing-masing `20 XP`):
  - Mencakup `INNER JOIN`, `LEFT JOIN` menemukan data tanpa pasangan, `JOIN` 3 tabel, serta *CTE* (`WITH ... AS`) & *Subquery*—lengkap dengan anti-shortcut terhadap *hardcoded result* dan *Cartesian join*.
- [ ] T010 [P] [US3] Buat misi JSON Bab 5 & Bab 6 (`content/sql/missions/sql-misi-5.1.json` s.d. `sql-misi-5.4.json` bernilai `20–30 XP`, serta `sql-misi-6.1.json` s.d. `sql-misi-6.3.json` bernilai `30 XP`):
  - Mencakup `INSERT` + `ON CONFLICT`, `UPDATE`/`DELETE` bersyarat aman (memeriksa integritas seluruh tabel), transaksi `BEGIN`/`COMMIT`/`ROLLBACK`, `CREATE INDEX` + `EXPLAIN QUERY PLAN` (`SEARCH USING INDEX`), *Window Functions* (`ROW_NUMBER() OVER`, `SUM() OVER`), serta 2 misi *Capstone Audit Produksi*.
- [ ] T011 [P] [US1] Perbarui `src/data/glossary.ts` dan `src/data/blogPosts.ts` (`plan.md` D5):
  - Tambah istilah glosarium SQL inti (`primary-key`, `foreign-key`, `join`, `cte`, `sql-index`, `window-function`, `acid-transaction`) serta minimal `1`–`2` artikel SQL pendamping dengan tombol *"Coba Query Ini di SQL Lab"*.

**Checkpoint Phase 3**: `npm run lint`, `npm run build`, dan `npm test` lulus; seluruh 22 langkah Track 2 siap pakai.

---

## Phase 4: Antarmuka SQL Workbench, Halaman Track 2, SQL Sandbox & Navigasi Multi-Track (US1, US2, US4)

**Goal**: Pelajar dapat membuka `/track/sql`, belajar Fondasi Bab 1, mengerjakan Misi Bab 2–6 di `SqlWorkbench`, bereksperimen di SQL Sandbox, dan menemukan semua materi lewat `Ctrl + K` tanpa memuat biner WASM pada halaman Track 1.

- [ ] T012 [P] [US1] Buat `src/components/lab/SqlFoundationLab.tsx` (`plan.md` D5):
  - Komponen interaktif untuk 4 fondasi Bab 1 Track 2 (`sql-bab1-01..04`): eksplorasi tabel/tipe data, diagram relasi PK/FK, lab interaktif logika 3-nilai `NULL`, penyusun urutan logis query SQL, dan verifikasi pemahaman sebelum menandai selesai.
- [ ] T013 [P] [US2] Buat `src/components/lab/SqlWorkbench.tsx` (`plan.md` D5):
  - Antarmuka *split-pane* (desktop) dan *Mobile Tab Switcher* (`<768px`) berisi: narasi kasus, *Schema Explorer* (tabel, kolom, tipe, PK/FK + klik sisip nama), *Assertion Checklist*, bantuan bertingkat (`Isi Contoh` / `3-Level Socratic Hints`), editor SQL (`Ctrl + Enter`), tabel hasil (`tabular-nums`, badge `NULL`, batas `200` baris), tab `EXPLAIN QUERY PLAN`, status timeout/error ramah, dan tombol **Reset Database Misi**.
- [ ] T014 [US1][US2] Buat `src/pages/SqlTrackPage.tsx` (`/track/sql`) dan `src/pages/SqlMissionPage.tsx` (`/track/sql/mission/:missionSlug`), serta daftarkan rute `React.lazy` di `src/App.tsx` (`plan.md` D5).
- [ ] T015 [P] [US4] Perbarui `src/pages/SandboxPage.tsx` (`plan.md` D5):
  - Tambah pemilih mode **REST API Sandbox** | **SQL Sandbox** (lazy-loaded), dengan 3 skema siap pakai (*UMKM POS*, *QRIS Payment*, *Logistik Resi*) dan tombol **Reset Database**.
- [ ] T016 [P] [US1][US4] Perbarui `src/components/layout/AppShell.tsx`, `src/pages/LandingPage.tsx`, dan `src/components/modals/CommandPalette.tsx` (`plan.md` D5):
  - Tambah tautan **Track 2: SQL** di navigasi & halaman depan (menampilkan ringkasan Track 1 & Track 2 + pangkat masing-masing), serta indeks pencarian `Ctrl + K` untuk seluruh 22 langkah SQL dan artikel baru.

**Checkpoint Phase 4**: `npm run lint`, `npm run build`, dan `npm test` lulus; verifikasi bundle hasil build memisahkan chunk `sql.js` dari entry utama.

---

## Phase 5: Suite Tes Otomatis `009`, Sinkronisasi Dokumen & Verifikasi Preview (US1..US4)

**Goal**: Seluruh skema JSON, 18 misi SQL (`key` / `initialSql` / `shortcuts`), timeout `2.000 ms`, dan multi-track storage lulus uji Vitest serta dokumentasi proyek sinkron.

- [ ] T017 [P] [US1][US3] Buat `tests/sql-missions.data.test.ts` (`plan.md` Verification):
  - Uji validasi Zod `.strict()` pada ke-18 JSON misi SQL, verifikasi `22` langkah Track 2 (`6` bab, `4` fondasi + `18` misi), keunikan `itemCode`/`slug`, serta keutuhan `glossaryTerms` & `relatedBlogSlug`.
- [ ] T018 [P] [US3] Buat `tests/sql-missions.grading.test.ts` (`plan.md` Verification):
  - Jalankan `sql.js` nyata pada Node untuk seluruh 18 misi SQL: buktikan `key` lulus 100%, `initialSql` gagal, seluruh `shortcuts` gagal, serta uji kesetaraan *result set* berbeda spasi/kapitalisasi dan `EXPLAIN QUERY PLAN` / integritas DML.
- [ ] T019 [P] [US2][US4] Buat `tests/sql-runner-and-storage.test.ts` (`plan.md` Verification):
  - Uji batas potong `200` baris, penanganan pelanggaran `FOREIGN KEY` / error sintaks ramah, perilaku pembatalan timeout `2.000 ms`, serta kompatibilitas `ProgressStoreV3` campuran `rest-api:*` + `sql:*` dan isolasi `trackRanks['sql']` vs `trackRanks['rest-api']`.
- [ ] T020 [US1..US4] Sinkronkan catatan Fitur `009` di `README.md`, `catatan/serah-terima.md`, `catatan/catatan-sinkronisasi.md`, dan `src/pages/SupportPages.tsx` (`ChangelogPage`), lalu jalankan `npm run lint`, `npm run build`, dan `npm test`.

---

## Phase 6: Integrasi Opsional Lintas Fitur `006`–`008` (Hanya Jika `006`–`008` Sudah Aktif di Repo)

**Goal**: Menyelaraskan daftar `itemCode` resmi server sync, sertifikat Track 2 (`MSB-R3-...`), dan *Spaced Repetition* bila Rilis 2 sudah aktif. *(Lewati atau kerjakan setelah `006`–`008` terpasang.)*

- [ ] T021 [Opsional] Perbarui daftar `itemCode` resmi di `server/` (`006`–`007`), dukung klaim sertifikat untuk `trackSlug: 'sql'` (`6/6` bab / seluruh langkah sesuai aturan ujian yang berlaku), tambah soal kilat `sql-bab1-01..04` di `src/data/reviewQuestions.ts` (`008`), serta lengkapi tes integrasinya.
- [ ] T022 [Pemilik] Verifikasi preview AI Studio / Cloudflare Pages Preview untuk `/track/sql`, `/track/sql/mission/sql-misi-2.1`, `/sandbox` (SQL mode), *infinite recursive CTE* timeout `2.000 ms`, dan konfirmasi konsol F12 bebas galat CSP di `/blog` (Giscus) maupun `/track/sql`; saat siap 🚀 Push ke `main` dan lanjutkan PR `main` → `production`.

**Checkpoint Phase 5/6**: Seluruh `SC-001` s.d. `SC-005` terpenuhi; **Track 2: SQL & Database Lab** siap rilis.

---

## Dependensi dan Urutan

- **Phase 1 (`T001` → `T003`, `T002`/`T003` paralel)** menyiapkan `sql.js`, CSP `'wasm-unsafe-eval'`, dan tipe multi-track.
- **Phase 2 (`T004` → `T006`, `T005` paralel)** membangun runner Web Worker + skema JSON + grader SQL murni.
- **Phase 3 (`T007` → `T011`, `T008`–`T011` paralel)** mengisi 22 langkah Track 2 + 3 skema SQL Sandbox + glosarium/blog.
- **Phase 4 (`T012`–`T016`, sebagian besar paralel)** menghadirkan `SqlFoundationLab`, `SqlWorkbench`, `/track/sql*`, SQL Sandbox, dan navigasi `Ctrl + K`.
- **Phase 5 (`T017`–`T019` paralel → `T020`)** memverifikasi seluruh misi, engine, storage, dan dokumen; **Phase 6** menyambungkan ke backend `006`–`008` bila aktif, ditutup `T022` oleh pemilik.
