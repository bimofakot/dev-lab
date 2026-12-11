---
description: "Spesifikasi fitur 010: Track 3 — Git & Terminal Workflow Lab (Simulasi DAG & Tiga Area Git di Browser, Penilaian Berbasis State/Graf, dan Git Workbench Visual)"
---

# Feature Specification: Track 3 — Git & Terminal Workflow Lab

**Feature Branch**: `main` (fitur `010-track-3-git-workflow-lab`)  
**Created**: 2026-12-11  
**Status**: Draft — siap ditinjau sebelum eksekusi (melanjutkan **Rilis 3** setelah `009` Track 2 SQL)  
**Input**: Keputusan produk Massbim Dev Lab (`.specify/memory/constitution.md` v1.1.0, `catatan/serah-terima.md`, `catatan/PRD_v2.md`), arsitektur multi-track `009` (`TrackSlug`, `trackRanks`, `massbim_lab_v3`, pola misi JSON murni), serta riset standar & pola lab industri (*Pro Git* "Reset Demystified" & Three Trees, Git 2.23+ `switch`/`restore`, *Learn Git Branching* DAG isomorphism grading, *Oh My Git!* / *Inter-Git* Three-Trees live visualization, dan alur **DCO** `git commit -s`).

---

## Dasar Penetapan Keputusan dari Standar Internet & Industri

Berdasarkan riset kode nyata (`src/types/lab.ts`, `src/utils/storage.ts`, `specs/009-track-2-sql-database-lab/`) dan referensi standar terbuka:

1. **Mesin Simulasi Git *In-Memory* Deterministik (Three Trees + Commit DAG) Ketimbang `isomorphic-git` + `LightningFS`:**
   - Hasil riset arsitektur browser menunjukkan bahwa `isomorphic-git` + `LightningFS` dirancang untuk persistensi repo file nyata di IndexedDB (membawa beban bundel/serialisasi dan keterbatasan simulasi *reflog*, *interactive* operasi riwayat, serta reset instan).
   - Sebaliknya, pola *Learn Git Branching* dan *Inter-Git* memakai **mesin Git deterministik di memori** yang memodelkan secara presisi:
     1. **Three Trees (*Pro Git*):** *Working Tree*, *Staging Area (Index)*, dan *Repository* (objek *commit* imutabel, *tree snapshot* berkas, *parent edges*, *branch refs*, `HEAD` *attached/detached*, *stash stack*, dan *reflog*);
     2. **Remote Simulasi Lokal (`origin/*`):** State terpisah untuk `origin` di memori agar `git fetch`, `git pull`, `git push`, serta kasus konflik *non-fast-forward* dan bahaya menimpa riwayat shared branch dapat dipraktikkan **100% di browser tanpa panggilan jaringan keluar** (`constitution.md` Prinsip I — *Anti-SSRF*);
     3. **0 Dependensi Baru & 0 Perubahan `vite.config.ts`:** Berjalan instan sebagai TypeScript murni tanpa biner WASM maupun IndexedDB, siap di-reset dalam hitungan milidetik per misi, dan tetap di-code-split via `React.lazy` pada rute `/track/git*`.
2. **Standar Perintah Modern Git 2.23+ (`git switch` & `git restore`) + *Reset Demystified* (*Pro Git*):**
   - Kurikulum mengajarkan pemisahan peran modern sesuai dokumentasi resmi Git: `git switch` / `git switch -c` untuk perpindahan & pembuatan branch, `git restore` / `git restore --staged` untuk pemulihan file & *unstage*, sekaligus tetap mengenalkan padanan klasik (`git checkout`) agar pelajar siap di lingkungan kerja nyata.
   - Materi pembatalan perubahan membedakan secara tegas antara **`git reset` (`--soft`, `--mixed`, `--hard`)** (menggeser pointer lokal / menulis ulang riwayat privat) dan **`git revert`** (aman untuk branch bersama `origin/main` karena membuat *commit* kebalikan baru tanpa merusak riwayat rekan tim).
