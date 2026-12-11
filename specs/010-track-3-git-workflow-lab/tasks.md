---
description: "Daftar tugas fitur 010: Track 3 — Git & Terminal Workflow Lab (Mesin Three Trees & Commit DAG, Penilai Berbasis Graf, dan Git Workbench)"
---

# Tasks: Track 3 — Git & Terminal Workflow Lab

**Input**: `specs/010-track-3-git-workflow-lab/spec.md`, `specs/010-track-3-git-workflow-lab/plan.md`, `.specify/memory/constitution.md` v1.1.0, dan `catatan/serah-terima.md`.  
**Prasyarat & Kemandirian**:
- **0 dependensi baru** dan **0 ubahan `vite.config.ts` / `metadata.json` / `package.json` / `public/_headers`**.
- Dapat dikerjakan mandiri setelah `001`–`003` (atau sesudah `004`–`009` sehingga langsung memakai XP `10/20/30` +5, `trackRanks`, streak, dan tema Kodepolis).
- **Phase 6** bersifat opsional untuk penyelarasan dengan backend `006`–`008` apabila Rilis 2 sudah aktif.

**Tests**: Wajib (`constitution.md` Prinsip I, II, V — validasi Zod `.strict()` ke-18 JSON misi Git, 3 bukti uji `key` lulus / `initialRepo` gagal / seluruh `shortcuts` gagal, uji unit `gitCore` + `gitParser` anti-prototype-pollution, serta isolasi `trackRanks['git']` di `massbim_lab_v3`).

## Format dan Cara Pakai

- Format: `- [ ] T0xx [P?] [Story] Deskripsi`
- **[P]**: boleh dikerjakan bersamaan (file berbeda, tidak saling bergantung).
- Pemilik dapat memerintah **per tugas** (`"kerjakan tugas T001"`) atau **per fase** (`"kerjakan Phase 1"`).
- Setiap fase ditutup dengan `npm run lint`, `npm run build`, dan `npm test`, lalu laporan daftar file yang diubah serta cara pengecekannya.

---

## Phase 1: Tipe Git Multi-Track & Penyimpanan `massbim_lab_v3` (US1, US4)

**Goal**: Memperluas sistem tipe dan penyimpanan lokal agar mendukung `trackSlug: 'git'`, pangkat mandiri `trackRanks['git']`, dan struktur `GitRepoState` / `GitAction` secara kompatibel mundur.

- [ ] T001 [P] [US1][US4] Perbarui `src/types/lab.ts` (`plan.md` D1):
  - Perluas `TrackSlug` agar mencakup `'git'` (aman baik dengan maupun tanpa `'sql'` dari `009`), lalu tambah tipe `GitFoundationKind`, `GitCommitNode`, `GitInProgressState`, `GitRepoState`, `GitAction`, `GitExecutionResult`, `GitMissionCheck`, `GitAssertionResult`, dan `GitMissionDefinition`.
- [ ] T002 [P] [US1][US4] Perbarui `src/utils/storage.ts` dan `src/context/LabContext.tsx` (`plan.md` D1):
  - Pastikan `ProgressStoreV3Schema`, `trackRanks['git']` (`6` jenjang `Pendatang` → `Arsitek` berbasis `6` bab Track 3), dan helper konteks mendukung progres `git:*` berdampingan aman dengan `rest-api:*` / `sql:*` tanpa memutus kompatibilitas cadangan `massbim_lab_v3` lama.

**Checkpoint Phase 1**: `npm run lint`, `npm run build`, dan `npm test` lulus tanpa regresi pada Track 1.

---

## Phase 2: Engine Simulasi Git *In-Memory*, Parser Aman & Penilai Berbasis Graf (US2, US3)

**Goal**: Simulator Git deterministik TypeScript murni siap mengeksekusi operasi Three Trees, DAG, merge conflict, rebase, cherry-pick, reset/revert, stash, reflog, DCO, dan remote simulasi lokal, lengkap dengan skema JSON `.strict()` dan penilai graf/state.

- [ ] T003 [US2] Buat `src/engine/gitParser.ts` (`plan.md` D2):
  - Implementasikan tokenizer perintah shell aman (kutip tunggal/ganda, rantai perintah `&&`/`;`, validasi path tanpa `..` atau kunci `__proto__`/`constructor`/`prototype`), serta daftar bantuan perintah Git/utilitas simulasi (`ls`, `cat`, `touch`, `help`, `clear`).
