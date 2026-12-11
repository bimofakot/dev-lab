---
description: "Spesifikasi fitur 009: Track 2 — SQL & Database Lab (sql.js WASM di Web Worker, Penilaian Result-Set & State SQLite, Multi-Track Progres)"
---

# Feature Specification: Track 2 — SQL & Database Lab (`sql.js` WASM di Web Worker)

**Feature Branch**: `main` (fitur `009-track-2-sql-database-lab`)  
**Created**: 2026-12-11  
**Status**: Draft — siap ditinjau sebelum eksekusi (memulai **Rilis 3** Massbim Dev Lab)  
**Input**: Keputusan produk Massbim Dev Lab (`.specify/memory/constitution.md` v1.1.0, `catatan/serah-terima.md`, `catatan/PRD_v2.md`), arsitektur `002`–`008` (penilaian misi berbasis data JSON, XP `10/20/30`, pangkat per materi, lencana, sinkronisasi `trackSlug:itemCode`), serta riset standar web & pola lab SQL industri (`sql.js` WebAssembly di Web Worker tanpa `COOP`/`COEP`, CSP `'wasm-unsafe-eval'`, *Result-Set Equivalence Grading* ala SQLBolt/SQLZoo, dan `EXPLAIN QUERY PLAN` SQLite).

---

## Dasar Penetapan Keputusan dari Standar Internet & Industri

Berdasarkan riset kode nyata (`src/data/missionSchema.ts`, `src/engine/grader.ts`, `src/utils/storage.ts`, `public/_headers`) dan referensi standar terbuka:

1. **Eksekusi SQLite 100% Lokal via `sql.js` di Web Worker Tanpa `COOP`/`COEP`:**
   - `public/_headers` secara sadar tidak mengaktifkan `Cross-Origin-Opener-Policy` (`COOP`) maupun `Cross-Origin-Embedder-Policy` (`COEP`) agar widget komentar **Giscus** pada `/blog` tetap berjalan normal tanpa blokir lintas-origin. Karena `SharedArrayBuffer` tidak tersedia tanpa kedua header tersebut, **`sql.js`** (SQLite terkompilasi ke WebAssembly) yang dijalankan di dalam **Web Worker** terisolasi menjadi mesin paling tepat: tidak membutuhkan header khusus, tidak memakai *exclusive file lock* OPFS (`opfs-sahpool`) sehingga aman dibuka multi-tab, serta membuat salinan database deterministik di memori per misi yang dapat di-reset instan.
   - Seluruh eksekusi query SQL dibatasi **`timeout 2.000 ms`**. Jika pengguna mengeksekusi query berat atau *infinite recursive CTE* (`WITH RECURSIVE`), host langsung memanggil `worker.terminate()`, memulai ulang Worker bersih, dan mengembalikan galat ramah tanpa membekukan UI browser.
   - File `.wasm` (`sql-wasm.wasm`) dan paket `sql.js` dimuat **secara *on-demand*** hanya saat pengguna membuka rute SQL (`/track/sql*` atau `/sandbox/sql`), sehingga ukuran bundel awal Track 1 tidak bertambah.
2. **Keamanan CSP `'wasm-unsafe-eval'` (`public/_headers`):**
   - Kompilasi dan instansiasi modul WebAssembly oleh `sql.js` memerlukan direktif `'wasm-unsafe-eval'` pada `script-src` di `Content-Security-Policy` (didukung standar modern Chrome 97+, Firefox 102+, Safari 16+), tanpa membuka `'unsafe-eval'` yang membahayakan `eval()` JavaScript.
3. **Penilaian Jujur Berbasis *Result-Set Equivalence* & Keadaan Tabel (`constitution.md` Prinsip II):**
   - Seperti praktik platform lab SQL modern (SQLBolt/SQLZoo), satu hasil SQL yang benar dapat ditulis dengan berbagai variasi spasi, huruf kapital, atau alias gaya penulisan. Oleh sebab itu, penilai SQL (`sqlGrader.ts`) **tidak** mencocokkan string SQL mentah, melainkan:
     - Mengeksekusi `setupSql` deterministik + query pengguna vs *reference query* (`key`) di engine SQLite yang identik;
     - Membandingkan **struktur kolom** dan **himpunan baris hasil (`Result Set`)** secara ketat terhadap urutan bila misi mewajibkan `ORDER BY` (`ordered: true`), atau secara kanonikal bila urutan tidak disyaratkan (`ordered: false`);
     - Memeriksa **keadaan nyata tabel & indeks** pasca-DML/DDL (`INSERT`, `UPDATE`, `DELETE`, `CREATE INDEX`, `EXPLAIN QUERY PLAN`) agar query ceroboh (misalnya `UPDATE` tanpa `WHERE` yang mengubah baris lain) langsung gagal;
     - Memastikan setiap misi JSON (`content/sql/missions/*.json`) memiliki `key` yang lulus, `initialSql` yang gagal, dan minimal 1 `shortcuts` (seperti `SELECT *`, nilai hasil *hardcoded*, `CROSS JOIN` tanpa `ON`, atau `UPDATE` massal tanpa `WHERE`) yang **wajib gagal** di uji otomatis.