3. **Penilaian Jujur Berbasis *State & Graph Equivalence* (`constitution.md` Prinsip II):**
   - Mengikuti pola *Learn Git Branching* & *Oh My Git!*, penilai `gitGrader.ts` **tidak** mencocokkan teks terminal secara kaku, melainkan memeriksa **keadaan nyata repositori & grafik DAG** pasca-eksekusi:
     - Posisi pointer branch (`main`, `feat/...`, `origin/main`), status `HEAD` (*attached* vs *detached*), struktur *parent* commit (1 parent linier vs 2 parent *merge commit*), keterjangkauan commit (*reachability*), serta isi *Working Tree*, *Staging Area*, *Commit HEAD*, dan ketiadaan *conflict markers* (`<<<<<<<`, `=======`, `>>>>>>>`).
   - Setiap misi JSON (`content/git/missions/*.json`) memiliki `initialRepo`, daftar `checks` tetap, solusi `key`, serta minimal 1 `shortcuts` (seperti `git add .` yang membocorkan `.env`, `git reset --hard` yang menghilangkan perubahan lokal pada misi `--soft`, `git reset` pada branch bersama yang seharusnya `git revert`, atau menyisakan marker konflik) yang **wajib gagal** di uji otomatis.
4. **Menjembatani Alur Kontributor DCO (`git commit -s`):**
   - Karena Massbim Dev Lab merencanakan jalur kontributor berbasis PR + **Developer Certificate of Origin (DCO)** (`Signed-off-by:`), Bab 2 menyertakan praktik nyata `.gitignore` + `git commit -s` sebagai bekal langsung sebelum pengguna berkontribusi di ekosistem open-source.

---

## Cakupan Fitur 010 (Rilis 3 — Track 3)

- **Masuk di Fitur `010`:**
  - Kurikulum **Track 3 — Git & Terminal Workflow Lab** (**6 Bab · 22 Langkah**: `4` Fondasi Visual Bab 1 + `18` Misi Praktik JSON di `content/git/missions/*.json`) dengan studi kasus ekosistem developer Indonesia (*Kasir Warung POS*, *Payment QRIS*, *Logistik Resi*, *Antrean Klinik*).
  - Engine simulasi Git deterministik murni TypeScript (`src/engine/gitCore.ts`, `src/engine/gitParser.ts`, `src/engine/gitRunner.ts`) yang mendukung *Three Trees*, *Commit DAG*, *3-way merge & conflict markers*, *rebase*, *cherry-pick*, *reset* (`--soft`/`--mixed`/`--hard`), *revert*, *stash*, *reflog*, `.gitignore`, *DCO Sign-off* (`-s`), dan *remote* `origin` simulasi lokal.
  - Skema misi JSON murni (`src/data/gitMissionSchema.ts`, Zod `.strict()`, 0 fungsi JS/TS) + penilai state/DAG (`src/engine/gitGrader.ts`) + isolasi `sessionStorage` per misi (`massbim_lab_git_trail_v1:<itemCode>`).
  - Antarmuka **Git Workbench** (`GitWorkbench.tsx`): terminal emulator interaktif (*history* `↑/↓`, *autocomplete* `Tab`), editor konflik & inspektur *Three Trees* (*Working Tree*, *Staging Area*, *Committed*), visualisasi **SVG Commit DAG** *real-time*, *Assertion Checklist*, *Isi Contoh* / *3-Level Hints*, dan tombol **Reset Repo Misi**.
  - Halaman **Fondasi Bab 1** (`GitFoundationLab.tsx`), `/track/git` (`GitTrackPage.tsx`), `/track/git/mission/:missionSlug` (`GitMissionPage.tsx`), mode **Git Sandbox** di `/sandbox`, pembaruan navigasi multi-track (`AppShell`, `LandingPage`, `CommandPalette` `Ctrl + K`), serta pangkat mandiri `trackRanks['git']` di `massbim_lab_v3`.
