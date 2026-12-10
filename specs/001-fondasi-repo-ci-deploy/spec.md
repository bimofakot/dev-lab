# Feature Specification: Fondasi Repo, CI, dan Deploy

**Feature Folder**: `specs/001-fondasi-repo-ci-deploy/`

**Branch Kerja**: `main` (proyek ini tidak memakai branch per fitur; lihat constitution, Alur Kerja)

**Created**: 2026-12-10

**Status**: Selesai

**Input**: Rapikan repo agar bisa dipasang dari nol dengan satu pengelola paket, punya CI dan tes dasar, header keamanan lengkap, branch `production` yang terlindungi, deploy pertama ke Cloudflare Pages di `lab.massbim.my.id`, dan dokumen proyek yang sinkron dengan keputusan terbaru.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Pasang dari nol tanpa error (Priority: P1)

Pemilik (atau contributor) meng-clone repo ke komputer atau lingkungan CI yang bersih, menjalankan satu perintah instal, lalu `lint` dan `build` lulus tanpa flag pengecualian apa pun.

**Why this priority**: Saat ini `npm install` biasa gagal (ERESOLVE) dan repo hanya punya `bun.lock`. Tanpa instalasi yang bersih, CI, tes, dan deploy tidak bisa dibangun.

**Independent Test**: Clone repo di lingkungan bersih, jalankan perintah instal sesuai README, lalu `lint` dan `build`; ketiganya selesai tanpa error dan tanpa `--force` atau `--legacy-peer-deps`.

**Acceptance Scenarios**:

1. **Given** clone baru tanpa folder dependensi, **When** perintah instal di README dijalankan, **Then** instalasi selesai tanpa error konflik dependensi.
2. **Given** instalasi selesai, **When** `lint` lalu `build` dijalankan, **Then** keduanya lulus.
3. **Given** repo, **When** isi root diperiksa, **Then** hanya ada satu lockfile dan lockfile itu ter-commit.
4. **Given** proyek di-import ulang ke Google AI Studio, **When** import selesai, **Then** aplikasi tetap berjalan di port 3000 tanpa perlu mengubah blok "Do not modify/remove".

---

### User Story 2 - Setiap PR diperiksa otomatis (Priority: P1)

Saat PR dibuka ke `production` (atau ke `main` dari luar), GitHub menjalankan pemeriksaan otomatis: lint, build, validasi data misi, dan tes. PR yang gagal tidak bisa di-merge.

**Why this priority**: Constitution mewajibkan lint dan build lulus sebelum push dan melarang merge ke `production` tanpa CI lulus.

**Independent Test**: Buka PR berisi kesalahan TypeScript yang disengaja; CI gagal dan tombol merge terkunci. Perbaiki; CI lulus dan merge terbuka.

**Acceptance Scenarios**:

1. **Given** PR baru, **When** dibuka atau diperbarui, **Then** CI menjalankan lint, build, validasi misi, dan tes, lalu melaporkan status di PR.
2. **Given** PR dari fork, **When** CI berjalan, **Then** CI memakai event `pull_request` (bukan `pull_request_target`) dan tidak punya akses ke rahasia repo.
3. **Given** salah satu pemeriksaan gagal, **When** pemilik mencoba merge ke `production`, **Then** merge ditolak, termasuk untuk administrator.

---

### User Story 3 - Tes dasar penilai misi (Priority: P2)

Repo punya runner tes otomatis dan tes pertama untuk penilai misi, sehingga perubahan penilai berikutnya (fitur 002) punya jaring pengaman.

**Why this priority**: Constitution mewajibkan penilai misi punya tes. Fitur ini hanya memasang fondasinya; tes jalan pintas lengkap menjadi bagian fitur 002.

**Independent Test**: Jalankan perintah tes; tes berjalan dan lulus, dan sengaja merusak satu penilai membuat tes terkait gagal.

**Acceptance Scenarios**:

1. **Given** repo terpasang, **When** perintah tes dijalankan, **Then** tes berjalan tanpa browser dan tanpa jaringan.
2. **Given** setiap misi yang ada, **When** tes dijalankan, **Then** untuk tiap misi tercek bahwa kondisi awal tidak lulus.
3. **Given** sejumlah misi contoh yang dipilih di plan, **When** tes dijalankan, **Then** jawaban kunci misi itu lulus.

---

### User Story 4 - Situs tayang aman di domain sendiri (Priority: P2)

Pengunjung membuka `lab.massbim.my.id` dan mendapat versi dari branch `production`, dengan header keamanan lengkap termasuk Content-Security-Policy, dan komentar Giscus di Blog tetap berfungsi.

**Why this priority**: Domain masih kosong. Deploy pertama membuktikan seluruh alur main → PR → production → Cloudflare berjalan.

