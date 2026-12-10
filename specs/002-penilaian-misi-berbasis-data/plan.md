# Implementation Plan: Penilaian Misi Berbasis Data dan Anti Jalan Pintas

**Folder**: `specs/002-penilaian-misi-berbasis-data/` | **Date**: 2026-12-10 | **Spec**: [spec.md](./spec.md)

**Input**: `specs/002-penilaian-misi-berbasis-data/spec.md` (dua klarifikasi sudah diputuskan pemilik 10 Des 2026) dan `.specify/memory/constitution.md` v1.0.0

## Summary

Ke-25 misi dipindah dari `src/data/curriculum.ts` ke file JSON di `content/rest-api/missions/`, divalidasi Zod. Syarat lulus ditulis sebagai data yang memakai **katalog pemeriksa** di `src/engine/grader.ts` (pola *target + operator + nilai*, mirip asserts pada alat uji HTTP deklaratif seperti Hurl). Penilaian membaca **jejak langkah** misi (semua request dan respons sejak misi dibuka atau di-reset), bukan hanya request terakhir. Jejak disimpan di `sessionStorage`. "Isi Contoh" mengisi langkah kunci berikutnya. Setiap misi membawa `key` dan `shortcuts` yang diuji otomatis.

Dasar keputusan: pembacaan kode di `faf682a`/`a6bd631` oleh Claude (10 Des 2026).

## Technical Context

**Language/Version**: TypeScript ^7.0.2, Node.js 22

**Primary Dependencies**: React 19, React Router 7, Vite 8, Zod 4 (sudah ada, mode `jitless`). **Tanpa dependensi baru.**

**Storage**: localStorage `massbim_lab_v3` tidak berubah. Baru: `sessionStorage` kunci `massbim_lab_trail_v1:<itemCode>`.

**Testing**: Vitest (sudah ada), environment `node`

**Target Platform**: Situs statis Cloudflare Pages; pengembangan di Google AI Studio

**Performance Goals**: `npm test` < 60 detik (SC-005); penilaian satu jejak < 5 ms di browser

**Constraints**: tanpa `eval`/`new Function`/regex dari data; CSP tidak berubah; blok "Do not modify/remove" AI Studio tidak disentuh

**Scale/Scope**: 25 misi, 38 syarat lulus saat ini; 6 fondasi tetap di TypeScript

### Temuan kode yang menjadi dasar keputusan

1. `MissionPage.handleExecuted` memanggil `evaluate(req, res, virtualState)` dengan **state sebelum request** (closure lama), padahal `RequestWorkbench` baru saja memanggil `setVirtualState(result.nextState)`. Syarat berbasis state bisa salah nilai.
2. `onExecuted` menerima request **mentah** (masih `{{base_url}}`, `{{token}}`). Misi 4.1 justru sengaja memeriksa teks mentah `{{api_key}}`, sehingga keduanya (mentah dan sudah diganti) harus tersedia.
3. `virtualState` bersifat global untuk seluruh aplikasi, termasuk Sandbox. Membuka misi tidak me-reset state.
4. Simulator memakai `Math.random()` untuk ID baru (resi, job ekspor, ETag produk setelah diubah). Jejak **tidak bisa diputar ulang** untuk memulihkan state; snapshot state harus disimpan.
5. Token hasil refresh selalu `ms_tok_kasir_refreshed` (konstan), sehingga pelajar bisa mengetiknya langsung. Karena itu syarat 4.4 butuh urutan langkah, bukan hanya nilai token.

## Constitution Check

| Prinsip | Status | Catatan |
|---|---|---|
| I. Praktik aman di browser | ✅ | Tetap 100% browser; JSON dibundel saat build (tanpa `fetch`); path data ditolak bila memuat `__proto__`, `constructor`, `prototype`. |
| I. Kode misi tidak berubah | ✅ | `itemCode` dan `slug` diuji terhadap `tests/fixtures/item-codes.json`. |
| II. Penilaian jujur | ✅ | Inti fitur: kunci, kondisi awal, jalan pintas per misi diuji. |
| II. Misi contributor berupa data | ✅ | JSON tanpa fungsi; skema Zod `.strict()`. |
| III. Bahasa dan nada | ✅ | Label syarat dan petunjuk langkah memakai "kamu", istilah teknis asli. |
| IV. Ramah semua pengguna | ✅ | Status syarat memakai ikon + teks, bukan warna saja. |
| V. Sederhana dan terverifikasi | ✅ | Tanpa dependensi baru; dikerjakan per bab dalam tugas kecil. |
| Folder konten dipisah dari kode | ✅ | `content/` di root, terpisah dari `src/`. |

