# Serah Terima Massbim Dev Lab

Diperbarui: 10 Desember 2026, 19.45 WIB. Posisi kode saat ditulis: `main` di `fc913c5`, `production` di `8f78228` (merge PR #3, isi sama dengan `main`).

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

**Selesai: T001 sampai T032.** Kotak centang di `tasks.md` sudah diperbarui.

Hasil verifikasi akhir (T032, dari screenshot pemilik 10 Des 2026):
- `lab.massbim.my.id` mengirim header `Content-Security-Policy` (mode tegas) dengan nilai sama seperti `public/_headers`.
- Rute misi yang dibuka langsung dan di-refresh (`/track/rest-api/mission/get-dasar-dan-field-mask`) menjawab `200 OK`.
- Push yang hanya mengubah dokumen (`bd37ba5`, `fc913c5`) dilewati Cloudflare ("No deployment available"); push kode (`adb5015`) tetap di-build.
- Konsol hanya berisi satu pelanggaran CSP: beacon `static.cloudflareinsights.com` (lihat temuan di bawah).

Temuan setelah verifikasi (tidak menghalangi):
- Header keamanan di situs live tidak sama dengan `_headers`: terkirim `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: same-origin`, ditambah `X-Xss-Protection: 1; mode=block` dan `Expect-CT`. Polanya cocok dengan Cloudflare *Managed Transforms → Add security headers* di level domain `massbim.my.id`, yang menimpa nilai dari repo. CSP `frame-ancestors 'none'` tetap berlaku. Perlu diputuskan: matikan pengaturan domain itu (berdampak ke subdomain lain) atau biarkan dan catat.
- Beacon Cloudflare Web Analytics disuntikkan dari level domain dan diblokir CSP. Masih ditunda bersama keputusan statistik pengunjung.
- Komentar Giscus di halaman Blog belum terlihat di screenshot verifikasi; cek sekali saat sempat.

## Setelah fitur 001

**Langkah berikutnya: fitur 002** (termasuk tes jalan pintas penilai), lalu 003 dan 007. Isi 003 dan 007 belum tercatat di sini, tanyakan ke pemilik. Setelah itu desain halaman dan detail bab SQL.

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
