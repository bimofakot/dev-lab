# Feature Specification: Penilaian Misi Berbasis Data dan Anti Jalan Pintas

**Feature Folder**: `specs/002-penilaian-misi-berbasis-data/`

**Branch Kerja**: `main` (proyek ini tidak memakai branch per fitur; lihat constitution, Alur Kerja)

**Created**: 2026-12-10

**Status**: Disetujui

**Input**: Ubah syarat lulus 25 misi REST API dari fungsi TypeScript menjadi data yang dinilai oleh katalog pemeriksa, nilai misi dari jejak langkah (bukan hanya request terakhir), dan lengkapi setiap misi dengan kunci, kondisi awal, dan minimal satu jalan pintas yang diuji otomatis, sesuai constitution prinsip II.

## Latar Belakang (kondisi repo per `faf682a`)

- Syarat lulus ada di `src/data/curriculum.ts` sebagai fungsi `evaluate(req, res, state)` per assertion (38 fungsi untuk 25 misi). Fungsi hanya melihat **satu request terakhir**.
- Banyak pemeriksaan URL memakai `url.includes(...)`, sehingga teks target bisa diselipkan di query string (contoh: `/v1/orders?x=/v1/products/prod_01`).
- Jalan pintas yang sudah terlihat:
  - **4.4** (refresh token): langsung `GET /v1/orders` dengan token aktif yang lain, tanpa pernah memanggil `POST /v1/auth/refresh`.
  - **5.2** (410 Gone): langsung `GET /v1/products` tanpa pernah membuka endpoint lama dan membaca header `Link`.
  - **6.1** (BOLA): langsung ke endpoint aman `ord_102` tanpa membuktikan kebocoran di endpoint rentan.
  - **3.5** (202 + polling): skenario sendiri mengizinkan "langsung poll" tanpa `POST` ekspor.
- Hanya 10 dari 25 misi punya kunci (`quickFillRequest`); 15 misi lainnya belum bisa dibuktikan bisa diluluskan.
- Tes dari fitur 001 (`tests/missions.grading.test.ts`) baru memeriksa kondisi awal semua misi dan kunci 10 misi.

Referensi pola: alat uji HTTP deklaratif seperti Hurl menyusun pemeriksaan sebagai pasangan *query* (status, header, isi JSON) dan *predicate* (sama dengan, berisi, ada, jumlah), dan mendukung rangkaian beberapa request dengan nilai yang ditangkap dari respons sebelumnya. Pola yang sama dipakai di sini sebagai "katalog pemeriksa".

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Misi tidak bisa diluluskan lewat jalan pintas (Priority: P1) 🎯

Pelajar yang mengerjakan misi hanya lulus bila benar-benar melakukan langkah yang diajarkan, termasuk urutannya. Mengetik URL tujuan akhir secara langsung, menyelipkan teks di query string, atau memakai token lain tidak membuat misi lulus.

**Why this priority**: Constitution prinsip II (NON-NEGOTIABLE). Penilaian yang bisa dicurangi membuat XP, pangkat, dan nantinya sertifikat tidak bermakna. Prioritas produk yang sudah disetujui: benarkan penilaian dulu, baru rasa game.

**Independent Test**: Untuk misi 4.4, kirim langsung `GET /v1/orders` dengan `Bearer ms_tok_kasir_active` tanpa refresh; misi tidak lulus. Lalu kerjakan langkah lengkap (request awal 401, refresh, ulangi dengan token baru); misi lulus.

**Acceptance Scenarios**:

1. **Given** misi berlangkah banyak (3.5, 4.4, 5.2, 6.1, dan sejenisnya), **When** pelajar hanya mengirim request langkah terakhir, **Then** syarat urutan tampil belum terpenuhi dan misi tidak lulus.
2. **Given** misi mana pun, **When** URL target hanya muncul di query string atau fragmen, **Then** pemeriksaan path tidak terpenuhi.
3. **Given** misi 4.4, **When** pelajar memakai token yang tidak berasal dari respons refresh di jejak langkahnya, **Then** syarat "token hasil refresh" tidak terpenuhi.
4. **Given** pelajar mengerjakan langkah dengan benar dan berurutan, **When** langkah terakhir dikirim, **Then** semua syarat terpenuhi dan misi lulus seperti biasa.
5. **Given** pelajar menekan "Reset Misi", **When** jejak dihapus, **Then** semua syarat kembali belum terpenuhi.

---

### User Story 2 - Syarat lulus misi berupa data, bukan kode (Priority: P1)

Setiap misi mendefinisikan tujuan dan syarat lulusnya sebagai data yang memilih pemeriksa dari katalog tetap. Penambahan atau perubahan misi tidak memerlukan menulis fungsi TypeScript.