Tidak ada penyimpangan.

## Keputusan Teknis

### D1. Format dan lokasi data misi

- Satu file JSON per misi: `content/rest-api/missions/<itemCode>.json` (contoh `misi-4.4.json`). 25 file.
- Dimuat dengan `import.meta.glob('/content/rest-api/missions/*.json', { eager: true, import: 'default' })` di modul baru `src/data/missions.ts`, diparse `MissionDefinitionSchema`, lalu diurutkan berdasarkan `chapterNumber` dan `orderInChapter`.
- `src/data/curriculum.ts` hanya menyimpan 6 fondasi, skema progres, dan menggabungkan fondasi + misi menjadi `TRACK_REST_API_ITEMS` (nama ekspor tetap, supaya halaman lain tidak berubah).
- Alasan JSON (bukan file `.ts` berisi objek): JSON secara struktur tidak bisa memuat fungsi, sehingga SC-001 terjamin; contributor tingkat 2 nanti cukup menyunting data.
- Bila skema gagal saat aplikasi dimuat, misi itu tidak ditampilkan dan konsol mencatat `itemCode`-nya; tes dan CI menggagalkan build lebih dulu sehingga kasus ini tidak sampai produksi.

### D2. Bentuk satu definisi misi

Field teks (judul, skenario, tujuan, petunjuk, `openApiSpec`, dsb.) disalin **apa adanya** dari `curriculum.ts`. Yang berubah:

```json
{
  "itemCode": "misi-4.4",
  "...": "field teks lama tetap",
  "initialRequest": { "method": "GET", "url": "{{base_url}}/v1/orders", "headers": { "Authorization": "Bearer ms_tok_kasir_expired" }, "body": "" },
  "checks": [
    {
      "id": "refresh-ok",
      "label": "Tukar refresh_token di POST /v1/auth/refresh (200 OK)",
      "expected": "POST /v1/auth/refresh → 200",
      "all": [
        { "target": "request.method", "op": "equals", "value": "POST" },
        { "target": "request.path", "op": "equals", "value": "/v1/auth/refresh" },
        { "target": "response.status", "op": "equals", "value": 200 }
      ]
    },
    {
      "id": "orders-200",
      "label": "Panggil ulang GET /v1/orders dengan token hasil refresh (200 OK)",
      "expected": "GET /v1/orders → 200 dengan token baru",
      "after": "refresh-ok",
      "all": [
        { "target": "request.method", "op": "equals", "value": "GET" },
        { "target": "request.path", "op": "equals", "value": "/v1/orders" },
        { "target": "request.header", "name": "Authorization", "op": "equals",
          "valueFrom": { "check": "refresh-ok", "target": "response.body", "path": "access_token", "prefix": "Bearer " } },
        { "target": "response.status", "op": "equals", "value": 200 }
      ]
    }
  ],
  "key": [
    { "method": "POST", "url": "{{base_url}}/v1/auth/refresh", "headers": { "Content-Type": "application/json" }, "body": "{\"refresh_token\": \"ms_ref_kasir_2026\"}" },
    { "method": "GET", "url": "{{base_url}}/v1/orders", "headers": { "Authorization": "Bearer {{token}}" }, "body": "" }
  ],
  "shortcuts": [
    { "name": "Langsung pakai token aktif lain tanpa refresh",
      "steps": [ { "method": "GET", "url": "{{base_url}}/v1/orders", "headers": { "Authorization": "Bearer ms_tok_kasir_active" }, "body": "" } ] },
    { "name": "Ketik token hasil refresh tanpa melakukan refresh",
      "steps": [ { "method": "GET", "url": "{{base_url}}/v1/orders", "headers": { "Authorization": "Bearer ms_tok_kasir_refreshed" }, "body": "" } ] }
  ]
}
```

