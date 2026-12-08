# Catatan Struktur & Alur Sinkronisasi (`bimofakot/dev-lab`)

Folder `catatan/` menyimpan arsip dan referensi internal proyek agar tetap terorganisasi tanpa ikut terbawa ke folder `public/` saat build produksi (`dist/`).

## Isi Folder `catatan/`
- `prd-v1-referensi.md`: Arsip draf awal PRD sebelum diaudit dan disempurnakan menjadi `docs/PRD_v2.md`.
- `catatan-sinkronisasi.md`: Panduan alur sinkronisasi repositori lintas lingkungan kerja.

## Alur Kerja Sinkronisasi
1. **GitHub (`bimofakot/dev-lab`)** menjadi *Single Source of Truth* untuk kode dan dokumen.
2. **Lokal / Editor:** `git pull origin main`, ubah kode, jalankan `npm run lint && npm run build`, lalu `git push origin main`.
3. **Import ke Project App Baru:** Hubungkan langsung ke repo `bimofakot/dev-lab` setelah di-push agar seluruh riwayat dan struktur tetap sinkron.
4. **Live Hosting (Cloudflare Pages):**
   - Build command: `npm run build`
   - Output directory: `dist`
   - Konfigurasi SPA fallback & header keamanan sudah tersedia otomatis di `public/_redirects` dan `public/_headers`.
