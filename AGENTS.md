# Aturan Agen untuk Massbim Dev Lab

Berlaku hanya untuk repo ini. Aturan tertinggi: `.specify/memory/constitution.md`.

## Selalu berlaku
1. Riset kode nyata dan referensi standar di internet (RFC, dokumentasi resmi, pola lab industri seperti PortSwigger/TryHackMe/Postman/Hurl) sebelum mengambil keputusan teknis atau pedagogis; jangan menebak. Jika masih ada yang ambigu setelah riset, tanya singkat.
2. Saat perancangan (tanpa perintah "kerjakan tugas"), jangan mengubah kode apa pun (`src/`, `tests/`, konfigurasi build/paket).
3. Jangan mengubah blok bertanda "Do not modify" / "Do not remove" di `vite.config.ts`, skrip `dev` di `package.json`, dan `metadata.json`.
4. Jangan menambah variabel lingkungan selain yang berawalan `VITE_`, dan jangan menaruh rahasia di dalamnya.
5. Jangan menghapus file apa pun (termasuk lockfile) kecuali tugas menyebutnya.

## Alur kerja di Google AI Studio
1. **Riset & Rencana (berjenjang)**: baca `constitution.md`, `spec.md`, `plan.md`, kode terkait di `src/`/`tests/`, serta referensi standar di internet, lalu susun atau kunci `tasks.md` dalam **fase-fase** yang terpecah menjadi tugas `T0xx`.
2. **Eksekusi Fleksibel (per tugas atau per fase)**: kerjakan hanya saat diperintah `"kerjakan tugas T0xx"` (atau kelompok tugas) maupun `"kerjakan Phase X"` sesuai pilihan pemilik.
3. **Verifikasi Lokal vs Push ke `main`**: setiap tugas/fase wajib lulus cek lokal (`lint`, `build`, `test`, dan preview AI Studio bila menyentuh UI). Kapan push ke `main` (untuk menguji GitHub Actions CI + Cloudflare Preview sebelum PR ke `production`) sepenuhnya diputuskan oleh pemilik. Sebelum push, cocokkan daftar *changed files* dan tulis pesan commit yang jelas.

## Mode Eksekusi (saat saya menulis "kerjakan tugas T0xx" atau "kerjakan Phase X")
1. Baca dulu constitution dan `spec.md`, `plan.md`, `tasks.md` fitur yang saya sebut di folder `specs/`.
2. Kerjakan hanya tugas atau fase yang saya sebut. Jangan mengubah keputusan di spec.
3. Jangan membaca atau menulis ulang seluruh file besar (mis. `src/data/curriculum.ts`); sebut file/fungsi yang disentuh.
4. Setelah selesai: jalankan cek standar, lalu tulis daftar file yang diubah dan cara mengeceknya. Jangan mengubah apa pun di luar tugas/fase tersebut.

## Cek standar
`npm run lint`, `npm run build`, `npm test`