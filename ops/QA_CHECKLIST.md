# QA Checklist Ringkas — Massbim Dev Lab (`lab.massbim.my.id`)

## Milestone Rilis 1 — Core Lab & Knowledge Hub (100% Browser)

### Sudah terverifikasi lewat kode, tes otomatis (147 tes), & cek HTTP live
- [x] **Akses tanpa login & cakupan materi:** 8 Bab (31 langkah saat ini, menjadi 33 setelah 2 misi baru di Bab 3 dan Bab 7), *Sandbox*, dan *Blog* terbuka tanpa login maupun modal pemblokir.
- [x] **Keamanan simulator:** nol `fetch()` keluar di simulator (*Anti-SSRF*); input dan path dibersihkan dari `__proto__`, `constructor`, dan `prototype` (*Anti-Prototype Pollution*).
- [x] **Penilaian jujur & anti jalan pintas:** 25 misi JSON (0 fungsi) tervalidasi Zod, dinilai dari jejak langkah + `sessionStorage` terpisah dari Sandbox, dan seluruh kunci, kondisi awal, serta jalan pintas lulus `npm test`.
- [x] **Fitur belajar & workbench:** *Micro-Drill* (Bab 1), *Quick-Fill* berlangkah (Bab 2–3), *3-Level Socratic Hints* (Bab 4–6), *Mini OpenAPI* (Bab 7–8), *Placement Quiz*, *Code Snippet* (`cURL`, `fetch`, `Axios`, `Python`), *Share URL* `lz-string`, *Webhook HMAC*, serta `Ctrl + K`.
- [x] **Penyimpanan & aksesibilitas dasar:** `massbim_lab_v3` (maks 25 riwayat, potong >25 KB, ekspor/impor Zod), tema mengikuti pengaturan perangkat dengan tombol pengganti (*Daylight Studio* & *Midnight Lab*), `prefers-reduced-motion`, `aria-live="polite"`, *Skip to Content*, tombol `Esc`, dan `@media print`.
- [x] **CSP & rute produksi:** `Content-Security-Policy` aktif dan rute misi langsung menjawab `200 OK` di `lab.massbim.my.id`.

### Cek cepat pemilik di peramban (tinggal 3 butir)
- [ ] **Blog & Giscus:** buka satu artikel di `lab.massbim.my.id/blog` — pastikan komentar **Giscus tampil di Blog** dan tombol **"Coba Request Ini di Lab"** membuka Workbench.
- [ ] **CSP aktif, konsol tanpa pelanggaran:** buka F12 di Beranda, satu halaman misi, dan Blog — pastikan tidak ada error atau pelanggaran CSP di konsol.
- [ ] **Tampilan & responsif:** cek sekilas tema terang/gelap serta layout di layar HP dan desktop.

---

## Milestone Rilis 2 — Backend, Akun & Sertifikat (Rencana Berikutnya)
- [ ] **Auth & Sync:** Google & GitHub OAuth, *Union-Merge Sync*, dan *logout hygiene*.
- [ ] **Ujian, Sertifikat & UU PDP:** Ujian bab dinilai server, *Spaced Repetition*, `/verify/:certificateCode`, ekspor & hapus akun penuh.

## Milestone Rilis 3 — Multi-Track & Kontributor (Jangka Menengah)
- [ ] **Materi lanjutan & kontributor:** **SQL, lalu Git** (Linux CLI belum diputuskan) dalam *Web Worker*, serta alur kontributor misi berbasis data.