- **Di luar cakupan `010` (fitur berikutnya):**
  - Shell **Linux CLI** umum di luar perintah Git/file dasar misi (*belum diputuskan* per `serah-terima.md`), `/studio` kontributor & CI validasi DCO (`011`), PWA offline cache (`vite-plugin-pwa`), `/cohort/:code`, dan `/admin`.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Belajar Fondasi Three Trees & Peta Track 3 (`/track/git`) (Priority: P1)

Sebagai pelajar, saya ingin membuka peta kurikulum **Track 3: Git & Terminal Workflow Lab** (`6` Bab · `22` Langkah) di `/track/git` dan menyelesaikan `4` Fondasi Visual Bab 1 tanpa login terlebih dahulu, sambil melihat pangkat Track 3 terpisah dari Track 1 dan Track 2.

**Why this priority**: Membangun model mental *Working Tree*, *Staging Area*, *Commit DAG*, dan pointer `HEAD` sebelum pelajar menyentuh perintah terminal agar tidak sekadar menghafal mantra perintah.

**Independent Test**: Dapat diuji otomatis lewat validasi `TRACK_GIT_ITEMS` (`4` fondasi + `18` misi JSON = `22` langkah), render `/track/git`, penyelesaian fondasi Bab 1 (`git:git-bab1-01..04`), dan verifikasi isolasi `trackRanks['git']`.

**Acceptance Scenarios**:
1. **Given** pengguna berada di `/` atau `AppShell` atau membuka `Ctrl + K`, **When** memilih **Track 3: Git**, **Then** pengguna diarahkan ke `/track/git` yang menampilkan `6` Bab (`4` Fondasi Visual + `18` Misi Praktik) beserta status progres dan pangkat mandiri Track 3.
2. **Given** pengguna membuka Fondasi Bab 1 Git (`/track/git/mission/git-bab1-01` s.d. `git-bab1-04`), **When** menyelesaikan simulasi interaktif *Three Trees*, *Commit DAG*, *Attached vs Detached HEAD*, dan *Switch/Restore/Remote*, **Then** progres dicatat dengan kunci `git:git-bab1-01` (`10 XP`), menambah total XP akun tanpa memengaruhi pangkat Track 1 maupun Track 2.

---

### User Story 2 — Praktik Terminal Git, Visualisasi DAG & Penyelesaian Konflik di Git Workbench (Priority: P1)

Sebagai pelajar Track 3, saya ingin menjalankan perintah Git nyata di emulator terminal yang langsung memperbarui visualisasi **Commit DAG** dan panel **Working Tree / Staging Area** secara *live*, serta dapat menyunting file saat terjadi *merge conflict* langsung di browser.

**Why this priority**: Visualisasi *live* antara perintah CLI, *Three Trees*, dan *Commit DAG* adalah inti efektivitas lab Git interaktif (*Learn Git Branching* / *Inter-Git*).

**Independent Test**: Dapat diuji otomatis lewat `gitCore` & `gitRunner` (eksekusi rangkaian perintah `add`, `commit`, `switch`, `merge` *3-way*, deteksi & resolusi *conflict markers*, `rebase`, `cherry-pick`, `reset`, `revert`, `stash`, `reflog`, `fetch`/`pull`/`push`, dan `reset` repo misi).

