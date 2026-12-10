## Ringkasan Perubahan

Jelaskan singkat masalah yang diselesaikan atau materi yang diperbarui.

## Jenis Perubahan

- [ ] Perbaikan *typo* / kejelasan teks / glosarium / artikel blog (tingkat 1)
- [ ] Perbaikan bug / tampilan UI / aksesibilitas
- [ ] Pembaruan dokumentasi / konfigurasi

## Pernyataan Lisensi Kontribusi

- [ ] Saya menyetujui bahwa kontribusi kode dirilis di bawah lisensi **MIT**, dan kontribusi materi kurikulum, studi kasus, glosarium, serta artikel edukasi dirilis di bawah lisensi **CC BY-SA 4.0**.

## Checklist Verifikasi & Kepatuhan Constitution

- [ ] `npm run lint` lolos tanpa error TypeScript
- [ ] `npm run build` berhasil membangun bundel produksi
- [ ] `npm test` lulus seluruh pengujian
- [ ] Tidak ada rahasia/*secret* atau variabel lingkungan selain awalan `VITE_`
- [ ] Tidak menyentuh blok `"Do not modify"` / `"Do not remove"` di `vite.config.ts`, skrip `dev` di `package.json`, maupun field terlarang di `metadata.json`
- [ ] Tampilan dicek pada tema Daylight Studio (terang) dan Midnight Lab (gelap)
- [ ] Jika mengubah UI atau `_headers`: konsol peramban bebas error/pelanggaran CSP dan Giscus di `/blog` tetap tampil