4. **Arsitektur Multi-Track Sejati (`trackSlug: 'sql'`):**
   - Menjadikan `TrackSlug = 'rest-api' | 'sql'` secara bersih di `src/types/lab.ts`, `src/utils/storage.ts`, dan katalog rute sehingga XP total tetap terakumulasi per akun sementara **pangkat Track 2** (`Pendatang` → `Arsitek` SQL) dihitung mandiri dari bab SQL yang tuntas (`constitution.md` Prinsip II).

---

## Cakupan Fitur 009 (Pembuka Rilis 3)

- **Masuk di Fitur `009`:**
  - Kurikulum **Track 2 — SQL & Database Lab** (**6 Bab · 22 Langkah**: `4` Fondasi Visual Bab 1 + `18` Misi Praktik JSON di `content/sql/missions/*.json`) memakai domain nyata Indonesia (*Warung Digital POS*, *Pembayaran QRIS*, *Logistik Resi*, *Antrean Klinik*).
  - Engine eksekusi SQLite WebAssembly (`sql.js`) di Web Worker dengan timeout `2.000 ms`, batas tampilan `200` baris, isolasi *trail* per misi di `sessionStorage`, dan pembaruan CSP `'wasm-unsafe-eval'` di `public/_headers`.
  - Penilai misi SQL berbasis data JSON murni (`src/data/sqlMissionSchema.ts`, `src/engine/sqlGrader.ts`, 0 fungsi JS/TS pada berkas misi) lengkap dengan dukungan `EXPLAIN QUERY PLAN` dan pemeriksaan keadaan tabel pasca-DML.
  - Antarmuka **SQL Query Workbench** (`Schema Explorer` interaktif tabel/kolom/FK, editor SQL, tabel hasil, tab `EXPLAIN QUERY PLAN`, riwayat eksekusi lokal, *3-Level Hints*, dan tombol *Reset Database Misi*), halaman `/track/sql`, `/track/sql/mission/:missionSlug`, serta tab **SQL Sandbox** pada `/sandbox`.
  - Pembaruan navigasi multi-track (`/`, `AppShell`, `CommandPalette` `Ctrl + K`), progres & pangkat independen `trackRanks['sql']` di `massbim_lab_v3`, serta integrasi opsional ke `syncMerge` (`006`) / *Spaced Repetition* (`008`) bila aktif.
- **Di luar cakupan `009` (fitur berikutnya di Rilis 3):**
  - Track 3 **Git & Terminal Workflow Lab**, `/studio` & alur kontributor PR eksternal ber-DCO penuh, mode kohort `/cohort/:code`, PWA offline cache untuk biner WASM (`vite-plugin-pwa`), serta `/admin`.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Belajar Fondasi Relasional & Peta Track 2 (`/track/sql`) (Priority: P1)

Sebagai pelajar yang sudah mengenal Track 1 (REST API) maupun pengguna baru, saya ingin menjelajahi peta kurikulum **Track 2: SQL & Database Lab** (`6` Bab · `22` Langkah) di `/track/sql` serta menyelesaikan `4` Fondasi Visual Bab 1 tanpa login terlebih dahulu, sambil melihat pangkat Track 2 terpisah dari Track 1.

**Why this priority**: Membuka jalur materi kedua yang paling dibutuhkan developer backend/fullstack sekaligus meletakkan arsitektur multi-track yang bersih di UI dan `massbim_lab_v3`.

**Independent Test**: Dapat diuji penuh lewat validasi struktur `TRACK_SQL_ITEMS` (`4` fondasi + `18` misi JSON = `22` langkah), render `/track/sql`, penyelesaian fondasi Bab 1, serta verifikasi bahwa `trackRanks['sql']` tidak menimpa `trackRanks['rest-api']`.

