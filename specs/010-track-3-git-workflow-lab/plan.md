---
description: "Rencana implementasi fitur 010: Track 3 — Git & Terminal Workflow Lab (Mesin Three Trees & Commit DAG Deterministik, Penilai Berbasis Graf, dan Git Workbench Visual)"
---

# Implementation Plan: Track 3 — Git & Terminal Workflow Lab

**Branch**: `main` | **Date**: 2026-12-11 | **Spec**: `specs/010-track-3-git-workflow-lab/spec.md`  
**Prasyarat & Kemandirian Eksekusi**:
- Fitur **`010`** dirancang **100% mandiri di browser** tanpa backend, tanpa biner WASM, dan tanpa paket npm tambahan.
- Dapat dieksekusi baik setelah `009` maupun langsung di atas `001`–`005`:
  - Jika `009` sudah ada (`TrackSlug = 'rest-api' | 'sql'`), `010` memperluasnya menjadi `'rest-api' | 'sql' | 'git'`.
  - Jika `009` belum dieksekusi saat `010` dikerjakan, `010` tetap menuliskan union tipe track yang aman (`'rest-api' | 'git' | 'sql'`) pada `src/types/lab.ts` dan `trackRanks` di `src/utils/storage.ts` tanpa merusak rute yang belum ada.
  - Jika backend `006`–`008` sudah aktif, Phase opsional di `tasks.md` mendaftarkan `git:*` ke whitelist `itemCode` server sync, sertifikat, dan kartu *Asah Ingatan*.

---

## Summary

Membangun **Track 3 — Git & Terminal Workflow Lab** sebagai lanjutan **Rilis 3** Massbim Dev Lab (`lab.massbim.my.id`):
1. **Engine Simulasi Git *In-Memory* (`src/engine/gitParser.ts`, `src/engine/gitCore.ts`, `src/engine/gitRunner.ts`):**
   - Memodelkan **Three Trees** (*Working Tree*, *Staging Area*, *Repository*), **Commit DAG** (commit imutabel, parent ganda untuk merge, branch pointer, `HEAD` *attached/detached*), *3-way merge* + deteksi *merge conflict markers*, `rebase`, `cherry-pick`, `reset` (`--soft`/`--mixed`/`--hard`), `revert`, `stash`, `reflog`, `.gitignore`, trailer **DCO** (`git commit -s`), dan remote `origin` simulasi lokal.
   - Berjalan sinkron & deterministik sebagai TypeScript murni (**0 dependensi baru**, **0 `fetch()` keluar**).
2. **Skema Misi JSON & Penilai Berbasis State/Graf (`src/data/gitMissionSchema.ts`, `src/engine/gitGrader.ts`, `content/git/missions/*.json`):**
   - `18` misi praktik JSON murni Bab 2–6 (0 fungsi JS/TS) + `4` Fondasi Visual Bab 1 (`src/data/gitCurriculum.ts`) = **6 Bab · 22 Langkah**.
   - Penilai mengevaluasi topologi *Commit DAG*, isi *Working Tree* / *Staging Area* / *Commit HEAD*, metadata DCO, *remote*, serta kebersihan *conflict markers*, dan diuji untuk `key`, `initialRepo`, dan seluruh `shortcuts`.
3. **Antarmuka Git Workbench, Halaman Track 3 & Git Sandbox (`GitWorkbench.tsx`, `GitDagGraph.tsx`, `GitFoundationLab.tsx`, `GitTrackPage.tsx`, `GitMissionPage.tsx`, `SandboxPage.tsx`):**
   - Dimuat *lazy* via `React.lazy`, menampilkan terminal emulator interaktif (`↑/↓`, `Tab`), inspektur file + **Editor Konflik** inline, dan grafik **SVG Commit DAG** *live* yang patuh WCAG 2.1 AA dan `prefers-reduced-motion`.

---

## Technical Context