- [ ] T004 [US2] Buat `src/engine/gitCore.ts` dan `src/engine/gitRunner.ts` (`plan.md` D2):
  - `gitCore.ts`: implementasikan mesin *Three Trees* & *Commit DAG* deterministik (`init`, `status`, `add`, `restore`, `commit` + `--amend` + `-s` DCO, `log`, `diff`, `branch`, `switch`, `checkout`, `merge` *fast-forward* & *3-way* + *conflict markers*, `rebase`, `cherry-pick`, `reset` `--soft`/`--mixed`/`--hard`, `revert`, `stash`, `reflog`, `.gitignore`, dan *remote* `origin` `fetch`/`pull`/`push`).
  - `gitRunner.ts`: fungsi murni `executeGitAction`, `replayGitActions`, helper `writeFile` untuk penyuntingan konflik, serta persistensi trail terisolasi di `sessionStorage` (`massbim_lab_git_trail_v1:<itemCode>`).
- [ ] T005 [P] [US3] Buat `src/data/gitMissionSchema.ts` (`plan.md` D3):
  - Definisikan `GitMissionDefinitionSchema` (Zod `.strict()`) untuk misi JSON (`initialRepo`, `checks`, `key`, `shortcuts`, `editableFiles`, `xp`, `helpTier`) beserta validator konsistensi `check.id` dan `after` tanpa kode JS/TS di JSON.
- [ ] T006 [US3] Buat `src/engine/gitGrader.ts` (`plan.md` D3):
  - Implementasikan penilai berbasis state & graf DAG (`dag.*`, `workingTree.*`, `staging.*`, `repo.*`, `remote.*`, `history.*`, dukungan `after`, dan pesan diagnostik berbahasa Indonesia *"kamu"*).

**Checkpoint Phase 2**: `npm run lint`, `npm run build`, dan `npm test` lulus; engine dan grader Git siap diuji dengan misi JSON.

---

## Phase 3: Konten Kurikulum Track 3 — 6 Bab · 22 Langkah & Skema Git Sandbox (US1, US3, US4)

**Goal**: Seluruh `4` Fondasi Visual Bab 1, `18` Misi JSON Bab 2–6 (`content/git/missions/*.json`), `3` skenario Git Sandbox, serta glosarium & artikel pendamping Git tersedia dan valid.

- [ ] T007 [US1][US4] Buat `src/data/gitCurriculum.ts` dan `src/data/gitSandboxPresets.ts` (`plan.md` D4, D5):
  - Definisikan `4` Fondasi Visual Bab 1 (`git-bab1-01..04`, `10 XP` tiap langkah), metadata `6` Bab Track 3 (termasuk suasana kawasan Kodepolis bila `005` aktif), pemuat `import.meta.glob` untuk `content/git/missions/*.json`, serta `3` skenario awal **Git Sandbox**.
- [ ] T008 [P] [US3] Buat misi JSON Bab 2 & Bab 3 (`content/git/missions/git-misi-2.1.json` s.d. `git-misi-2.4.json` bernilai `10 XP` dan `git-misi-3.1.json` s.d. `git-misi-3.4.json` bernilai `20 XP`):
  - Mencakup stage selektif (anti `git add .` membocorkan `.env`), commit & log, `git restore --staged` / `restore`, `.gitignore` + **DCO** `git commit -s`, `git switch -c`, *fast-forward merge*, *3-way merge*, dan resolusi *merge conflict* (`writeFile` + `add` + `commit`)—masing-masing dengan `initialRepo`, `key`, dan `shortcuts`.
- [ ] T009 [P] [US3] Buat misi JSON Bab 4 (`content/git/missions/git-misi-4.1.json` s.d. `git-misi-4.3.json`, masing-masing `20 XP`):
  - Mencakup `git commit --amend`, `git rebase main` (riwayat linier), dan `git cherry-pick` hotfix terarah—lengkap dengan anti-shortcut.