**Acceptance Scenarios**:
1. **Given** pengguna berada di halaman utama `/` atau `AppShell`, **When** memilih navigasi **Track 2 (SQL)** atau mencari lewat `Ctrl + K`, **Then** pengguna diarahkan ke `/track/sql` yang menampilkan `6` Bab (`4` Fondasi Visual + `18` Misi Praktik) beserta status progres dan pangkat khusus Track 2.
2. **Given** pengguna membuka Fondasi Bab 1 SQL (`/track/sql/mission/sql-bab1-01` s.d. `sql-bab1-04`), **When** menyelesaikan latihan visual/interaktif (anatomi tabel/tipe data, PK/FK, logika `NULL`, urutan eksekusi query SQL), **Then** progres dicatat di `massbim_lab_v3` dengan kunci `sql:sql-bab1-01` (`10 XP`), menambah total XP akun, memperbarui streak/target harian, dan tidak mengubah progres Track 1.

---

### User Story 2 — Praktik Query Nyata di SQL Workbench (`sql.js` Web Worker + Timeout `2.000 ms`) (Priority: P1)

Sebagai pelajar Track 2, saya ingin menulis dan menjalankan query SQL sungguhan langsung di browser terhadap database misi yang nyata, melihat skema tabel & relasi di *Schema Explorer*, memeriksa `EXPLAIN QUERY PLAN`, serta merasa aman jika tidak sengaja menulis query *infinite loop*.

**Why this priority**: Menjadi inti pengalaman *hands-on* Track 2 agar pelajar berlatih di mesin SQLite asli tanpa perlu instalasi PostgreSQL/MySQL/SQLite lokal.

**Independent Test**: Dapat diuji otomatis lewat `sqlRunner` (inisialisasi DB dari `setupSql`, eksekusi query valid, batas potong baris `200`, isolasi reset DB, dan pemutusan eksekusi saat melebihi `timeout 2.000 ms`).

**Acceptance Scenarios**:
1. **Given** pengguna membuka misi SQL Bab 2–6 (mis. `/track/sql/mission/sql-misi-2.1`), **When** pengguna mengetik query di editor SQL dan menekan **Jalankan Query** (`Ctrl + Enter`), **Then** query dijalankan di Web Worker `sql.js` secara non-blokir, menampilkan tabel hasil beserta jumlah baris dan durasi eksekusi (`ms`), serta daftar tabel/kolom di *Schema Explorer*.
2. **Given** pengguna mengeksekusi *infinite recursive CTE* (`WITH RECURSIVE ...`), **When** durasi melewati `2.000 ms`, **Then** Worker dihentikan otomatis (`terminate`), instance Worker baru dibuat agar halaman tetap responsif, dan tampil penjelasan ramah berbahasa Indonesia (*"kamu"*) tanpa `window.alert`.
3. **Given** pengguna menjalankan perintah DML (`INSERT`/`UPDATE`/`DELETE`) yang merusak isi tabel misi, **When** menekan **Reset Database Misi**, **Then** database kembali persis ke kondisi `setupSql` awal misi tersebut tanpa memengaruhi misi lain maupun Sandbox SQL.

---

### User Story 3 — Penilaian Misi SQL Berbasis Data JSON & Anti-Jalan Pintas (Priority: P1)

Sebagai pengelola lab dan pelajar, saya ingin setiap dari 18 misi SQL Bab 2–6 dinilai secara jujur dari hasil query, keadaan tabel setelah DML, atau rencana indeks `EXPLAIN QUERY PLAN`—bukan dari pencocokan string mentah atau jalan pintas *hardcode*—dan seluruh definisi misi berada dalam file JSON murni.

**Why this priority**: Memenuhi kewajiban `constitution.md` Prinsip II (penilaian jujur, misi sebagai data JSON murni tanpa kode `.ts`, dan tes 3 bukti wajib per misi).

**Independent Test**: Dapat diuji penuh di Vitest terhadap seluruh `18` misi JSON `content/sql/missions/*.json` (skema Zod `.strict()`, `key` lulus, `initialSql` gagal, dan seluruh `shortcuts` gagal).