**Acceptance Scenarios**:
1. **Given** pengguna membuka misi Git Bab 2–6 (mis. `/track/git/mission/git-misi-3.4`), **When** pengguna mengetik perintah di terminal (mis. `git merge feat/qris`) dan menekan `Enter`, **Then** engine Git memproses perubahan *in-memory*, memperbarui grafik **SVG Commit DAG** dan panel **Working Tree / Staging Area** seketika, serta mengumumkan ringkasan hasil via `aria-live="polite"`.
2. **Given** `git merge` memicu konflik pada berkas (mis. `config.ts`), **When** panel **Editor Konflik** terbuka menampilkan marker `<<<<<<< HEAD` / `=======` / `>>>>>>>`, **Then** pengguna dapat menyunting isi berkas hingga bersih dari marker, menyimpannya ke *Working Tree*, lalu mengetik `git add config.ts` dan `git commit -m "..."` untuk menuntaskan *merge commit* ber-2 parent.
3. **Given** pengguna salah menjalankan `git reset --hard` atau mengacaukan state cabang misi, **When** menekan **Reset Repo Misi**, **Then** seluruh *Working Tree*, *Staging Area*, *Commit DAG*, *reflog*, dan *remote* simulasi kembali ke `initialRepo` misi tersebut tanpa memengaruhi misi lain maupun Git Sandbox.

---

### User Story 3 — Penilaian Misi Git Berbasis State & DAG Anti-Jalan Pintas (Priority: P1)

Sebagai pengelola lab dan pelajar, saya ingin setiap dari 18 misi Git Bab 2–6 dinilai dari keadaan nyata *Three Trees*, struktur *Commit DAG*, metadata commit (seperti trailer DCO `Signed-off-by:`), dan *remote* simulasi—bukan dari pencocokan teks perintah tunggal—dan didefinisikan sebagai JSON murni.

**Why this priority**: Memenuhi `constitution.md` Prinsip II (penilaian jujur berbasis hasil & jejak nyata, misi sebagai data JSON murni, dan tes 3 bukti wajib per misi).

**Independent Test**: Dapat diuji penuh di Vitest terhadap seluruh `18` misi JSON `content/git/missions/*.json` (skema Zod `.strict()`, `key` lulus, `initialRepo` gagal, dan seluruh `shortcuts` gagal).

**Acceptance Scenarios**:
1. **Given** pelajar menyelesaikan misi dengan variasi gaya perintah sah (mis. `git switch -c feat/ongkir` vs `git checkout -b feat/ongkir` pada misi cabang, atau `git commit -m "pesan"` vs menambahkan `-s`), **When** struktur *DAG*, *Working Tree*, dan *Staging Area* memenuhi kontrak misi, **Then** `gradeGitMission` meluluskan keduanya.
2. **Given** misi melarang kebocoran `.env` (misi `2.1`/`2.4`), mewajibkan *Working Tree* utuh (`reset --soft` pada misi `5.2`), atau melarang menulis ulang riwayat shared branch (wajib `git revert` pada misi `5.3`), **When** pengguna mencoba jalan pintas (`git add .`, `git reset --hard`, `git reset HEAD~1` di shared branch, atau `git commit` tanpa menghapus marker konflik), **Then** penilai menggagalkan check terkait dengan umpan balik diagnostik berbahasa Indonesia (*"kamu"*).
3. **Given** pelajar menuntaskan misi memakai *Isi Contoh* vs mandiri vs percobaan pertama, **When** kelulusan dicatat, **Then** aturan XP `10/20/30`, bonus `+5`, dan separuh XP *Isi Contoh* bekerja konsisten dengan Track 1 & Track 2.

---

### User Story 4 — Git Free Sandbox & Integrasi Multi-Track (Priority: P2)

Sebagai pelajar atau praktisi yang ingin bereksperimen bebas di luar skenario misi, saya ingin mencoba berbagai alur cabang, konflik, *rebase*, dan simulasi *remote* di **Git Sandbox** pada `/sandbox`, serta tetap mengekspor/impor progres lintas Track dalam satu berkas `massbim_lab_v3`.

**Why this priority**: Menyediakan ruang eksperimen bebas seperti REST API Sandbox dan SQL Sandbox sekaligus menjaga portabilitas cadangan JSON lokal.

