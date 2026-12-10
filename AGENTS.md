# Aturan Agen untuk Massbim Dev Lab

Berlaku hanya untuk repo ini. Aturan tertinggi: `.specify/memory/constitution.md`.

## Selalu berlaku
1. Riset dan tanya dulu. Jika ada yang ambigu, tanya singkat; jangan menebak.
2. Saat perancangan (tanpa perintah "kerjakan tugas"), jangan mengubah kode apa pun.
3. Jangan mengubah blok bertanda "Do not modify" / "Do not remove" di vite.config.ts, skrip dev di package.json, dan metadata.json.
4. Jangan menambah variabel lingkungan selain yang berawalan VITE_, dan jangan menaruh rahasia di dalamnya.
5. Jangan menghapus file apa pun (termasuk lockfile) kecuali tugas menyebutnya.

## Mode Eksekusi (saat saya menulis "kerjakan tugas T0xx")
1. Baca dulu constitution dan spec.md, plan.md, tasks.md fitur yang saya sebut di folder specs/.
2. Kerjakan hanya tugas yang saya sebut. Jangan mengubah keputusan di spec.
3. Jangan membaca atau menulis ulang seluruh file besar (mis. src/data/curriculum.ts); sebut file/fungsi yang disentuh.
4. Setelah selesai: tulis daftar file yang diubah dan cara mengeceknya. Jangan mengubah apa pun di luar tugas.

## Cek standar
`npm run lint`, `npm run build`, `npm test`