- **Stack Eksisting:** React 19, TypeScript, React Router 7, Vite 8, Tailwind CSS 4, Zod, `lz-string`, Lucide React, Vitest.
- **Dependensi Baru:** **Tidak ada (`0` paket baru)** — semua simulasi Git, *3-way line merge*, *Commit DAG layout*, dan parser perintah ditulis dengan TypeScript murni agar ukuran bundel tetap ringan dan bebas kerentanan pihak ketiga.
- **Keamanan & Batasan Platform:**
  - `constitution.md` Prinsip I & II: nol `fetch()` keluar (*Anti-SSRF*), sanitasi nama file & isi objek terhadap `__proto__`/`constructor`/`prototype` (*Anti-Prototype Pollution*), nol `window.alert`/`window.confirm`, dan seluruh misi berupa JSON murni yang diuji 3 bukti.
  - `AGENTS.md`: **tidak** mengubah `vite.config.ts`, `metadata.json`, `package.json`, maupun `public/_headers`.

---

## Constitution Check

| Prinsip | Kepatuhan | Catatan |
|---|---|---|
| I. Praktik Aman di Browser | Lulus | Simulasi 100% di memori browser tanpa `fetch()`, tanpa `eval()`, tanpa `window.alert`; input file/perintah dibersihkan dari kunci prototipe berbahaya; *remote* `origin` disimulasikan lokal. |
| II. Penilaian yang Jujur | Lulus | Misi berupa JSON murni (`content/git/missions/*.json`); penilaian memeriksa state *Three Trees*, struktur DAG, DCO, dan *remote* (bukan pencocokan string terminal); setiap misi diuji `key` lulus, `initialRepo` gagal, dan `shortcuts` gagal; `trackRanks['git']` terpisah. |
| III. Bahasa dan Nada | Lulus | Narasi memakai bahasa Indonesia ramah `"kamu"`, suasana Kodepolis (Kawasan Arsip & Cabang), sedangkan istilah teknis tetap standar industri (`Working Tree`, `Staging Area`, `Commit`, `Branch`, `HEAD`, `Merge Conflict`, `Rebase`, `Reset`, `Revert`, `DCO Signed-off-by`). |
| IV. Ramah untuk Semua Pengguna | Lulus | Grafik SVG DAG melengkapi warna cabang dengan label teks & bentuk penanda `HEAD` (`prefers-reduced-motion` dihormati); terminal, editor konflik, dan *Mobile Tab Switcher* (`<768px`) aksesibel keyboard dengan `aria-live="polite"`. |
| V. Sederhana dan Terverifikasi | Lulus | **0 dependensi baru**; modul engine, skema, grader, UI, dan ke-18 misi diuji otomatis di Vitest serta dicek `npm run lint` dan `npm run build`. |

---

## Keputusan Desain & Arsitektur

### D1. Tipe & Penyimpanan Multi-Track (`src/types/lab.ts`, `src/utils/storage.ts`, `src/context/LabContext.tsx`)
- **Tipe Track (`src/types/lab.ts`):**
  - Perluas `TrackSlug` secara aman agar mendukung `'git'` (bersama `'rest-api'` dan `'sql'`).
  - Definisikan tipe inti simulasi Git:
    - `GitCommitNode`: `{ id: string; shortHash: string; message: string; parents: string[]; tree: Record<string, string>; author: string; signoff?: string; timestampIso: string }`
    - `GitInProgressState`: `{ kind: 'merge' | 'rebase' | 'cherry-pick'; targetLabel: string; ontoCommitId?: string; remainingCommitIds?: string[]; currentCommitId?: string; conflicts: string[]; resolvedFiles: string[] }`
    - `GitRepoState`: `{ initialized: boolean; workingTree: Record<string, string>; staging: Record<string, string>; commits: Record<string, GitCommitNode>; commitOrder: string[]; branches: Record<string, string>; head: { type: 'branch'; ref: string } | { type: 'detached'; commitId: string }; stash: Array<{ id: string; message: string; workingTree: Record<string, string>; staging: Record<string, string>; baseCommitId: string }>; reflog: Array<{ index: number; commitId: string; shortHash: string; action: string }>; inProgress: GitInProgressState | null; remoteOrigin: { branches: Record<string, string>; commits: Record<string, GitCommitNode> }; commandLog: string[] }`
    - `GitAction`: `{ kind: 'command'; command: string } | { kind: 'writeFile'; path: string; content: string }`
    - `GitExecutionResult`: `{ ok: boolean; output: string; stateAfter: GitRepoState; mutated: boolean; conflicts: string[] }`