**Acceptance Scenarios**:
1. **Given** dua query berbeda secara penulisan spasi atau kapitalisasi huruf (`select id, nama from products` vs `SELECT id, nama FROM products`), **When** keduanya menghasilkan kolom dan *result set* yang setara sesuai kontrak misi, **Then** penilai `gradeSqlMission` meluluskan keduanya.
2. **Given** misi mewajibkan `ORDER BY` (`ordered: true`) atau melarang `SELECT *` atau mewajibkan penggunaan indeks (`EXPLAIN QUERY PLAN` berisi `SEARCH ... USING INDEX`), **When** pengguna mencoba jalan pintas (mengembalikan hasil benar tetapi tanpa urutan yang diminta, memakai `SELECT *`, menimpa baris lain pada `UPDATE` tanpa `WHERE`, atau *hardcode* `SELECT 450000 AS total`), **Then** penilai menggagalkan check terkait dengan umpan balik diagnostik yang jelas.
3. **Given** pelajar menuntaskan misi dengan bantuan *Isi Contoh* vs mandiri vs percobaan pertama, **When** kelulusan disimpan, **Then** aturan XP `10/20/30`, bonus `+5`, dan separuh XP untuk *Isi Contoh* diterapkan secara konsisten seperti Track 1.

---

### User Story 4 — SQL Free Sandbox Multi-Skema & Integrasi Multi-Track (Priority: P2)

Sebagai pelajar atau praktisi yang ingin bereksperimen bebas di luar skenario misi, saya ingin mencoba berbagai query `SELECT`, `JOIN`, `CTE`, hingga `CREATE INDEX` di **SQL Sandbox** dengan pilihan skema (*UMKM POS*, *QRIS Payment*, *Logistik Resi*) dan tetap bisa mengekspor/impor progres lintas Track 1 & Track 2 dalam satu berkas `massbim_lab_v3`.

**Why this priority**: Melengkapi pengalaman eksplorasi seperti Sandbox REST API di Track 1 dan memastikan portabilitas cadangan JSON lokal tetap utuh.

**Independent Test**: Dapat diuji lewat tes validasi `ProgressStoreV3Schema` (gabungan `rest-api:*` dan `sql:*` dalam `completedItems`, `trackRanks['rest-api']` + `trackRanks['sql']`) dan uji inisialisasi 3 skema SQL Sandbox.

**Acceptance Scenarios**:
1. **Given** pengguna membuka `/sandbox` dan memilih mode **SQL Sandbox**, **When** berpindah antara skema *UMKM POS*, *QRIS Payment*, dan *Logistik Resi*, **Then** database `sql.js` lokal diinisialisasi sesuai skema pilihan, mendukung multi-statement untuk DDL/query bebas, dan menyediakan tombol **Reset Database**.
2. **Given** pengguna memiliki progres di `rest-api` dan `sql` pada `massbim_lab_v3`, **When** mengekspor JSON cadangan dan mengimpornya kembali, **Then** seluruh penyelesaian dan pangkat kedua track terbaca utuh serta pangkat Track 1 dan Track 2 tidak saling tertukar.

---

### Edge Cases

- Pengguna berada pada jaringan lambat atau gagal memuat `/wasm/sql-wasm.wasm`: tampilkan status pemuatan yang jelas dan pesan gagal muat ramah beserta tombol **Coba Muat Ulang Engine SQL**, tanpa merusak halaman Track 1 maupun Blog.
- Pengguna mengirim editor SQL kosong atau hanya komentar (`-- komentar saja`): tampilkan umpan balik sopan agar menuliskan minimal satu pernyataan SQL valid, tanpa menandai gagal percobaan pertama yang tidak adil bila belum ada eksekusi SQL valid.
- Pengguna menulis beberapa statement sekaligus (misalnya `UPDATE products ...; SELECT * FROM products;`): eksekusi berurutan dalam satu transaksi/batch di database misi, catat *result set* dari statement terakhir (serta seluruh hasil per statement bila diperlukan untuk inspeksi `checks` DML + `SELECT`), dan lindungi state awal jika eksekusi terhenti karena error sintaks di tengah (`ROLLBACK` otomatis bila belum di-commit eksplisit pada misi transaksi).
- Cadangan `massbim_lab_v3` versi lama (`001`–`008`) yang hanya memiliki progres `rest-api:*`: tetap lolos validasi Zod dan otomatis menganggap progres `sql` berawal dari `0` (`Pendatang`).
- Jalur `/track/sql/mission/:unknownSlug`: menampilkan halaman status sopan dengan tautan kembali ke `/track/sql`.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001 (Ekspansi Multi-Track di Tipe & Penyimpanan `massbim_lab_v3`):**
  - `src/types/lab.ts` MUST memperluas `TrackSlug` menjadi `'rest-api' | 'sql'` dan mendukung item kurikulum Track 2 (`SqlFoundationKind` & `SqlMissionDefinition`).
  - `src/utils/storage.ts` MUST memperluas validasi `ProgressStoreV3Schema` agar menerima kunci item `sql:*` dan `trackRanks['sql']` secara penuh sambil menjaga kompatibilitas mundur 100% terhadap cadangan `001`–`008`.