- [ ] T010 [P] [US3] Buat misi JSON Bab 5 & Bab 6 (`content/git/missions/git-misi-5.1.json` s.d. `git-misi-5.4.json` bernilai `20–30 XP`, serta `git-misi-6.1.json` s.d. `git-misi-6.3.json` bernilai `30 XP`):
  - Mencakup `git stash` / `pop`, `git reset --soft` vs `--hard`, `git revert` di branch bersama `origin/main` (tolak `git reset`), penyelamatan *Detached HEAD* via `reflog`, sinkronisasi `fetch`/`pull --rebase`/`push`, serta 2 misi *Capstone Insiden Git*.
- [ ] T011 [P] [US1] Perbarui `src/data/glossary.ts` dan `src/data/blogPosts.ts` (`plan.md` D5):
  - Tambah istilah glosarium Git inti (`working-tree`, `staging-area`, `commit-dag`, `detached-head`, `merge-conflict`, `rebase`, `git-revert`, `dco-signoff`) dan minimal `1`–`2` artikel panduan Git dengan tombol *"Coba di Git Lab"*.

**Checkpoint Phase 3**: `npm run lint`, `npm run build`, dan `npm test` lulus; seluruh 22 langkah Track 3 terpasang.

---

## Phase 4: Antarmuka Git Workbench, Visualisasi DAG, Halaman Track 3 & Git Sandbox (US1, US2, US4)

**Goal**: Pelajar dapat belajar Fondasi Bab 1 di `/track/git`, mengerjakan misi Bab 2–6 di terminal interaktif + grafik SVG DAG + editor konflik, bereksperimen di Git Sandbox, dan menavigasi dari landing/header/`Ctrl + K`.

- [ ] T012 [P] [US1] Buat `src/components/lab/GitFoundationLab.tsx` (`plan.md` D5):
  - Komponen interaktif untuk `4` Fondasi Bab 1 (`git-bab1-01..04`): simulasi interaktif *Three Trees*, diagram *Commit DAG*, *Attached vs Detached HEAD*, serta siklus `switch`/`restore`/`fetch`/`pull`/`push` lengkap dengan *Concept Check*.
- [ ] T013 [P] [US2] Buat `src/components/lab/GitDagGraph.tsx` dan `src/components/lab/GitWorkbench.tsx` (`plan.md` D5):
  - `GitDagGraph.tsx`: SVG *Commit DAG* responsif dengan label branch, indikator `HEAD ->`, label `origin/*`, node merge 2-parent, inspeksi detail commit, serta dukungan `prefers-reduced-motion` dan teks alternatif non-warna.
  - `GitWorkbench.tsx`: *split-pane* (desktop) & *Mobile Tab Switcher* (`<768px`) berisi narasi, *Assertion Checklist*, *Isi Contoh* / *3-Level Socratic Hints*, panel status *Working Tree / Staging Area* + **Editor Konflik** inline, terminal emulator (`↑/↓` history, `Tab` autocomplete, `aria-live="polite"`), dan tombol **Reset Repo Misi**.
- [ ] T014 [US1][US2] Buat `src/pages/GitTrackPage.tsx` (`/track/git`) dan `src/pages/GitMissionPage.tsx` (`/track/git/mission/:missionSlug`), serta daftarkan rute `React.lazy` di `src/App.tsx` (`plan.md` D5).
- [ ] T015 [P] [US4] Perbarui `src/pages/SandboxPage.tsx` (`plan.md` D5):
  - Tambah mode **Git Sandbox** (lazy-loaded) di pemilih mode Sandbox dengan `3` skenario siap pakai dan tombol **Reset Repo**.
- [ ] T016 [P] [US1][US4] Perbarui `src/components/layout/AppShell.tsx`, `src/pages/LandingPage.tsx`, dan `src/components/modals/CommandPalette.tsx` (`plan.md` D5):
  - Tambah navigasi & kartu ringkasan **Track 3: Git** sejajar dengan track lain, serta daftarkan seluruh 22 langkah Git dan artikel baru ke indeks pencarian `Ctrl + K`.

**Checkpoint Phase 4**: `npm run lint`, `npm run build`, dan `npm test` lulus; rute `/track/git*` terpisah dalam chunk lazy.

---

## Phase 5: Suite Tes Otomatis `010`, Sinkronisasi Dokumen & Verifikasi Preview (US1..US4)