- **Penyimpanan Lokal (`src/utils/storage.ts` & `src/context/LabContext.tsx`):**
  - `ProgressStoreV3Schema`: menerima item kunci `git:*` di `completedItems` dan `trackRanks['git']` (`6` pangkat `Pendatang` → `Arsitek` berdasarkan `6` bab Track 3: `0`, `≥1`, `≥2`, `≥3`, `≥5`, `6/6` bab).
  - Isolasi trail per misi di `sessionStorage`: `massbim_lab_git_trail_v1:<itemCode>` menyimpan `GitRepoState` awal + daftar `actions` & snapshot terbaru (maks 40 aksi).

### D2. Engine Simulasi Git Deterministik (`src/engine/gitParser.ts`, `src/engine/gitCore.ts`, `src/engine/gitRunner.ts`)
- **`src/engine/gitParser.ts`:**
  - Tokenizer perintah shell ringan yang mendukung tanda kutip `"..."` dan `'...'`, pemisahan perintah berantai (`&&` atau `;` per baris), validasi path berkas aman (menolak `..`, path absolut, dan kunci `__proto__`/`constructor`/`prototype`).
  - Mendukung subperintah Git inti: `init`, `status`, `add`, `restore`, `commit` (`-m`, `--amend`, `-s`, `--signoff`), `log` (`--oneline`, `--graph`), `diff` (`--staged`), `branch` (`-d`, `-D`, `-f`), `switch` (`-c`), `checkout` (`-b`), `merge` (`--no-ff`, `--abort`), `rebase` (`--continue`, `--abort`), `cherry-pick` (`--continue`, `--abort`), `reset` (`--soft`, `--mixed`, `--hard`), `revert`, `stash` (`push`, `pop`, `list`), `reflog`, `fetch`, `pull` (`--rebase`), `push` (`-u`, `--force-with-lease`), plus perintah inspeksi/edit simulasi (`ls`, `cat`, `touch`, `help`).
- **`src/engine/gitCore.ts`:**
  - **Three-Way Merge & Conflict Markers:** Mencari *Lowest Common Ancestor (LCA)* antara dua commit di DAG; jika berkas diubah berbeda pada kedua sisi dari basis LCA, menghasilkan berkas berformat standar Git:
    ```text
    <<<<<<< HEAD
    ...isi sisi saat ini...
    =======
    ...isi sisi cabang masuk...
    >>>>>>> <targetLabel>
    ```
    dan menandai `inProgress = { kind: 'merge' | 'rebase' | 'cherry-pick', conflicts: [...] }`.
  - **`.gitignore` Sederhana:** Mengecek nama/pola dasar di `.gitignore` saat `git status` dan `git add .` / `git add -A` sehingga file seperti `.env` atau `*.log` yang tercantum di `.gitignore` otomatis diabaikan (kecuali bila belum masuk `.gitignore` — inti Misi `2.1` & `2.4`!).
  - **DCO Sign-off (`-s` / `--signoff`):** Menambahkan trailer resmi `Signed-off-by: Pelajar Kodepolis <pelajar@kodepolis.dev>` ke pesan commit dan mencatat `signoff`.
  - **Penghasil Hash Deterministik:** Setiap commit baru mendapat `id` stabil (`C1`, `C2`, ...) dan `shortHash` 7-karakter deterministik (dihitung dari urutan + pesan + parents menggunakan hash ringan sinkron non-kripto), sehingga snapshot `key` dan pengujian Vitest 100% reproduktif!