**Independent Test**: Buka domain, cek header respons, buka halaman Blog dan pastikan widget Giscus tampil tanpa pelanggaran CSP di konsol.

**Acceptance Scenarios**:

1. **Given** PR dari `main` ke `production` di-merge, **When** Cloudflare Pages selesai build, **Then** `lab.massbim.my.id` menampilkan versi terbaru lewat HTTPS.
2. **Given** halaman mana pun, **When** header respons diperiksa, **Then** ada header dasar yang sudah ada ditambah Content-Security-Policy.
3. **Given** halaman Blog, **When** dibuka, **Then** Giscus tampil dan konsol tidak menunjukkan pelanggaran CSP.
4. **Given** rute dalam aplikasi (mis. halaman misi), **When** dibuka langsung atau di-refresh, **Then** halaman tampil, bukan 404.
5. **Given** push ke `main`, **When** selesai, **Then** Cloudflare membuat preview, bukan mengubah situs produksi.

---

### User Story 5 - Dokumen proyek sinkron dan hemat build (Priority: P3)

Pembaca README, PRD, QA checklist, CONTRIBUTING, dan template PR mendapat informasi yang sama dengan keputusan terbaru, dan perubahan dokumen saja tidak menghabiskan kuota build.

**Why this priority**: Dokumen lama masih menyebut tema terang bawaan, 31 langkah, dan mengundang kontribusi kode asersi, yang bertentangan dengan constitution.

**Independent Test**: Baca dokumen yang disebut dan cocokkan dengan checklist sinkron di FR-012 sampai FR-016; push perubahan dokumen saja ke `main` dan pastikan tidak ada build Cloudflare yang terpakai.

**Acceptance Scenarios**:

1. **Given** README, PRD, dan QA checklist, **When** dibaca, **Then** semuanya menyebut tema mengikuti pengaturan perangkat, 33 langkah untuk materi API, dan istilah jalur Git yang konsisten.
2. **Given** `docs/PRD_v2.md`, **When** fitur ini selesai, **Then** file itu berada di `catatan/` dengan keterangan bahwa Spec Kit adalah sumber utama.
3. **Given** commit yang hanya mengubah dokumen, **When** di-push, **Then** Cloudflare Pages melewati build.

---

### Edge Cases

- AI Studio mengubah `vite.config.ts`, `.env.example`, atau lockfile saat import ulang: diff wajib ditinjau, dan dokumen menjelaskan cara mengembalikannya.
- Dependensi bawaan AI Studio (`@google/genai`, `express`, `dotenv`, `motion`) ternyata masih dipakai kode atau dibutuhkan AI Studio: jangan dihapus; catat alasannya.
- `majorCapabilities` di `metadata.json` dikosongkan tetapi AI Studio menambahkannya lagi: catat perilakunya, jangan dipaksa.
- CSP terlalu ketat sehingga Giscus, font, atau gaya inline rusak: tambahkan pengecualian sesempit mungkin, bukan melonggarkan seluruh kebijakan.
- Kuota 500 build per bulan hampir habis: push digabung per tugas dan perubahan dokumen saja tidak memicu build.
- PR dari fork mengubah `.github/workflows/`: CI tetap aman karena tanpa rahasia, dan pemilik meninjau khusus.
- Akhir baris CRLF dari Windows atau AI Studio membuat diff berisik: repo menetapkan akhir baris yang seragam.

## Requirements *(mandatory)*

### Functional Requirements

**Instalasi dan dependensi**

- **FR-001**: Repo MUST memakai tepat satu pengelola paket dan satu lockfile yang ter-commit; pilihannya ditetapkan di `plan.md`, dengan memperhitungkan AI Studio, CI, dan Cloudflare Pages.
- **FR-002**: Instalasi dari nol MUST berhasil tanpa `--force` atau `--legacy-peer-deps`; konflik `esbuild` dengan Vite 8 MUST diselesaikan.
- **FR-003**: Dependensi bawaan AI Studio (`@google/genai`, `express`, `dotenv`, `motion`) MAY dihapus hanya bila terbukti tidak dipakai kode, dan hanya bersamaan dengan penyesuaian `majorCapabilities` di `metadata.json`; setiap keputusan dicatat alasannya.
- **FR-004**: Blok "Do not modify/remove" di `vite.config.ts`, skrip `dev` (port 3000, host 0.0.0.0), dan isi wajib `metadata.json` MUST tetap utuh.
- **FR-005**: Repo MUST menetapkan akhir baris yang seragam untuk file teks.

**CI dan tes**