**Goal**: Seluruh skema misi JSON, 18 misi Git (`key` / `initialRepo` / `shortcuts`), keamanan parser, operasi Git inti, dan multi-track storage lulus Vitest serta dokumentasi sinkron.

- [ ] T017 [P] [US1][US3] Buat `tests/git-missions.data.test.ts` (`plan.md` Verification):
  - Uji validasi Zod `.strict()` pada ke-18 JSON misi Git, kelengkapan `22` langkah (`6` bab, `4` fondasi + `18` misi), keunikan `itemCode`/`slug`, serta referensi `glossaryTerms` & `relatedBlogSlug`.
- [ ] T018 [P] [US3] Buat `tests/git-missions.grading.test.ts` (`plan.md` Verification):
  - Jalankan `replayGitActions` + `gradeGitMission` pada ke-18 misi Git: buktikan `key` lulus 100%, `initialRepo` gagal, seluruh `shortcuts` gagal, serta variasi perintah sah (mis. `switch -c` vs `checkout -b`) tetap lulus.
- [ ] T019 [P] [US2][US4] Buat `tests/git-engine.test.ts` (`plan.md` Verification):
  - Uji parser aman (*Anti-Prototype Pollution*, penolakan `..`, tanda kutip), *3-way merge* & *conflict markers*, `rebase`, `cherry-pick`, `reset --soft/--mixed/--hard`, `revert`, `stash`, `reflog`, `.gitignore`, DCO `-s`, *remote origin*, serta kompatibilitas `ProgressStoreV3` dengan `trackRanks['git']`.
- [ ] T020 [US1..US4] Sinkronkan catatan Fitur `010` di `README.md`, `catatan/serah-terima.md`, `catatan/catatan-sinkronisasi.md`, dan `src/pages/SupportPages.tsx` (`ChangelogPage`), lalu jalankan `npm run lint`, `npm run build`, dan `npm test`.

---

## Phase 6: Integrasi Opsional Lintas Fitur `006`–`008` (Hanya Jika `006`–`008` Sudah Aktif)

**Goal**: Menyelaraskan `git:*` ke server sync, klaim sertifikat Track 3, dan kartu *Asah Ingatan* bila Rilis 2 sudah aktif.

- [ ] T021 [Opsional] Perbarui daftar `itemCode` resmi di `server/` (`006`–`007`), dukung klaim sertifikat `trackSlug: 'git'`, tambah soal kilat `git-bab1-01..04` di `src/data/reviewQuestions.ts` (`008`), serta lengkapi tes integrasinya.
- [ ] T022 [Pemilik] Verifikasi preview AI Studio / Cloudflare Pages Preview untuk `/track/git`, `/track/git/mission/git-misi-3.4` (konflik merge), `/track/git/mission/git-misi-5.3` (`revert` vs `reset`), `/sandbox` (Git mode), dan konsol F12 bebas galat di tema terang/gelap & viewport mobile; saat siap 🚀 Push ke `main` dan lanjutkan PR `main` → `production`.

**Checkpoint Phase 5/6**: Seluruh `SC-001` s.d. `SC-005` terpenuhi; **Track 3: Git & Terminal Workflow Lab** siap rilis.

---

## Dependensi dan Urutan

- **Phase 1 (`T001`–`T002` paralel)** menyiapkan tipe `git` dan `trackRanks['git']` di `massbim_lab_v3`.
- **Phase 2 (`T003` → `T004` → `T006`, `T005` paralel)** membangun parser aman, engine Git *Three Trees + DAG*, skema misi JSON, dan penilai berbasis graf/state.
- **Phase 3 (`T007` → `T008`–`T011` paralel)** mengisi 22 langkah Track 3 + 3 preset Git Sandbox + glosarium/blog.
- **Phase 4 (`T012`–`T016`, sebagian besar paralel)** membangun `GitFoundationLab`, `GitDagGraph`, `GitWorkbench`, `/track/git*`, Git Sandbox, dan integrasi navigasi `Ctrl + K`.
- **Phase 5 (`T017`–`T019` paralel → `T020`)** memverifikasi seluruh misi, engine, storage, dan dokumen; **Phase 6** menyambungkan ke backend `006`–`008` bila aktif, ditutup `T022` oleh pemilik.