**Independent Test**: Dapat diuji lewat tes inisialisasi skenario preset Git Sandbox (*Clean Feature Branch*, *Divergent Merge Conflict*, *Shared Remote History*) dan tes `ProgressStoreV3Schema` untuk kombinasi `rest-api:*`, `sql:*`, dan `git:*`.

**Acceptance Scenarios**:
1. **Given** pengguna membuka `/sandbox` dan memilih tab **Git Sandbox**, **When** memilih salah satu skenario awal dan menjalankan perintah Git atau simulasi edit file (`touch` / `write` / editor UI), **Then** grafik **Commit DAG** dan *Three Trees* bergerak *real-time* dan dapat di-reset kapan saja.
2. **Given** pengguna memiliki progres `rest-api:*`, `sql:*`, dan `git:*` di `massbim_lab_v3`, **When** mengekspor dan mengimpor ulang cadangan JSON, **Then** seluruh capaian dan pangkat masing-masing track terbaca utuh tanpa saling menimpa.

---

### Edge Cases

- Pengguna mengetik perintah di luar whitelist terminal lab (mis. `curl`, `rm -rf /`, `sudo`, atau flag Git yang belum didukung): simulator tidak pernah memanggil jaringan atau mengeksekusi JS berbahaya (`eval`), melainkan menampilkan daftar perintah & flag Git yang didukung di misi secara ramah (*"kamu"*).
- Pengguna mengetik tanda kutip pesan commit yang belum ditutup atau input kosong: parser terminal mengembalikan pesan kesalahan sintaks yang jelas tanpa merusak state repositori saat ini.
- Pengguna memicu `git rebase` atau `git cherry-pick` yang menimbulkan konflik di tengah proses: state mencatat `inProgress: 'rebase' | 'cherry-pick' | 'merge'` dengan daftar berkas berkonflik sehingga pengguna bisa menyelesaikan konflik lalu melanjutkan (`git rebase --continue` / `git merge` commit / `--abort`).
- Pengguna membuka `/track/git/mission/:unknownSlug`: menampilkan halaman status sopan dengan tautan kembali ke `/track/git`.
- Cadangan `massbim_lab_v3` versi lama (sebelum Fitur `010`): tetap lolos validasi Zod dan memulai pangkat `trackRanks['git']` dari tingkat `0` (`Pendatang`).

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001 (Ekspansi Multi-Track & Penyimpanan `massbim_lab_v3`):**
  - `src/types/lab.ts` MUST mendukung `'git'` pada `TrackSlug` (bersama `'rest-api'` dan `'sql'`, serta kompatibel walau `009` belum dieksekusi), beserta tipe `GitFoundationKind`, `GitRepoState`, `GitCommandResult`, `GitMissionDefinition`, dan `GitMissionCheck`.
  - `src/utils/storage.ts` dan `src/context/LabContext.tsx` MUST menerima kunci `git:*` pada `completedItems` dan `trackRanks['git']` (`6` tingkat `Pendatang` → `Arsitek` berdasarkan `6` bab Track 3) sambil menjaga kompatibilitas mundur 100% terhadap cadangan JSON sebelumnya.