- `quickFillRequest` dihapus dari data; perannya diganti `key` (D6).
- `assertions` (fungsi) dihapus; diganti `checks`.
- Satu `check` lulus bila **ada satu langkah** di jejak yang memenuhi **semua** butir `all`. Bila ada `after`, langkah itu harus terjadi **sesudah** langkah pertama yang meluluskan check yang dirujuk.
- `valueFrom` mengambil nilai dari langkah yang meluluskan check yang dirujuk, lalu membandingkannya (dengan `prefix` opsional).

### D3. Katalog pemeriksa (`src/engine/grader.ts`)

**Target** (dibaca dari satu langkah jejak):

| Target | Butuh | Arti |
|---|---|---|
| `request.method` | - | method |
| `request.host` | - | host URL setelah variabel diganti |
| `request.path` | - | `pathname` hasil `new URL(...)`; query dan fragmen tidak ikut |
| `request.query` | `name` | nilai query parameter (`URLSearchParams.get`) |
| `request.header` | `name` | nilai header, nama tanpa beda huruf besar/kecil |
| `request.rawHeader` | `name` | nilai header **sebelum** variabel diganti (untuk misi 4.1) |
| `request.body` | `path` | field di body JSON request |
| `response.status` | - | status code |
| `response.header` | `name` | header respons, nama tanpa beda huruf besar/kecil |
| `response.body` | `path` | field di body JSON respons |
| `response.flag` | `name` | flag respons simulator, saat ini hanya `replayedIdempotency` |
| `state` | `path` | field di state virtual **sesudah** langkah itu |

**Operator** (daftar tetap): `equals`, `notEquals`, `contains`, `notContains`, `oneOf`, `exists`, `absent`, `gt`, `gte`, `lt`, `lte`, `lengthEquals`. `contains` pada teks = substring, pada array = berisi anggota. Tidak ada operator regex.

**Path**: titik dan indeks angka, contoh `data.0.stock`. Segmen `__proto__`, `constructor`, `prototype` ditolak skema dan diabaikan saat dibaca. Path ke field yang tidak ada menghasilkan `undefined` (lulus untuk `absent`, gagal untuk yang lain).

**Hasil**: tiap check menghasilkan `AssertionResult` yang sudah ada (`id`, `label`, `pass`, `actual`, `expected`) plus field opsional baru `waitingFor` (label check di `after` yang belum terpenuhi) untuk tampilan.

### D4. Jejak langkah

- Modul baru `src/engine/trail.ts`:
  - `executeStep(rawRequest, variables, state)` → memanggil `executeVirtualRequest`, mengembalikan `{ entry: { rawRequest, request (sudah diganti variabel), response, stateAfter }, nextState, newVariables }`. **Dipakai oleh `RequestWorkbench` dan oleh tes**, supaya UI dan tes menilai dengan cara yang sama.
  - `runSteps(steps, variables, state)` untuk tes: menjalankan beberapa langkah berurutan, memperbarui variabel dari `newVariables` seperti UI.
- `onExecuted` di `RequestWorkbench` diubah menjadi `onExecuted(entry)`. Sandbox tidak memberi `onExecuted`, sehingga jejaknya tidak tercampur (FR-011).
- `MissionPage` menyimpan `trail` di state, menambah `entry` setiap kirim, lalu memanggil `gradeMission(definition, trail)`. Ini sekaligus memperbaiki temuan kode no. 1 karena state diambil dari `entry.stateAfter`.
- Batas jejak: 30 langkah terbaru. Bila terpotong, check yang sudah lulus tetap tercatat lulus (hasil disimpan bersama jejak).

### D5. Penyimpanan jejak (keputusan klarifikasi 1)

- `sessionStorage` kunci `massbim_lab_trail_v1:<itemCode>` berisi `{ trail, results, virtualState }`. Bertahan saat reload di tab yang sama, hilang saat tab ditutup, tidak ikut cadangan JSON.
- Saat misi dibuka: bila ada jejak tersimpan dan lolos pemeriksaan bentuk, jejak dan `virtualState` dipulihkan; bila tidak ada, `virtualState` di-reset ke kondisi awal (temuan kode no. 3).
- "Reset Misi" menghapus kunci itu, mengosongkan jejak dan hasil, dan me-reset `virtualState` (FR-010).
- Semua baca/tulis `sessionStorage` dibungkus `try/catch`; bila gagal (mode privat, kuota), misi tetap bisa dikerjakan tanpa penyimpanan.
- Isi `sessionStorage` diparse dengan skema Zod ringan dan dibersihkan dengan pembersih prototype yang sudah ada di `src/utils/security.ts`.

