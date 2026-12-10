# Serah Terima Massbim Dev Lab

Diperbarui: 10 Desember 2026, 16.45 WIB. Posisi kode saat ditulis: `main` di commit `adb5015`.

## Untuk Claude yang melanjutkan

Baca berurutan: file ini, `.specify/memory/constitution.md`, `AGENTS.md`, lalu `specs/001-fondasi-repo-ci-deploy/` (spec, plan, tasks). Cocokkan status di bawah dengan isi repo dan `git log` sebelum melanjutkan; jika berbeda, repo yang benar. Jawab dalam bahasa Indonesia.

## Cara kerja

- Claude menulis dokumen Spec Kit dan memverifikasi lewat clone repo. AI Studio menulis kode. Pemilik mengerjakan GitHub web dan dasbor Cloudflare.
- Perintah ke AI Studio diawali "Baca AGENTS.md. Kerjakan tugas T0xx dari specs/.../tasks.md".
- Setiap file baru disertai cara menaruhnya: tambah lewat GitHub web dulu, lalu Pull di AI Studio.
- Pesan commit jangan terlalu ringkas: judul, lalu rincian apa yang berubah dan alasannya. Ganti usulan pesan otomatis AI Studio.
- Sebelum push dari AI Studio: kirim screenshot "changed files" dan cocokkan. Jangan pernah Force push.
- Pull di AI Studio tidak menghapus file yang sudah dihapus di GitHub. Hapus manual di AI Studio.
- `package-lock.json` buatan AI Studio pernah tidak lengkap. Periksa setiap kali dependensi berubah.

## Status fitur 001

Selesai: T001 sampai T030 (npm, Vitest 39 tes, dokumen sinkron, branch `production` terlindungi, Cloudflare Pages `massbimdevlab`, `lab.massbim.my.id` aktif, CSP tegas dan Zod `jitless` di `main`). Kotak centang di `tasks.md` belum diperbarui.

CSP tegas sudah diuji di salinan lokal tanpa pelanggaran (beranda, misi 2.1, satu artikel blog, sandbox). Giscus belum bisa diuji dari sana. `production` masih memakai CSP mode uji sampai T031.

Sisa:

1. Pastikan `ci` untuk commit `adb5015` hijau (belum dikonfirmasi saat file ini ditulis).
2. Cek `main.massbimdevlab.pages.dev` (beranda, satu misi, satu artikel blog): komentar Giscus tampil rapi, konsol tanpa pelanggaran selain beacon Cloudflare.
3. **T031:** PR dengan base `production`, compare `main`, tunggu `ci` hijau, pilih "Create a merge commit".
4. **T032:** verifikasi header CSP di `lab.massbim.my.id`, rute misi tidak 404 saat di-refresh, push dokumen tidak memicu build.

## Setelah fitur 001

Urutan: fitur 002 (termasuk tes jalan pintas penilai), 003, 007. Isi 003 dan 007 belum tercatat di sini, tanyakan ke pemilik. Setelah itu desain halaman dan detail bab SQL.

Catatan kecil:
- Teks beranda menampilkan tanda bintang mentah (`*RFC 9457*` dan lainnya) di `src/pages/LandingPage.tsx`.
- Statistik pengunjung ditunda: Cloudflare Web Analytics (perlu izin CSP dan penyesuaian halaman Privasi) dan Google Search Console (verifikasi lewat DNS). Beacon yang muncul di konsol kemungkinan dari pengaturan level domain.

## Keputusan produk

- Dunia Kodepolis, maskot Ping, tagline "Praktik dulu, paham kemudian".
- 8 bab inti dengan boss per bab (Penjaga Gerbang sampai Raja Insiden). 31 langkah sekarang, 33 setelah 2 misi baru (Bab 3 dan 7).
- Prioritas: benarkan penilaian misi dulu, baru rasa game dan animasi.
- XP 10/20/30, bonus percobaan pertama +5, tanpa booster, total per akun, tidak pernah turun. Isi Contoh: XP separuh; mengulang tanpa bantuan menambah selisihnya satu kali.
- Pangkat per materi (Pendatang sampai Arsitek) dihitung dari bab dan ujian yang diselesaikan, bukan XP; tidak pernah turun.
- Ujian bab boleh dilewati untuk lanjut. Sertifikat hanya jika semua dikerjakan dan semua ujian lulus. Ujian tanpa petunjuk; soal privat, dinilai server.
- Jeda ujian: 3 kesempatan, lalu jeda 30 menit, naik 30 menit tiap putaran gagal, batas atas usulan 2 jam; reset jam 00.00 waktu setempat.
- Muat ulang tidak menambah kesempatan. Sertifikat lama tetap sah berlabel versi. Progres lama dipindah, tetapi bukan bukti kelulusan.
- Streak target harian kecil, reset 00.00, maksimal 2 streak freeze (angka masih usulan). Target harian opsional 3 tingkat (usulan).
- Badge bertema kemahiran dan temuan; daftarnya dibuat setelah materi final.
- Bab baru menjadi bab lanjutan/pilihan. Sertifikat v2 hanya jika bab baru jadi inti atau lebih dari sekitar sepertiga isi inti berubah. Kode misi tetap.
- Akun dan sertifikat menyusul setelah lab matang. Daftar akun baru diminta di tahap capstone/sertifikat.
- Alur pengguna baru: coba satu request tanpa login, mulai, tanya pengalaman, kuis penempatan (hanya yang sudah pernah), pengenalan, bab dan misi, ujian, lanjutkan belajar.
- Materi berikutnya: SQL, lalu Git. Linux CLI belum diputuskan. Misi kontributor berupa data, bukan kode.
- Tema mengikuti pengaturan perangkat.
- Referensi desain: W3Schools, TryHackMe, Duolingo, Brilliant, dan sumber lain.