- **`src/engine/gitRunner.ts`:**
  - Fungsi `executeGitAction(state, action)` (pure, mengembalikan state klon bersih) dan `replayGitActions(initialRepo, actions)` serta manajemen trail `sessionStorage`.

### D3. Skema Misi Git JSON & Penilai Graf/State (`src/data/gitMissionSchema.ts`, `src/engine/gitGrader.ts`)
- **`src/data/gitMissionSchema.ts` (Zod `.strict()`):**
  - `trackSlug: z.literal('git')`
  - `itemCode`, `slug`, `chapterNumber` (`2..6`), `chapterTitle`, `orderInChapter`, `type: 'mission'`, `helpTier` (`'quick-fill' | 'socratic' | 'git-spec'`)
  - `title`, `subtitle`, `durationMinutes`, `xp` (`10 | 20 | 30`), `domainTag`, `scenario`, `learningObjectives`
  - `initialRepo`: skema Zod untuk `GitRepoState` awal misi
  - `editableFiles?: string[]` (daftar file cepat untuk tab edit/konflik di UI)
  - `checks`: array `GitMissionCheck` (`{ id, label, expected, after?, all: GitCheckCondition[] }`)
  - `key: GitAction[]`, `shortcuts: Array<{ name: string; steps: GitAction[] }>` (min 1 shortcut)
  - `hints?: [string, string, string]`, `productionTakeaway`, `relatedBlogSlug`, `glossaryTerms`
- **`src/engine/gitGrader.ts`:**
  - Menilai setiap `GitMissionCheck` secara deterministik terhadap `stateAfter` dan `history` perintah:
    - Target `dag`: `branchExists`, `branchAbsent`, `branchPointsToMessage`, `branchHasParentCount`, `headAttached`, `headBranch`, `headCommitMessageContains`, `commitCountEquals`, `commitCountGte`, `reachableMessageExists`, `reachableMessageAbsent`, `isLinearBetween`, `noInProgress`.
    - Target `workingTree`: `fileEquals`, `fileContains`, `fileNotContains`, `fileAbsent`, `noConflictMarkers`, `isClean`.
    - Target `staging`: `isEmpty`, `containsFile`, `excludesFile`.
    - Target `repo`: `fileEqualsAtHead`, `fileAbsentAtHead`, `headHasDcoSignoff`.
    - Target `remote`: `branchExists`, `branchMatchesLocal`, `sharedCommitPreserved`.
    - Target `history`: `usedCommandPrefix`, `forbidsCommandPrefix`.
  - Mendukung urutan bertahap `after` sebagaimana `src/engine/grader.ts` Track 1.

### D4. Kurikulum Track 3: 6 Bab · 22 Langkah (`src/data/gitCurriculum.ts`, `content/git/missions/*.json`)
- **Bab 1 — Fondasi Konsep Git & Tiga Area (`4` Fondasi Visual `git-bab1-01..04`, `10 XP`, Kawasan: *Arsip Tiga Pohon*):**
  1. `git-bab1-01`: Snapshot vs Diff & Tiga Area Git (*Working Tree*, *Staging Area*, *Repository*)
  2. `git-bab1-02`: Anatomi Commit, Hash & Rantai Parent (*Commit DAG*)
  3. `git-bab1-03`: Branch sebagai Pointer Ringan & `HEAD` (*Attached* vs *Detached HEAD*)
  4. `git-bab1-04`: `git switch` / `git restore` Modern & Siklus Remote (`fetch`, `pull`, `push`)