- **FR-002 (Engine Simulasi Git *In-Memory* Deterministik & Parser Aman):**
  - `src/engine/gitParser.ts` MUST mem-parsing baris perintah terminal aman (dukungan kutip tunggal/ganda, subperintah Git, argumen & flag, serta utilitas file simulasi terisolasi `ls`, `cat`, `touch`, `edit` / `write`, `clear`, `help`) tanpa `eval` maupun pemanggilan jaringan (*Anti-SSRF* 100%) dan membersihkan properti berbahaya (`__proto__`, `constructor`, `prototype`).
  - `src/engine/gitCore.ts` dan `src/engine/gitRunner.ts` MUST memodelkan secara deterministik:
    - *Working Tree*, *Staging Area*, `.gitignore` matcher, *Commit Objects* (`id` deterministik pendek ala `C0..Cn` + hash 7-karakter, `message`, `parents[]`, `tree`, `author`, `signoff?`), *Branches*, `HEAD` (*attached* / *detached*), *Stash stack*, *Reflog entries*, *In-progress state* (`merge` / `rebase` / `cherry-pick` + `conflicts`), serta *Simulated Remote* (`origin` refs & commits);
    - Operasi: `init`, `status`, `add` (termasuk `-A` / `.` dan file spesifik), `restore` (`--staged`, file), `commit` (`-m`, `--amend`, `-s` / `--signoff`), `log` (`--oneline`, `--graph`), `diff` (`--staged`), `branch` (`-d`, `-D`, `-f`), `switch` (`-c`), `checkout` (`-b`, commit hash / `HEAD~N`), `merge` (`--no-ff`, `--abort`, *fast-forward*, *3-way merge*, deteksi *conflict markers*), `rebase` (`--continue`, `--abort`), `cherry-pick` (`--continue`, `--abort`), `reset` (`--soft`, `--mixed`, `--hard`, `HEAD~N`), `revert`, `stash` (`push`, `pop`, `list`), `reflog`, `fetch`, `pull` (`--rebase`), dan `push` (`-u`, `--force-with-lease`).
    - Isolasi riwayat langkah per misi di `sessionStorage` (`massbim_lab_git_trail_v1:<itemCode>`).
- **FR-003 (Skema Misi Git JSON & Penilai Berbasis State/Graf):**
  - `src/data/gitMissionSchema.ts` MUST memvalidasi definisi misi JSON di `content/git/missions/*.json` dengan Zod `.strict()` (**0 fungsi evaluasi JS/TS**).
  - `src/engine/gitGrader.ts` MUST menyediakan katalog target tetap berbasis state dan DAG:
    - `dag.branchExists` / `dag.branchPointsTo` / `dag.branchParentCount` / `dag.headAttached` / `dag.headBranch` / `dag.headPointsToCommitMessage` / `dag.commitCountGte` / `dag.reachableCommitWithMessage` / `dag.isLinearBranch` / `dag.noInProgressOperation`;
    - `workingTree.fileEquals` / `workingTree.fileContains` / `workingTree.fileAbsent` / `workingTree.noConflictMarkers` / `workingTree.isClean`;
    - `staging.isEmpty` / `staging.containsFile` / `staging.excludesFile`;
    - `repo.fileEqualsAtHead` / `repo.fileAbsentAtHead` / `repo.headCommitHasDco` / `repo.headCommitMessageContains`;
    - `remote.branchExists` / `remote.branchMatchesLocal` / `remote.preservesAncestor`;
    - `history.usedCommand` / `history.forbidsCommand`.
  - Setiap misi (`content/git/missions/*.json`) MUST memiliki `initialRepo`, `checks`, `key` (array perintah/aksi edit file solusi), dan minimal `1` `shortcuts` yang **wajib gagal** pada uji otomatis.
- **FR-004 (Kurikulum Track 3: 6 Bab · 22 Langkah):**
  - `src/data/gitCurriculum.ts` & `content/git/missions/*.json` MUST menyediakan:
    - **Bab 1 — Fondasi Konsep Git & Tiga Area** (`4` Fondasi Visual `git-bab1-01..04`, `10 XP`);
    - **Bab 2 — Siklus Dasar: Status, Stage, Commit & DCO** (`4` Misi `git-misi-2.1..2.4`, `10 XP`);
    - **Bab 3 — Branching, Merging & Merge Conflict** (`4` Misi `git-misi-3.1..3.4`, `20 XP`);
    - **Bab 4 — Menulis Ulang Riwayat Lokal (`amend`, `rebase`, `cherry-pick`)** (`3` Misi `git-misi-4.1..4.3`, `20 XP`);
    - **Bab 5 — Pemulihan Aman (`stash`, `reset` vs `revert`, `reflog`)** (`4` Misi `git-misi-5.1..5.4`, `20–30 XP`);
    - **Bab 6 — Remote Workflow & Capstone Insiden Git** (`3` Misi `git-misi-6.1..6.3`, `30 XP`).