### D6. Isi Contoh berlangkah (keputusan klarifikasi 2)

- Tombol Isi Contoh tetap hanya tampil untuk `helpTier: "quick-fill"`.
- Fungsi `nextKeyStep(definition, trail)` di `grader.ts`: hitung berapa langkah awal `key` yang sudah dikerjakan berurutan (dicocokkan dengan **method + path**), lalu kembalikan langkah `key` berikutnya. Bila semua sudah, kembalikan langkah terakhir.
- Label tombol menyebut nomor langkah bila `key` lebih dari satu langkah, contoh "Isi Contoh (langkah 2 dari 2)".
- Aturan XP Isi Contoh tidak berubah di fitur ini.

### D7. Misi berlangkah banyak dan jalan pintas wajib

| Misi | Langkah kunci | Jalan pintas wajib gagal |
|---|---|---|
| 3.5 | `POST /v1/orders/export` (202) → `GET` ke status URL dari respons sampai `ready` | Langsung `GET /v1/exports/job_rekap_dec` |
| 4.2 | `POST /v1/auth/login` (200) → request dengan `Bearer {{token}}` | Pakai token yang diketik tanpa login |
| 4.4 | `POST /v1/auth/refresh` → `GET /v1/orders` dengan token hasil refresh | Token aktif lain; mengetik `ms_tok_kasir_refreshed` tanpa refresh |
| 5.2 | `GET /v1/legacy/menus` (410, header `Link`) → `GET /v1/products` (200) | Langsung `GET /v1/products` |
| 6.1 | `GET .../bola-vulnerable/orders/ord_102` (data bocor) → `GET .../bola-secure/orders/ord_102` (403) | Langsung ke endpoint aman |
| 6.2 | Token kasir ke `/v1/admin/audit-logs` (403) → token admin (200) | Langsung pakai token admin |
| 7.1 | `GET /v1/products/prod_01` (ambil `ETag`) → ulang dengan `If-None-Match` bernilai ETag itu (304) | `If-None-Match` diketik tanpa mengambil ETag lebih dulu, bila nilainya berbeda dari ETag langkah sebelumnya |
| 7.3 | Dua `POST /v1/payments` dengan `Idempotency-Key` sama; kedua ditandai `replayedIdempotency` | Satu kali kirim saja |

- Untuk 3.5 dan 7.1 nilai diambil lewat `valueFrom` dari respons sebelumnya.
- Misi lain (satu langkah) minimal memuat salah satu jalan pintas umum berikut yang relevan: (a) path target diselipkan di query string, contoh `/v1/orders?x=/v1/products/prod_01`; (b) method salah; (c) parameter wajib kurang satu; (d) nilai mendekati tetapi salah (misal `page=2&limit=5`).
- Untuk 7.2, 8.1, 8.2: langkah kunci dan jalan pintas dirinci di `tasks.md` setelah Claude memeriksa cabang `virtualRouter.ts` terkait. Bila sebuah misi butuh data yang tidak dikembalikan simulator, perubahan simulator ditulis sebagai tugas terpisah.

### D8. Perubahan teks yang diizinkan

- Skenario 3.5: hapus "(atau langsung poll GET /v1/exports/job_rekap_dec)" dan sebut bahwa status URL diambil dari respons 202 (FR-012).
- Label syarat boleh diperjelas dan dipecah sesuai langkah (contoh 4.4 menjadi dua syarat). `id` syarat lama dipertahankan bila maknanya sama.
- Teks lain, `xp`, `slug`, urutan: tidak berubah (FR-017).

### D9. Tes