**Why this priority**: Constitution prinsip II melarang kode `.ts` dari luar masuk lewat jalur misi; contributor tingkat 2 baru dibuka setelah misi menjadi data, katalog pemeriksa tersedia, dan ada tes. Fitur ini adalah prasyaratnya.

**Independent Test**: Periksa definisi satu misi; isinya hanya nilai (teks, angka, daftar, objek), tanpa fungsi. Ubah satu nilai syarat di data (misal status yang diharapkan); hasil penilaian berubah tanpa menyentuh kode penilai.

**Acceptance Scenarios**:

1. **Given** seluruh 25 misi, **When** definisinya diperiksa, **Then** tidak ada satu pun syarat lulus yang berupa fungsi.
2. **Given** definisi misi yang salah bentuk (pemeriksa tidak dikenal, field wajib hilang, nilai tidak valid), **When** validasi data dijalankan di tes dan CI, **Then** validasi gagal dengan pesan yang menyebut kode misi dan syarat yang salah.
3. **Given** definisi misi berasal dari data, **When** dimuat di browser, **Then** tidak ada kode dari data yang dieksekusi (tanpa `eval`, `new Function`, atau sejenisnya) dan input tetap dibersihkan dari `__proto__`, `constructor`, `prototype`.
4. **Given** label dan pesan syarat, **When** ditampilkan di halaman misi, **Then** daftar syarat dan penjelasannya tetap sama atau lebih jelas daripada sekarang.

---

### User Story 3 - Setiap misi punya tiga bukti otomatis (Priority: P1)

Untuk setiap misi, tes otomatis membuktikan: kunci lulus, kondisi awal tidak lulus, dan minimal satu jalan pintas gagal.

**Why this priority**: Constitution prinsip II dan V mewajibkannya; tanpa tes ini, perubahan penilai berikutnya bisa membuka celah tanpa ketahuan.

**Independent Test**: Jalankan `npm test`; untuk ke-25 misi terlihat tiga kelompok tes. Ubah sementara satu syarat agar terlalu longgar; tes jalan pintas misi itu gagal.

**Acceptance Scenarios**:

1. **Given** setiap misi, **When** tes dijalankan, **Then** kuncinya (satu atau beberapa langkah berurutan) meluluskan semua syarat.
2. **Given** setiap misi, **When** tes dijalankan, **Then** `initialRequest` saja tidak meluluskan misi.
3. **Given** setiap misi, **When** tes dijalankan, **Then** setiap jalan pintas yang tercatat untuk misi itu tidak meluluskan misi.
4. **Given** misi tanpa jalan pintas tercatat, **When** validasi dijalankan, **Then** validasi gagal.

---

### User Story 4 - Progres lama tetap aman (Priority: P2)

Pelajar yang sudah menyelesaikan misi sebelum fitur ini tetap melihat misi itu selesai dengan XP yang sama, dan cadangan JSON lama tetap bisa diimpor.

**Why this priority**: Constitution prinsip I: kode misi tidak boleh berubah, progres disimpan lokal `massbim_lab_v3`. Penilaian yang lebih ketat tidak boleh menghapus kemajuan.

**Independent Test**: Impor cadangan JSON berisi misi 4.4 selesai (dibuat sebelum fitur ini); setelah fitur ini, misi 4.4 tetap tercatat selesai dengan XP sama.

**Acceptance Scenarios**:

1. **Given** progres tersimpan sebelum fitur ini, **When** halaman dimuat, **Then** status selesai dan XP tidak berubah dan tidak dinilai ulang.
2. **Given** semua `itemCode` dan `slug`, **When** dibandingkan dengan `tests/fixtures/item-codes.json`, **Then** tidak ada yang berubah atau hilang.
3. **Given** cadangan JSON lama, **When** diimpor, **Then** impor lulus validasi Zod seperti sebelumnya.

---

### User Story 5 - Pelajar tahu langkah mana yang kurang (Priority: P3)

Di halaman misi, pelajar melihat syarat mana yang sudah terpenuhi dari langkah sebelumnya dan langkah mana yang belum, sehingga misi berlangkah banyak tidak terasa "gagal tanpa alasan".

**Why this priority**: Penilaian yang lebih ketat tanpa umpan balik membuat pelajar bingung. Nada mengikuti constitution prinsip III: ramah, tidak menegur.

**Independent Test**: Di misi 5.2, kirim `GET /v1/products` langsung; syarat "buka endpoint lama dan baca header Link" tampil belum terpenuhi dengan petunjuk singkat, bukan sekadar tanda silang.

**Acceptance Scenarios**:

1. **Given** syarat yang bergantung pada langkah sebelumnya, **When** belum terpenuhi, **Then** labelnya menyebut langkah yang perlu dikerjakan dulu.
2. **Given** syarat sudah terpenuhi di langkah sebelumnya, **When** pelajar mengirim request berikutnya, **Then** syarat itu tetap tampil terpenuhi (tidak hilang karena request terakhir berbeda).
3. **Given** informasi lulus/belum, **When** ditampilkan, **Then** tidak hanya dibedakan dengan warna (constitution prinsip IV).

---

### Edge Cases

- Pelajar memuat ulang halaman di tengah misi berlangkah banyak: jejak langkah dan state virtual misi dipulihkan dari `sessionStorage`; jejak hilang saat tab ditutup dan tidak ikut cadangan JSON (diputuskan pemilik 10 Des 2026).
- Pelajar memakai "Isi Contoh" (Quick-Fill) di misi berlangkah banyak: tombol mengisi langkah kunci berikutnya yang belum dikerjakan, dengan label nomor langkah (diputuskan pemilik 10 Des 2026).
- Pelajar mengirim request ke misi lain di tab Sandbox: jejak Sandbox tidak ikut ke jejak misi.
- Huruf besar/kecil nama header (`authorization` vs `Authorization`) dianggap sama; nilai header dibandingkan persis kecuali syarat menyatakan lain.
- Variabel seperti `{{base_url}}` dan `{{token}}` dinilai setelah diganti nilainya, dan nilai variabel yang diisi pelajar sendiri tidak dianggap "token hasil refresh" kecuali nilainya memang datang dari respons refresh di jejak.
- Request ke host selain host virtual tetap ditolak simulator (Anti-SSRF) dan tidak memenuhi syarat apa pun.
- Jejak yang sangat panjang (pelajar mencoba-coba puluhan kali): penilaian tetap cepat dan jejak dibatasi wajar.
- Misi yang sudah lulus lalu dikerjakan ulang: tidak menambah XP lagi (aturan XP yang ada tetap berlaku).

## Requirements *(mandatory)*

### Functional Requirements

**Data misi dan katalog pemeriksa**

- **FR-001**: Syarat lulus setiap misi MUST berupa data yang merujuk pemeriksa dari katalog tetap; fungsi `evaluate` MUST tidak lagi dipakai di definisi misi.
- **FR-002**: Katalog pemeriksa MUST mencakup minimal: method request; path request (dibandingkan pada path yang sudah di-parse, bukan pencarian teks pada URL utuh); query parameter; header request (nama tanpa membedakan huruf besar/kecil); field di body JSON request; status respons; header respons; field di body JSON respons (ada, tidak ada, sama dengan, jumlah anggota, daftar kunci); dan nilai di state virtual.
- **FR-003**: Katalog MUST menyediakan pemeriksa jejak: "langkah X sudah terjadi sebelum langkah Y" dan "nilai di request ini berasal dari respons langkah sebelumnya" (contoh: token hasil refresh).
- **FR-004**: Predikat yang diizinkan MUST terbatas pada daftar tetap (sama dengan, tidak sama dengan, berisi, salah satu dari, ada, tidak ada, lebih besar/kecil, jumlah). Ekspresi reguler dari data MUST tidak dieksekusi.
- **FR-005**: Setiap syarat MUST punya `id` unik dalam misinya, label berbahasa Indonesia, dan teks "yang diharapkan" untuk ditampilkan.
- **FR-006**: Definisi misi MUST divalidasi skema (Zod) di tes dan CI; validasi gagal MUST menyebut `itemCode` dan `id` syarat.
- **FR-007**: Data misi (tujuan dan syarat) MUST dipisah dari kode penilai sesuai constitution ("folder konten dipisah dari kode saat misi menjadi data"). Lokasi dan format file ditetapkan di `plan.md`.

**Penilaian dari jejak langkah**

- **FR-008**: Penilai MUST menerima jejak langkah misi (daftar request dan respons berurutan sejak misi dibuka atau di-reset), bukan hanya request terakhir.
- **FR-009**: Syarat yang sudah terpenuhi oleh langkah sebelumnya MUST tetap tercatat terpenuhi selama jejak belum di-reset.
- **FR-010**: "Reset Misi" MUST mengosongkan jejak dan state virtual misi itu.
- **FR-011**: Jejak MUST hanya berisi request yang dikirim dari halaman misi itu.
- **FR-011a**: Jejak langkah dan state virtual misi MUST disimpan di `sessionStorage` per misi, dipulihkan saat halaman dimuat ulang, dan dihapus oleh "Reset Misi".
- **FR-011b**: Untuk misi `quick-fill`, "Isi Contoh" MUST mengisi langkah kunci berikutnya yang belum dikerjakan.
- **FR-012**: Misi 3.5 MUST mensyaratkan `POST` ekspor sebelum polling; teks skenario disesuaikan (hapus "atau langsung poll").