- **FR-005 (Git Workbench Visual, Halaman Track 3 & Git Sandbox):**
  - `src/components/lab/GitWorkbench.tsx` MUST menyediakan terminal interaktif (`Enter` jalankan, `↑`/`↓` riwayat, `Tab` lengkapi perintah), panel file *Working Tree* + **Editor Konflik** inline, **Visualisasi SVG Commit DAG** interaktif, indikator *Staging Area* & `remote origin`, *Assertion Checklist*, *Isi Contoh* / *3-Level Hints*, dan tombol **Reset Repo Misi**.
  - `src/pages/GitTrackPage.tsx` (`/track/git`), `src/pages/GitMissionPage.tsx` (`/track/git/mission/:missionSlug`), dan tab **Git Sandbox** di `src/pages/SandboxPage.tsx` MUST dimuat via `React.lazy`.
  - `src/components/layout/AppShell.tsx`, `src/pages/LandingPage.tsx`, dan `src/components/modals/CommandPalette.tsx` (`Ctrl + K`) MUST menyertakan akses **Track 3: Git** dan indeks pencarian 22 langkah Git.
- **FR-006 (Integrasi Lintas Fitur `004`–`009` & Aksesibilitas):**
  - Selaras dengan XP `10/20/30` + `+5`, separuh XP *Isi Contoh*, pangkat per track `trackRanks['git']`, sapaan `"kamu"`, tema adaptif Daylight/Midnight, WCAG 2.1 AA (`>= 4,5:1`, `prefers-reduced-motion`, `aria-live="polite"`, *Mobile Tab Switcher* `<768px`, nol `window.alert`/`window.confirm`), serta siap menyambung ke `006`–`008` apabila backend aktif.

### Key Entities

- **GitRepoState**: Keadaan lengkap repositori simulasi per misi (`workingTree`, `staging`, `commits`, `branches`, `head`, `stash`, `reflog`, `inProgress`, `remoteOrigin`, `commandLog`).
- **GitAction**: Aksi diskret di workbench/key (`{ kind: 'command', command: string } | { kind: 'writeFile', path: string, content: string }`), memungkinkan `key` dan `shortcuts` memodelkan baik perintah terminal maupun penyuntingan file konflik secara deterministik.
- **GitMissionDefinition**: Definisi misi Git JSON tervalidasi Zod (`trackSlug: 'git'`, `initialRepo`, `checks`, `key`, `shortcuts`, `helpTier`, `xp`).

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Seluruh `22` langkah Track 3 (`4` fondasi + `18` misi JSON) tervalidasi Zod `.strict()`; seluruh `18` misi Git lulus 3 bukti otomatis di Vitest (`key` lulus, `initialRepo` gagal, seluruh `shortcuts` gagal).
- **SC-002**: Penilaian berbasis state & graf DAG memverifikasi kebenaran struktural (variasi perintah sah lulus, jalan pintas seperti `git add .` membocorkan `.env`, `git reset --hard` saat harus `--soft`, atau `git reset` pada branch bersama gagal).
- **SC-003**: Visualisasi **SVG Commit DAG**, *Three Trees*, dan **Editor Konflik** responsif pada desktop, laptop, dan mobile (`<768px`), tetap beroperasi 100% di browser tanpa `fetch()` keluar maupun dependensi baru.
- **SC-004**: `massbim_lab_v3` menyimpan dan memulihkan progres `git:*` dan `trackRanks['git']` secara aman berdampingan dengan track lain (`rest-api`, `sql`) tanpa memutus kompatibilitas cadangan lama.
- **SC-005**: `npm run lint`, `npm run build`, dan seluruh `npm test` lulus penuh; `vite.config.ts`, `metadata.json`, dan skrip `dev` di `package.json` tidak berubah.