- `tests/missions.data.test.ts`: tambah pemeriksaan skema Zod untuk 25 file, `id` check unik, `after`/`valueFrom` merujuk check yang ada, setiap misi punya `key` ≥ 1 langkah dan `shortcuts` ≥ 1.
- `tests/missions.grading.test.ts`: tulis ulang memakai `runSteps` + `gradeMission`. Tiga kelompok per misi: kunci lulus, `initialRequest` tidak lulus, setiap jalan pintas tidak lulus. Nama tes memuat `itemCode` dan nama jalan pintas.
- `tests/grader.test.ts` (baru): tes unit katalog per target dan operator, termasuk path berbahaya dan URL dengan target di query string.
- `tests/trail-storage.test.ts` (baru, environment `node` dengan tiruan `sessionStorage` sederhana di dalam tes): simpan, pulihkan, data rusak diabaikan.
- Pemeriksaan manual oleh Claude (SC-004): longgarkan satu syarat sementara, tes harus gagal; tidak di-commit.

### D10. Tampilan

- Daftar syarat di `MissionPage` tetap di tempat yang sama. Syarat dengan `waitingFor` menampilkan teks "Kerjakan dulu: <label>" dengan ikon jam, bukan hanya warna.
- Tidak ada perubahan tata letak lain.

## Urutan Pengerjaan

1. Fondasi kode: skema Zod, `grader.ts`, `trail.ts`, tes katalog. Data lama belum disentuh; build tetap jalan.
2. Pindah misi ke JSON per bab (Bab 2, Bab 3, Bab 4, Bab 5, Bab 6, Bab 7, Bab 8), masing-masing dengan `key` dan `shortcuts`, dan tes lulus per bab. Selama transisi, `src/data/missions.ts` menggabungkan misi JSON yang sudah pindah dengan misi lama yang belum.
3. UI: `RequestWorkbench` (`onExecuted(entry)`), `MissionPage` (jejak, `sessionStorage`, Isi Contoh berlangkah, `waitingFor`).
4. Bersihkan: hapus `assertions` fungsi, `quickFillRequest`, dan tipe `MissionAssertion`; perbarui dokumen.
5. Verifikasi Claude, uji manual di preview `main`, PR ke `production`.

Push dilakukan di akhir tiap langkah besar (bukan tiap file) untuk menghemat kuota build.

## Project Structure

### Documentation (this feature)

```text
specs/002-penilaian-misi-berbasis-data/
├── spec.md
├── plan.md
└── tasks.md
```

### File yang dibuat atau diubah

```text
content/rest-api/missions/*.json        (baru, 25 file)
src/data/missions.ts                    (baru: muat + validasi JSON)
src/data/missionSchema.ts               (baru: skema Zod definisi misi)
src/engine/grader.ts                    (baru: katalog pemeriksa, gradeMission, nextKeyStep)
src/engine/trail.ts                     (baru: executeStep, runSteps, simpan/pulihkan jejak)
src/data/curriculum.ts                  (ubah: misi dihapus, gabung fondasi + misi)
src/types/lab.ts                        (ubah: tipe definisi misi, TrailEntry, waitingFor)
src/components/lab/RequestWorkbench.tsx (ubah: pakai executeStep, onExecuted(entry))
src/pages/MissionPage.tsx               (ubah: jejak, sessionStorage, Isi Contoh, waitingFor)
tests/grader.test.ts                    (baru)
tests/trail-storage.test.ts             (baru)
tests/missions.data.test.ts             (ubah)
tests/missions.grading.test.ts          (tulis ulang)
README.md, CONTRIBUTING.md, catatan/catatan-sinkronisasi.md (ubah: lokasi data misi)
```

**Structure Decision**: data konten di `content/` (root), kode penilai di `src/engine/`, tes di `tests/`. `vite.config.ts` tidak perlu diubah karena `import.meta.glob` dan impor JSON didukung bawaan Vite.

## Complexity Tracking

| Keputusan | Kenapa perlu | Alternatif lebih sederhana yang ditolak |
|---|---|---|
| `after` dan `valueFrom` di katalog | Tanpa keduanya, jalan pintas 3.5, 4.4, 5.2, 6.1, 7.1 tidak bisa ditolak | Hanya menilai request terakhir: itulah penyebab celah saat ini |
| Snapshot state di `sessionStorage` | Simulator memakai `Math.random()`, jadi jejak tidak bisa diputar ulang | Memutar ulang jejak saat reload: ID job dan ETag berubah sehingga `valueFrom` gagal |
| Masa transisi gabungan JSON + misi lama | Memindah 25 misi sekaligus terlalu besar untuk satu tugas AI Studio | Pindah sekaligus: risiko besar dan sulit dicek |