- **Bab 2 — Siklus Dasar: Status, Stage, Commit & DCO (`4` Misi `git-misi-2.1..2.4`, `10 XP`, Kawasan: *Dermaga Staging*):**
  - `git-misi-2.1`: Stage Selektif (`git add src/ongkir.ts`, tolak shortcut `git add .` yang ikut men-stage `.env`)
  - `git-misi-2.2`: Commit Deskriptif & Audit Riwayat (`git commit -m "..."` setelah staging lengkap)
  - `git-misi-2.3`: `git restore --staged` & `git restore` (batalkan perubahan satu berkas tanpa `reset --hard`)
  - `git-misi-2.4`: Melindungi Rahasia dengan `.gitignore` & Commit Ber-**DCO** (`git commit -s -m "..."`)
- **Bab 3 — Branching, Merging & Merge Conflict (`4` Misi `git-misi-3.1..3.4`, `20 XP`, Kawasan: *Simpang Cabang*):**
  - `git-misi-3.1`: Buat & Pindah Branch Fitur (`git switch -c feat/qris`) lalu Commit Terisolasi
  - `git-misi-3.2`: *Fast-Forward Merge* ke `main` & Bersihkan Branch (`git branch -d`)
  - `git-misi-3.3`: *3-Way Merge* Dua Cabang Divergen (menghasilkan *merge commit* 2 parent)
  - `git-misi-3.4`: Menuntaskan *Merge Conflict* (hilangkan marker `<<<<<<<`/`=======`/`>>>>>>>` via edit file, `git add`, dan `git commit`)
- **Bab 4 — Menulis Ulang Riwayat Lokal (`3` Misi `git-misi-4.1..4.3`, `20 XP`, Kawasan: *Bengkel Linimasa*):**
  - `git-misi-4.1`: `git commit --amend` (susulkan file tertinggal ke commit terakhir tanpa menambah commit sampah)
  - `git-misi-4.2`: `git rebase main` (ratakan cabang fitur menjadi riwayat linier tanpa *merge commit*)
  - `git-misi-4.3`: `git cherry-pick` (petik satu commit *hotfix* QRIS ke `main` tanpa menggabungkan fitur eksperimen)
- **Bab 5 — Pemulihan Aman (`4` Misi `git-misi-5.1..5.4`, `20–30 XP`, Kawasan: *Menara Pemulihan*):**
  - `git-misi-5.1`: `git stash` & `git stash pop` saat beralih ke perbaikan mendesak (`20 XP`)
  - `git-misi-5.2`: `git reset --soft HEAD~1` (rapikan 2 commit lokal menjadi 1 commit tanpa menghilangkan kode di *Working Tree* — gagal bila `--hard`! `20 XP`)
  - `git-misi-5.3`: `git revert` pada Branch Bersama `origin/main` (batalkan commit bug tanpa menghapus riwayat shared — gagal bila `git reset`! `30 XP`)
  - `git-misi-5.4`: Menyelamatkan Commit dari *Detached HEAD* & `git reflog` (`30 XP`)
- **Bab 6 — Remote Workflow & Capstone Insiden (`3` Misi `git-misi-6.1..6.3`, `30 XP`, Kawasan: *Pelabuhan Upstream*):**
  - `git-misi-6.1`: Sinkronisasi Remote (`git fetch origin`, `git pull --rebase`, `git push origin feat/resi`)
  - `git-misi-6.2`: *Capstone 1 — Rilis Kasir POS Tanpa Kebocoran `.env` & Konflik Bersih* (`.gitignore` + selesai konflik + `git commit -s` + `push`)
  - `git-misi-6.3`: *Capstone 2 — Pemulihan Salah Reset di Shared Branch & Hotfix Terarah* (`reflog` + `cherry-pick` / `revert` aman + verifikasi state `origin/main`)