**Kunci, kondisi awal, dan jalan pintas**

- **FR-013**: Setiap misi MUST punya kunci berupa satu atau beberapa langkah berurutan. Untuk misi ber-`helpTier` `socratic`, kunci hanya dipakai tes dan tidak ditampilkan sebagai Isi Contoh.
- **FR-014**: Setiap misi MUST punya minimal satu jalan pintas tercatat (satu atau beberapa langkah) yang harus gagal. Misi 3.5, 4.4, 5.2, dan 6.1 MUST memuat jalan pintas yang disebut di Latar Belakang.
- **FR-015**: Tes MUST membuktikan untuk ke-25 misi: kunci lulus, `initialRequest` tidak lulus, setiap jalan pintas tidak lulus.
- **FR-016**: Validasi MUST gagal bila ada misi tanpa kunci atau tanpa jalan pintas.

**Kompatibilitas**

- **FR-017**: `itemCode`, `slug`, urutan, XP, dan teks yang tampil ke pelajar MUST tidak berubah, kecuali label syarat yang diperjelas dan skenario 3.5 (FR-012).
- **FR-018**: Progres dan cadangan JSON yang ada MUST tetap terbaca tanpa dinilai ulang.
- **FR-019**: Format data MUST mampu menampung 2 misi baru yang sudah disetujui (aman & idempoten di Bab 3, Webhook & HMAC di Bab 7) tanpa mengubah katalog secara mendasar; isi kedua misi itu di luar cakupan fitur ini.

**Tampilan**

- **FR-020**: Halaman misi MUST menampilkan status tiap syarat berdasarkan jejak, dengan petunjuk langkah yang kurang untuk syarat urutan.

### Key Entities

- **Definisi Misi**: data satu misi: identitas (`itemCode`, `slug`, bab, urutan), teks (judul, skenario, tujuan), `initialRequest`, daftar syarat lulus, kunci, dan jalan pintas.
- **Syarat Lulus**: satu baris data: `id`, label, pemeriksa dari katalog, target (request, respons, jejak, atau state), predikat, nilai yang diharapkan.
- **Katalog Pemeriksa**: daftar tetap pemeriksa yang diimplementasikan di kode dan diuji; satu-satunya tempat logika penilaian berada.
- **Jejak Langkah**: daftar berurutan pasangan request (setelah variabel diganti) dan respons dalam satu sesi misi.
- **Kunci**: langkah-langkah yang membuktikan misi bisa diluluskan.
- **Jalan Pintas**: langkah-langkah yang tampak mendekati tujuan tetapi melewati inti pelajaran, dan harus gagal.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 0 fungsi di definisi syarat lulus ke-25 misi.
- **SC-002**: 25 dari 25 misi punya kunci yang lulus di tes (naik dari 10).
- **SC-003**: 25 dari 25 misi punya minimal satu jalan pintas yang terbukti gagal di tes, termasuk keempat jalan pintas di Latar Belakang.
- **SC-004**: Melonggarkan satu syarat secara sengaja membuat minimal satu tes gagal (dicek manual oleh Claude, tidak di-commit).
- **SC-005**: `npm test` tetap selesai kurang dari 60 detik di CI.
- **SC-006**: Cadangan JSON yang dibuat sebelum fitur ini diimpor dengan progres dan XP sama persis.
- **SC-007**: Pada uji manual di preview `main`, setiap misi berlangkah banyak bisa diselesaikan dengan mengikuti petunjuknya tanpa bantuan di luar halaman.

## Assumptions

- Fitur ini tidak menambah misi baru, tidak mengubah materi bab, dan tidak menyentuh ujian/boss (soal boss tetap tidak boleh ada di repo publik).
- Aturan XP Isi Contoh (XP separuh) dan sistem XP/pangkat lainnya di luar cakupan; fitur ini hanya mengubah cara lulus ditentukan.
- Penilaian tetap berjalan 100% di browser (Rilis 1, tanpa server); pelajar yang membongkar kode browser tetap bisa menandai misi selesai secara manual, dan ini diterima untuk latihan. Penilaian yang bisa dipercaya untuk sertifikat dilakukan server di fitur lain.
- Fondasi (`bab1-01` sampai `bab1-06`) tidak punya syarat lulus dan tidak termasuk 25 misi yang dinilai.
- Kunci misi socratic boleh terlihat di repo publik karena ini latihan, bukan ujian.
- Simulator `src/engine/virtualRouter.ts` sudah mengembalikan data yang cukup (status, header, body, state) untuk semua syarat; bila ada misi yang butuh data tambahan dari simulator, perubahan itu dicatat di `plan.md`.