## Revisi R1 — hasil tinjauan (10 Des 2026)

Bagian ini berlaku di atas teks sebelumnya. Bila ada yang bertentangan, ikuti bagian ini.

### R1.1 Misi 3.5: job_id dari simulator
- `POST /v1/orders/export` mengembalikan `newVariables: { job_id }`, sama seperti pola login dan refresh.
- Kunci misi 2 langkah:
  1. `POST {{base_url}}/v1/orders/export`
  2. `GET {{base_url}}/v1/exports/{{job_id}}` dengan `after` = langkah 1.
- Check langkah 2 memakai `valueFrom` dari langkah 1 (`response.body`, path `job_id`) untuk path request. Tanpa ini, jalan pintas "POST ekspor dulu, lalu GET `job_rekap_dec`" tetap lulus, karena syarat `after` saja sudah terpenuhi dan `job_rekap_dec` ada di state awal.
- Polling langsung berstatus `ready` pada GET pertama.
- `quickFillRequest` 3.5 diganti mengikuti kunci di atas. Nilai `job_rekap_dec` dihapus.
- Jalan pintas yang harus gagal: GET ke ID job yang diketik langsung atau ditebak, dengan atau tanpa POST ekspor sebelumnya.

### R1.2 Arti `after` dan `valueFrom` (menggantikan aturan "langkah pertama" di D2)
- `after` terpenuhi bila **ada langkah mana pun sebelumnya** yang meluluskan check rujukan, bukan hanya langkah pertama.
- `valueFrom` mengambil nilai dari langkah yang meluluskan check itu. Bila ada beberapa, cukup salah satunya cocok.
- Akibatnya: pelajar yang mengirim POST ekspor dua kali lalu mem-poll job kedua tetap lulus.

### R1.3 Jalan pintas misi 7.1 (menggantikan rumusan di tabel D7)
- ETag awal `prod_01` konstan (`"prod-v1-a82c"`).
- Jalan pintasnya: mengirim `If-None-Match: "prod-v1-a82c"` langsung tanpa GET sebelumnya.
- Jalan pintas ini gagal karena syarat `after` (harus ada GET yang meluluskan check sebelumnya), bukan karena nilainya berbeda.

### R1.4 FR-019: misi Webhook & HMAC
- Simulator yang memverifikasi signature, lalu memberi flag di `response.flag`.
- Katalog target dan operator tidak bertambah. Yang bertambah hanya nama flag baru.

### R1.5 Misi 4.1: kunci mentah harus gagal
- Syarat dinilai lewat `request.rawHeader`: header `X-API-Key` harus berisi `{{api_key}}`.
- Simulator tetap menjawab 200 untuk kunci mentah `ms_pub_ongkir_2026`. Yang tidak terpenuhi hanya syarat misinya, dan labelnya menjelaskan bahwa kunci harus dipakai lewat variabel.

### R1.6 State misi terpisah dari Sandbox (menggantikan D5 soal reset `virtualState` global)
- `MissionPage` memegang `virtualState` sendiri dan mengirimnya ke `RequestWorkbench` lewat props.
- Dirender sebagai `<MissionPage key={itemCode}>`, sehingga state bersih tiap kali pindah misi.
- Sandbox tetap memakai state global di `LabContext` dan tidak tersentuh oleh pembukaan misi maupun Reset Misi.
- Ini memenuhi FR-010 (Reset Misi) dan FR-011 (jejak hanya dari halaman misi itu).

### R1.7 Batas 30 langkah jejak
- Hasil per check = hasil tersimpan **ATAU** hasil penilaian baru.
- Check yang sudah lulus tidak hilang saat jejak dipotong.

### R1.8 FR-006: pesan galat validasi
- Pesan galat validasi data misi memuat `itemCode` dan `id` syarat yang bermasalah.

### R1.9 Status dokumen
- Dengan revisi ini plan dikunci. Status `spec.md` fitur 002 diubah dari `Draft` menjadi `Disetujui`.