### D5. Antarmuka Git Workbench, Visualisasi DAG & Sandbox
- **`src/components/lab/GitDagGraph.tsx`:**
  - Komponen SVG murni yang menyusun *Commit DAG* secara topologis berdasarkan jalur branch (baris/jalur per branch dengan warna semantik tinggi kontras + label teks branch, penanda `HEAD ->`, penanda `origin/...`, garis parent ganda untuk *merge commit*, dan tooltip/detail pesan commit + hash saat node dipilih).
  - Menghormati `prefers-reduced-motion` (transisi instan bila diaktifkan).
- **`src/components/lab/GitWorkbench.tsx`:**
  - Layout responsif konsisten (*split-pane* `>= 1280px` dan *Mobile Tab Switcher* `<768px` `[1. Instruksi] | [2. Terminal & File] | [3. Grafik DAG]`):
    - *Panel Kiri*: Skenario, *Assertion Checklist*, bantuan bertingkat (`Isi Contoh` atau `3-Level Socratic Hints`), dan ringkasan **Three Trees** (*Working Tree* / *Staging Area* / *HEAD*).
    - *Panel Kanan Atas*: Emulator terminal gelap (`JetBrains Mono`) dengan prompt dinamis (`~/kodepolis (main)$`), tombol *Reset Repo Misi*, serta **Editor File / Konflik** yang otomatis menyorot file berstatus `CONFLICT` agar pengguna bisa mengedit dan menekan **Simpan ke Working Tree** sebelum `git add`.
    - *Panel Kanan Bawah*: `GitDagGraph` *live* + tab riwayat log terminal.
- **`src/components/lab/GitFoundationLab.tsx`, `src/pages/GitTrackPage.tsx`, `src/pages/GitMissionPage.tsx`, `src/pages/SandboxPage.tsx`:**
  - Semua rute baru (`/track/git`, `/track/git/mission/:missionSlug`) dimuat lewat `React.lazy`.
  - `SandboxPage.tsx` menambahkan mode **Git Sandbox** dengan `3` skenario awal (*Branching & Merge Bebas*, *Simulasi Merge Conflict*, *Latihan Rebase & Remote Origin*).
  - `src/data/glossary.ts` dan `src/data/blogPosts.ts` menambahkan istilah Git inti (`working-tree`, `staging-area`, `commit-dag`, `detached-head`, `merge-conflict`, `rebase`, `git-revert`, `dco-signoff`) dan artikel panduan Git (dengan tombol *"Coba di Git Lab"*).

---

## Verification & Testing Plan

- **Unit & Integration Tests (`tests/`):**
  1. `tests/git-missions.data.test.ts`: validasi Zod `.strict()` seluruh `18` misi JSON di `content/git/missions/*.json`, kelengkapan `22` langkah (`4` fondasi + `18` misi), keunikan `itemCode`/`slug`, serta referensi `glossaryTerms` & `relatedBlogSlug`.
  2. `tests/git-missions.grading.test.ts`: eksekusi `replayGitActions` + `gradeGitMission` untuk seluruh `18` misi JSON guna membuktikan: `key` lulus 100%, `initialRepo` gagal, dan **setiap `shortcuts` gagal**.
  3. `tests/git-engine.test.ts`: uji unit `gitParser` (termasuk perlindungan *Anti-Prototype Pollution* & penolakan path `..`), *3-way merge* & *conflict markers*, `rebase`, `cherry-pick`, `reset --soft/--mixed/--hard`, `revert`, `stash`, `reflog`, `.gitignore`, DCO `-s`, *remote origin* `fetch/pull/push`, serta kompatibilitas `ProgressStoreV3` dengan `trackRanks['git']`.
- **Verifikasi Build & Preview:**
  - `npm run lint`, `npm run build`, dan `npm test`, lalu uji manual preview AI Studio di `/track/git`, `/track/git/mission/git-misi-3.4` (konflik merge), `/track/git/mission/git-misi-5.3` (`revert` vs `reset`), dan `/sandbox` (Git mode) dalam tema terang & gelap serta viewport mobile `<768px`.