- **FR-002 (Engine `sql.js` di Web Worker + Timeout `2.000 ms` + CSP):**
  - `package.json` MUST menambahkan `sql.js` (beserta `@types/sql.js`) dengan alasan tertulis di `plan.md`, serta menyalin aset biner resmi `sql-wasm.wasm` ke `public/wasm/sql-wasm.wasm` tanpa mengubah blok terlindungi di `vite.config.ts`.
  - `public/_headers` MUST menambahkan `'wasm-unsafe-eval'` pada `script-src` di `Content-Security-Policy` tanpa menambahkan `'unsafe-eval'`, dan **tanpa** menambah `COOP`/`COEP` agar Giscus tetap berjalan.
  - `src/engine/sqlWorker.ts` dan `src/engine/sqlRunner.ts` MUST mengeksekusi SQL di Web Worker terisolasi dengan batas **`timeout 2.000 ms`** (`worker.terminate()` + auto-respawn saat timeout), membatasi baris tampilan UI maksimal `200` baris per hasil query, mengekstrak metadata skema (`PRAGMA table_info`, `PRAGMA foreign_key_list`, `sqlite_master`) untuk *Schema Explorer*, dan menjalankan `EXPLAIN QUERY PLAN` bila diminta.
- **FR-003 (Skema Misi JSON Track 2 & Penilai Berbasis Data Murni):**
  - `src/data/sqlMissionSchema.ts` MUST memvalidasi definisi misi JSON di `content/sql/missions/*.json` dengan Zod `.strict()` (**0 fungsi evaluasi JS/TS**).
  - `src/engine/sqlGrader.ts` MUST menyediakan katalog target tetap (`result.columns`, `result.rowCount`, `result.matchesReference`, `result.containsRow`, `query.planContains`, `query.forbidsSelectStar`, `query.requiresClause`, `db.tableRows`, `db.tableCount`, `db.indexExists`, `db.errorAbsent`) beserta operator tetap untuk menilai hasil query dan keadaan tabel pasca-DML secara deterministik.
  - Setiap misi SQL (`content/sql/missions/*.json`) MUST memiliki `setupSql`, `referenceSql` (atau `key` query solusi), `initialSql`, `checks`, dan minimal `1` `shortcuts` yang harus gagal.
- **FR-004 (Kurikulum Track 2: 6 Bab · 22 Langkah):**
  - `src/data/sqlCurriculum.ts` & `content/sql/missions/*.json` MUST menyediakan:
    - **Bab 1 — Anatomi Tabel Relasional & Model Data** (`4` Fondasi Visual `sql-bab1-01..04`, masing-masing `10 XP`);
    - **Bab 2 — `SELECT`, `WHERE`, `ORDER BY`, `LIMIT`** (`4` Misi `sql-misi-2.1..2.4`, masing-masing `10 XP`);
    - **Bab 3 — Agregasi, `GROUP BY` & `HAVING`** (`3` Misi `sql-misi-3.1..3.3`, masing-masing `20 XP`);
    - **Bab 4 — `JOIN` & `Subquery` / `CTE`** (`4` Misi `sql-misi-4.1..4.4`, masing-masing `20 XP`);
    - **Bab 5 — Mutasi Aman (`INSERT`/`UPDATE`/`DELETE`), Transaksi & `INDEX`** (`4` Misi `sql-misi-5.1..5.4`, `20–30 XP`);
    - **Bab 6 — *Window Functions* & Capstone Audit Produksi** (`3` Misi `sql-misi-6.1..6.3`, masing-masing `30 XP`).