- **FR-006**: Repo MUST punya workflow GitHub Actions dengan event `pull_request` (bukan `pull_request_target`) yang menjalankan lint, build, validasi data misi, dan tes.
- **FR-007**: Repo MUST punya perintah tes yang berjalan tanpa browser dan tanpa jaringan.
- **FR-008**: Tes MUST memastikan kondisi awal setiap misi tidak lulus, dan jawaban kunci untuk misi contoh lulus.
- **FR-009**: Validasi data misi MUST memeriksa minimal: kode misi unik, kode misi lama tetap ada (atau punya alias), dan setiap misi terhubung ke bab yang ada.

**Branch, deploy, dan keamanan**

- **FR-010**: Branch `production` MUST dibuat dari `main` dan dilindungi: wajib lewat PR, wajib CI lulus, tanpa force push, aturan berlaku juga untuk administrator; branch default GitHub tetap `main`.
- **FR-011**: Cloudflare Pages MUST memakai `production` sebagai branch produksi, menyajikan `lab.massbim.my.id` lewat HTTPS, membuat preview untuk `main`, dan melewati build untuk perubahan dokumen saja.
- **FR-012**: `public/_headers` MUST mempertahankan header dasar yang ada dan menambah Content-Security-Policy dengan pengecualian yang diperlukan Giscus.
- **FR-013**: Rute aplikasi MUST dapat dibuka langsung dan di-refresh di produksi tanpa 404.

**Dokumen**

- **FR-014**: README, `docs/PRD_v2.md` (sebelum diarsipkan), dan `ops/QA_CHECKLIST.md` MUST sinkron dengan keputusan: tema mengikuti pengaturan perangkat dengan tombol pengganti, materi API 31 langkah saat ini, menjadi 33 setelah 2 misi baru (Bab 3 dan Bab 7), dan penamaan jalur "Git & Terminal" vs "Linux CLI" yang konsisten.
- **FR-015**: `docs/PRD_v2.md` MUST dipindah ke `catatan/` dan `catatan/catatan-sinkronisasi.md` MUST mencatat perubahan fitur ini.
- **FR-016**: `CONTRIBUTING.md` MUST tidak lagi mengundang kontribusi kode penilai `.ts`; kontribusi yang dibuka hanya tingkat 1 (typo, teks, artikel, glosarium).
- **FR-017**: Template PR MUST memuat pernyataan lisensi kontribusi (MIT untuk kode, CC BY-SA 4.0 untuk materi) dan checklist kepatuhan constitution.
- **FR-018**: README MUST menjelaskan cara instal, menjalankan, menguji, dan alur `main` → PR → `production`.

### Key Entities

- **Lockfile**: satu-satunya sumber versi dependensi yang dipasang di semua lingkungan.
- **Workflow CI**: daftar pemeriksaan yang wajib lulus sebelum merge ke `production`.
- **Aturan proteksi branch**: syarat merge untuk `production`.
- **Proyek Cloudflare Pages**: pengaturan branch produksi, perintah build, folder output, domain, dan aturan lewati build.
- **Kebijakan header**: isi `public/_headers`, termasuk CSP dan pengecualiannya.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Instalasi dari clone bersih lalu lint dan build lulus dalam satu percobaan, tanpa flag pengecualian.
- **SC-002**: 100% PR ke `production` menampilkan status CI; PR dengan CI gagal tidak dapat di-merge oleh siapa pun.
- **SC-003**: Perintah tes selesai kurang dari 60 detik di CI dan mencakup kondisi awal seluruh misi yang ada.
- **SC-004**: `lab.massbim.my.id` dapat diakses lewat HTTPS, dan pemeriksaan header menunjukkan CSP aktif.
- **SC-005**: Halaman Blog menampilkan Giscus dengan nol pelanggaran CSP di konsol.
- **SC-006**: Satu push yang hanya mengubah file dokumen tidak menambah hitungan build Cloudflare.
- **SC-007**: Tidak ada pernyataan di README, PRD, QA checklist, atau CONTRIBUTING yang bertentangan dengan constitution.

## Assumptions

- Pemilik punya akses admin ke repo `bimofakot/dev-lab` dan akun Cloudflare dengan paket Pages Free.
- Data misi masih berupa fungsi TypeScript di `src/data/curriculum.ts`; mengubahnya menjadi data adalah cakupan fitur 002, bukan fitur ini.
- Tes jalan pintas lengkap untuk misi 4.4, 5.2, 6.1, dan sejenisnya adalah cakupan fitur 002.
- Pengaturan Cloudflare, proteksi branch, dan domain dikerjakan pemilik lewat dasbor web mengikuti langkah di `tasks.md`; perubahan file dikerjakan AI Studio.
- Domain `massbim.my.id` dibeli di DomaiNesia, tetapi nameserver-nya sudah diarahkan ke Cloudflare dan DNS-nya dikelola di Cloudflare; subdomain `lab` cukup ditambahkan sebagai custom domain di proyek Cloudflare Pages tanpa mengubah apa pun di DomaiNesia.
