# Massbim Dev Lab Constitution

Lab praktik REST API, HTTP, dan materi developer berbahasa Indonesia (`lab.massbim.my.id`, repo `bimofakot/dev-lab`). Dokumen ini adalah aturan tertinggi proyek. Setiap `spec.md`, `plan.md`, `tasks.md`, dan setiap perubahan kode WAJIB mematuhinya.

## Core Principles

### I. Praktik Aman di Browser (NON-NEGOTIABLE)
- Rilis 1 berjalan 100% di browser, tanpa login dan tanpa modal pemblokir.
- Simulator DILARANG memanggil `fetch()` ke host luar (Anti-SSRF), memakai `window.alert`, atau menampilkan telemetry palsu.
- Input pengguna WAJIB dibersihkan dari `__proto__`, `constructor`, dan `prototype` (Anti-Prototype Pollution).
- Progres disimpan lokal (`massbim_lab_v3`) dengan ekspor/impor JSON tervalidasi Zod. Kode misi yang sudah dipakai TIDAK BOLEH diubah; perubahan nama memakai alias.

### II. Penilaian yang Jujur (NON-NEGOTIABLE)
- Misi dinilai dari perilaku nyata (hasil dan jejak langkah), bukan dari jalan pintas. Setiap misi WAJIB punya: kunci yang lulus, kondisi awal yang tidak lulus, dan minimal satu jalan pintas yang harus gagal, semuanya diuji otomatis.
- Ujian bab (boss) berupa praktik. Sertifikat hanya diterbitkan dari ujian yang dinilai server. Soal ujian dan boss TIDAK BOLEH ada di repo publik.
- Pangkat berasal dari kemajuan dan tidak pernah turun. XP total per akun; pangkat, progres, dan sertifikat per materi.
- Misi dari contributor berupa data (tujuan + syarat lulus dari katalog pemeriksa), bukan kode. Kode `.ts` dari luar DILARANG masuk lewat jalur misi.

### III. Bahasa dan Nada
- Narasi berbahasa Indonesia dengan sapaan "kamu": ramah, santai, tidak menegur atau mengejek.
- Istilah standar industri tetap bahasa Inggris (Endpoint, Payload, Header, Status Code, Idempotency-Key, dan sejenisnya).
- Metafora dunia Kodepolis hanya untuk suasana (nama kawasan, pembuka, nama boss). Penjelasan teknis dan soal ujian WAJIB memakai istilah asli.

### IV. Ramah untuk Semua Pengguna
- Kontras teks minimal 4,5:1; dapat dioperasikan dengan keyboard; hormati `prefers-reduced-motion`; informasi penting tidak hanya bergantung pada warna.
- Tema terang dan gelap mengikuti pengaturan perangkat, dengan tombol pengganti. Panel editor dan terminal tetap gelap.
- Responsif: mobile (<768px), laptop (768–1279px), desktop (>=1280px).

### V. Sederhana dan Terverifikasi
- Satu tugas, satu perubahan kecil yang terarah. Dependensi baru WAJIB beralasan tertulis.
- `npm run lint` dan `npm run build` WAJIB lulus sebelum push; penilai misi WAJIB punya tes.
- Keputusan di `spec.md` tidak diubah diam-diam oleh agen. Ada ketidakjelasan: tanya, jangan menebak.

## Batasan Teknis dan Platform

- **Stack:** React 19, TypeScript, React Router 7, Vite 8, Tailwind CSS 4, Zod, `lz-string`, Web Crypto. Perubahan stack WAJIB lewat `plan.md`.
- **Google AI Studio:** DILARANG mengubah blok bertanda "Do not modify" dan "Do not remove" di `vite.config.ts`, skrip `dev` (port 3000, host 0.0.0.0), dan `metadata.json`. AI Studio dapat mengubah `vite.config.ts`, `.env.example`, dan lockfile saat import; diff WAJIB ditinjau sebelum push.
- **Variabel lingkungan:** hanya yang berawalan `VITE_`, dianggap publik, dan semuanya opsional dengan nilai bawaan. DILARANG menaruh rahasia di dalamnya.
- **Paket:** satu pengelola paket dan satu lockfile yang di-commit.
- **Lisensi:** kode MIT; materi kurikulum, studi kasus, glosarium, dan artikel CC BY-SA 4.0. Setiap PR menyatakan lisensi kontribusi; DCO penuh saat jalur misi contributor dibuka. Folder konten dipisah dari kode saat misi menjadi data.
- **Header keamanan:** `_headers` memuat header dasar dan `Content-Security-Policy` (dengan pengecualian untuk Giscus).
- **Cakupan:** akun, sinkron awan, dan sertifikat publik (Rilis 2) di luar cakupan sampai ada fiturnya sendiri.

## Alur Kerja dan Quality Gates

- **Alur:** Claude menulis dokumen; Google AI Studio membangun kode sesuai dokumen; GitHub untuk push dan CI; Cloudflare Pages untuk deploy.
- **Branch:** `main` adalah default, tempat AI Studio bekerja dan menghasilkan preview. `production` hanya menerima PR dari `main` setelah CI lulus, tanpa force push, dengan "Include administrators". Cloudflare Pages memakai `production` sebagai branch produksi. Force push ke branch mana pun DILARANG.
- **CI:** GitHub Actions memakai `pull_request` (BUKAN `pull_request_target`): lint, build, validasi misi, tes. Perubahan di `.github/workflows/` dari luar ditinjau khusus pemilik.
- **Anggaran build:** Cloudflare Pages Free memberi 500 build per bulan dan tiap push dihitung. Push dilakukan setelah satu tugas selesai dan dicek; perubahan dokumen saja melewati build.
- **Aturan untuk agen eksekusi:** baca constitution dan dokumen fitur aktif; kerjakan hanya tugas yang disebut; sebut file dan fungsi yang diubah, tanpa membaca seluruh file besar seperti `curriculum.ts`; laporkan file yang diubah dan cara mengeceknya.
- **Struktur dokumen:** constitution di `.specify/memory/constitution.md`; tiap fitur di `specs/NNN-nama-fitur/` berisi `spec.md`, `plan.md`, `tasks.md`.

## Governance

- Constitution ini mengungguli semua praktik dan dokumen lain, termasuk `docs/PRD_v2.md` yang diarsipkan ke `catatan/`.
- Perubahan constitution WAJIB dicatat (apa, kenapa, dampak) dan menaikkan versi. Perubahan prinsip yang menghapus aturan = MAJOR; menambah atau memperjelas = MINOR; perbaikan kata = PATCH.
- Setiap PR dan setiap `plan.md` WAJIB memeriksa kepatuhan; penyimpangan harus dibenarkan tertulis di `plan.md`.

**Version**: 1.0.0 | **Ratified**: 2026-12-10 | **Last Amended**: 2026-12-10