- **FR-005 (SQL Query Workbench, Halaman Track 2 & SQL Sandbox):**
  - `src/components/lab/SqlWorkbench.tsx` MUST menyediakan editor SQL (`Ctrl + Enter` untuk jalankan), *Schema Explorer* (tabel, tipe kolom, PK/FK), panel tabel hasil, tab `EXPLAIN QUERY PLAN`, *Assertion Checklist*, *Isi Contoh* / *3-Level Hints* (sesuai `helpTier`), serta tombol **Reset Database Misi**.
  - `src/pages/SqlTrackPage.tsx` (`/track/sql`), `src/pages/SqlMissionPage.tsx` (`/track/sql/mission/:missionSlug`), dan mode **SQL Sandbox** di `src/pages/SandboxPage.tsx` MUST dimuat via `React.lazy` agar biner `sql.js` tidak dimuat pada halaman Track 1 maupun `/blog`.
  - `src/components/layout/AppShell.tsx`, `src/pages/LandingPage.tsx`, dan `src/components/modals/CommandPalette.tsx` (`Ctrl + K`) MUST menyertakan akses ke **Track 2 (SQL)** serta indeks pencarian 22 langkah SQL.
- **FR-006 (Integrasi Lintas Fitur `004`–`008` yang Aman):**
  - Mengikuti aturan XP `10/20/30`, bonus `+5` percobaan pertama, separuh XP *Isi Contoh*, dan pangkat per materi `trackRanks['sql']` (`004`).
  - Memakai sapaan `"kamu"`, tema adaptif Daylight/Midnight, target harian, serta lencana/suasana Kodepolis tanpa mengaburkan istilah teknis SQL (`005`).
  - Jika kode backend/sertifikat/review (`006`–`008`) sudah aktif di codebase, daftar `itemCode` resmi pada server sync, sertifikat `trackSlug: 'sql'`, dan `reviewQuestions` / kartu *Asah Ingatan* dapat menerima item `'sql:*'` secara konsisten; jika belum aktif, fitur `009` tetap berjalan penuh 100% di browser.
- **FR-007 (Aksesibilitas, Bahasa & Keamanan):**
  - Mematuhi WCAG 2.1 AA (kontras `>= 4,5:1`, dukungan keyboard, `aria-live="polite"` saat hasil query masuk, *Mobile Tab Switcher* `<768px`), tanpa `window.alert`/`window.confirm`, dan seluruh skrip query/error menggunakan bahasa Indonesia sapaan `"kamu"` + istilah standar SQL.

### Key Entities

- **SqlMissionDefinition**: Definisi misi SQL JSON tervalidasi Zod (`trackSlug: 'sql'`, `setupSql`, `initialSql`, `checks`, `key`, `shortcuts`, `helpTier`, `xp`, `schemaSummary`).
- **SqlExecutionResult**: Output eksekusi `sqlRunner` (`statements`, `columns`, `rows`, `totalRowCount`, `truncated`, `queryPlan`, `durationMs`, `timedOut`, `error`, `schemaSnapshot`).
- **SqlCheck & SqlAssertionResult**: Kontrak pemeriksa hasil query, rencana indeks `EXPLAIN QUERY PLAN`, dan keadaan tabel SQLite pasca-DML.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Seluruh `22` langkah Track 2 (`4` fondasi + `18` misi JSON) tervalidasi Zod `.strict()`; seluruh `18` misi SQL lulus 3 bukti otomatis di Vitest (`key` lulus, `initialSql` gagal, seluruh `shortcuts` gagal).
- **SC-002**: Query pengguna di SQL Workbench dieksekusi di dalam Web Worker `sql.js` terisolasi, *infinite recursive CTE* terhenti otomatis pada `<= 2.000 ms` dan Worker pulih kembali tanpa membekukan UI.
- **SC-003**: Pemuatan bundel halaman `/` dan `/track/rest-api` tidak menyertakan kode `sql.js` WASM (*code-split* `React.lazy` + Worker terpisah), dan `public/_headers` mengizinkan `'wasm-unsafe-eval'` tanpa `'unsafe-eval'` maupun `COOP`/`COEP`.
- **SC-004**: Progres `rest-api` dan `sql` berdampingan aman di `massbim_lab_v3` (ekspor/impor JSON & cadangan versi lama tetap kompatibel; `trackRanks['sql']` terpisah dari `trackRanks['rest-api']`).
- **SC-005**: `npm run lint`, `npm run build`, dan seluruh `npm test` lulus penuh; `vite.config.ts` (blok terlindungi), `metadata.json`, dan skrip `dev` di `package.json` tetap utuh.
