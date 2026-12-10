---
description: "Spesifikasi fitur 003: Dua Misi Baru Track 1 (Bab 3 & Bab 7) untuk menggenapkan kurikulum menjadi 33 langkah"
---

# Feature Specification: Dua Misi Baru Track 1 (Bab 3 & Bab 7 — 33 Langkah)

**Feature Branch**: `main` (fitur `003-dua-misi-baru-track-1`)  
**Created**: 2026-12-10  
**Status**: Draft — siap ditinjau sebelum eksekusi  
**Input**: Keputusan produk dan roadmap Rilis 1 (`constitution.md` v1.1.0, `catatan/serah-terima.md`, `README.md`): menggenapkan Track 1 REST API & HTTP Lab dari 31 langkah menjadi **33 langkah** dengan menambah 1 misi baru di **Bab 3** dan 1 misi baru di **Bab 7** berdasarkan standar resmi industri (RFC 9110, RFC 9457, Google API Design Guide, Stripe API Reliability & Standard Webhooks).

---

## Dasar Penetapan Topik dari Standar Internet

1. **Bab 3 (`misi-3.6`) — Konflik State Bisnis (`409 Conflict`, RFC 9110 §15.5.10 + RFC 9457):**
   - Bab 3 (*Mengubah Data & Proses Asinkron*) saat ini mencakup `201 Created` (`3.1`), `400 vs 422` (`3.2`), `PATCH vs PUT` (`3.3`), `DELETE 204` (`3.4`), dan `202 Accepted + Polling` ala Google API Design Guide (`3.5`).
   - Berdasarkan **RFC 9110 §15.5.10** dan **Google API Design Guide**, operasi tulis yang sintaks dan format inputnya benar (`!= 400/422`) tetapi bertentangan dengan *state* resource di server wajib ditolak dengan **`409 Conflict`** disertai detail terstruktur **RFC 9457** (`application/problem+json`).
   - Topik ini melengkapi spektrum respons operasi tulis Bab 3 secara utuh tanpa tumpang tindih dengan misi sebelumnya.
2. **Bab 7 (`misi-7.4`) — Verifikasi Webhook, Anti-Replay & Konsumsi Idempoten (Stripe API Reliability & Standard Webhooks):**
   - Bab 7 (*Keandalan Produksi (Stripe-Grade)*) sudah memiliki `ETag / 304` (`7.1`), `Rate Limit 429 / Retry-After` (`7.2`), dan `Idempotency-Key` (`7.3`), serta pada judul bab dan artikel blog pendamping (`panduan-bab-7-keandalan-produksi`) secara eksplisit menjanjikan **Webhook HMAC**.
   - Berdasarkan **dokumentasi keandalan Stripe** dan spesifikasi **Standard Webhooks**:
     1. Endpoint penerima webhook wajib memverifikasi **signature HMAC-SHA256** dan menolak *timestamp* yang melewati jendela toleransi (*anti-replay* ±300 detik) dengan status **`401`**.
     2. Karena pengiriman webhook bersifat *at-least-once delivery*, penerima wajib memproses *event* secara **idempoten** (mencatat `event.id` yang sudah diproses dan mengembalikan `200 OK` dengan penanda duplikat tanpa mengeksekusi ulang logika bisnis).
   - Misi ini menjembatani latihan terfokus Bab 7 sebelum misi investigasi terpadu Capstone `misi-8.2`.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Menyelesaikan `misi-3.6` (`409 Conflict` Konflik State Bisnis) (Priority: P1)

Sebagai pelajar Track 1 di Bab 3 (*Mengubah Data & Proses Asinkron*), saya ingin membedakan penolakan konflik *state* server (`409 Conflict`) dari validasi input (`422`), lalu melakukan pembatalan pada pesanan yang memang masih memenuhi syarat *state*.

**Why this priority**: Melengkapi peta status operasi tulis Bab 3 (`201`, `400`, `422`, `204`, `202`, `409`) sesuai RFC 9110.

**Independent Test**: Dapat diuji otomatis lewat `runSteps` + `gradeMission` dengan kunci 2 langkah (`POST /v1/orders/ord_101/cancel` → `409`, lalu `POST /v1/orders/ord_102/cancel` → `200`) serta verifikasi gagal pada `initialRequest` dan jalan pintas.

**Acceptance Scenarios**:
1. **Given** `initialRequest` mengirim `POST /v1/orders/ord_101/cancel` (pesanan `ord_101` berstatus `paid`), **When** dijalankan di `VirtualRouter`, **Then** server membalas `409 Conflict` (`application/problem+json`, `code: "ORDER_ALREADY_PAID"`), check pertama (`observe-409`) lulus, namun check kedua (`cancel-pending-order`) belum lulus.
2. **Given** pelajar melanjutkan dengan `POST /v1/orders/ord_102/cancel` (pesanan `ord_102` berstatus `pending`), **When** dikirim setelah mengamati `409`, **Then** server membalas `200 OK` dengan `data.status: "cancelled"` dan state `ord_102` berubah menjadi `cancelled`; kedua check lulus.
3. **Given** pelajar mencoba jalan pintas (langsung `POST /v1/orders/ord_102/cancel` tanpa mengamati `409` dulu, memakai `DELETE /v1/orders/ord_102`, membatalkan `ord_102` kedua kalinya yang memicu `409`, atau menyelipkan path di query string), **When** dievaluasi `gradeMission`, **Then** minimal satu check gagal.

---

### User Story 2 — Menyelesaikan `misi-7.4` (Verifikasi Webhook, Anti-Replay & Idempotensi Event) (Priority: P1)

Sebagai pelajar Track 1 di Bab 7 (*Keandalan Produksi*), saya ingin mempraktikkan penolakan *replay* webhook ber-*timestamp* kedaluwarsa, mengirim ulang dengan header `X-Signature-256` + `X-Webhook-Timestamp` yang valid, serta membuktikan penerimaan ulang *event* yang sama ditangani secara idempoten.

**Why this priority**: Menepati cakupan Bab 7 (*Stripe-Grade*) termasuk *Webhook HMAC* dan memisahkan latihan konsep webhook terfokus dari Capstone `misi-8.2`.

**Independent Test**: Dapat diuji otomatis secara deterministik tanpa bergantung pada jam dinding (`Date.now()`) menggunakan acuan waktu simulator konsisten, dengan bukti kunci 2 langkah lulus serta `initialRequest` dan seluruh jalan pintas gagal.

**Acceptance Scenarios**:
1. **Given** `initialRequest` mengirim `POST /v1/webhooks/qris` dengan `X-Webhook-Timestamp` kedaluwarsa (> 300 detik dari waktu server simulator `1765180800`), **When** dijalankan di `VirtualRouter`, **Then** server menolak dengan `401 Unauthorized` (`WEBHOOK_TIMESTAMP_EXPIRED`) dan seluruh check gagal.
2. **Given** pelajar memperbaiki `X-Webhook-Timestamp` dalam jendela ±300 detik (`1765180800`) dan `X-Signature-256` berformat `sha256=<hex>` memadai untuk `id: "evt_qris_701"`, **When** dikirim pertama kali, **Then** server membalas `200 OK` (`processed: true`, `duplicate: false`) dan check pertama (`verify-fresh-webhook`) lulus.
3. **Given** pelajar mengirim ulang `POST /v1/webhooks/qris` dengan `id` *event* yang sama (`evt_qris_701`) dan header valid untuk menyimulasikan *at-least-once delivery*, **When** dieksekusi, **Then** server membalas `200 OK` (`processed: true`, `duplicate: true`) dan check kedua (`idempotent-duplicate`, memakai `after` + `valueFrom`) lulus.
4. **Given** pelajar mencoba jalan pintas (kirim 1x saja tanpa pengujian duplikat, mengirim 2x dengan `id` *event* berbeda, tanpa `X-Signature-256` valid, atau menyelipkan path di query string), **When** dievaluasi `gradeMission`, **Then** minimal satu check gagal.

---

### User Story 3 — Sinkronisasi Peta Kurikulum, Tes, Blog & Dokumentasi ke 33 Langkah (Priority: P2)

Sebagai pengelola dan pengguna Massbim Dev Lab, saya ingin seluruh jumlah langkah, peta bab, artikel blog terkait, glosarium, *fixture* tes, dan dokumentasi proyek sinkron menampilkan **33 langkah** (6 fondasi + 27 misi JSON).

**Why this priority**: Menjaga konsistensi data antara kurikulum, tes otomatis CI, UI (`/track/rest-api`, `/blog`), dan dokumen proyek.

**Independent Test**: `npm run lint`, `npm run build`, dan `npm test` lulus penuh dengan 27 file JSON misi dan 33 kode item terverifikasi.

**Acceptance Scenarios**:
1. **Given** 27 berkas JSON di `content/rest-api/missions/*.json` (25 lama + `misi-3.6.json` + `misi-7.4.json`), **When** `npm test` dijalankan, **Then** `tests/missions.data.test.ts` memvalidasi tepat 27 file misi tanpa fungsi dan 33 kode unik di `tests/fixtures/item-codes.json`, serta `tests/missions.grading.test.ts` memvalidasi kunci, `initialRequest`, dan jalan pintas untuk seluruh 27 misi.
2. **Given** pengguna membuka `/track/rest-api`, `/`, atau `/blog`, **When** halaman dirender, **Then** total langkah Track 1 tampil `33`, Bab 3 menampilkan 6 misi, Bab 7 menampilkan 4 misi, dan artikel blog Bab 3 & Bab 7 menautkan misi baru terkait.

---

### Edge Cases

- Pembatalan ulang pesanan yang sudah dibatalkan (`ord_102` dikirim `POST /v1/orders/ord_102/cancel` dua kali) harus mengembalikan `409 Conflict` (`ORDER_ALREADY_CANCELLED`), bukan `200 OK` palsu.
- Pembatalan pesanan yang ID-nya tidak ada (`POST /v1/orders/ord_999/cancel`) harus mengembalikan `404 Not Found` (RFC 9457).
- Endpoint `/v1/webhooks/qris` harus memakai acuan waktu simulator deterministik (`SIMULATED_WEBHOOK_NOW_SEC = 1765180800`, toleransi ±300 detik) agar tes otomatis Vitest maupun praktik siswa di browser pada tahun berapa pun tetap konsisten tanpa *flaky test*.
- Penambahan field `processedWebhookIds` di `VirtualState` tidak boleh merusak `trail.ts` (skema `sessionStorage` per misi) maupun komponen yang mengonsumsi `createInitialVirtualState()`.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: `VirtualState` (`src/types/lab.ts`) dan `createInitialVirtualState()` (`src/engine/virtualRouter.ts`) MUST mendukung status pesanan `'cancelled'` pada `orders` serta daftar `processedWebhookIds: string[]` untuk mencatat *event* webhook yang sudah diproses pada sesi simulator.
- **FR-002**: `executeVirtualRequest` (`src/engine/virtualRouter.ts`) MUST menyediakan rute `POST /v1/orders/:id/cancel` yang mengembalikan:
  - `404 Not Found` (RFC 9457) bila ID pesanan tidak ditemukan;
  - `409 Conflict` (RFC 9457, `code: "ORDER_ALREADY_PAID"` atau `"ORDER_ALREADY_CANCELLED"`) bila status pesanan bukan `'pending'`;
  - `200 OK` dengan `data.status: "cancelled"` dan pembaruan `state.orders` bila status pesanan `'pending'`.
- **FR-003**: `executeVirtualRequest` (`src/engine/virtualRouter.ts`) MUST menyediakan rute `POST /v1/webhooks/qris` yang:
  - mewajibkan `Content-Type: application/json` (`415` bila bukan JSON), body JSON valid dengan field `id` (`422` bila kosong);
  - mewajibkan header `X-Signature-256` diawali `sha256=` minimal 20 karakter (`401` `WEBHOOK_SIGNATURE_INVALID` bila gagal);
  - mewajibkan header `X-Webhook-Timestamp` berupa angka unix epoch dalam rentang `1765180800 ± 300` detik (`401` `WEBHOOK_TIMESTAMP_EXPIRED` bila di luar jendela);
  - mencatat `event_id` ke `state.processedWebhookIds` dan mengembalikan `200 OK` dengan `{ verified: true, event_id, processed: true, duplicate: false }` pada pengiriman pertama, lalu `{ verified: true, event_id, processed: true, duplicate: true }` pada pengiriman ulang `event_id` yang sama.
- **FR-004**: `content/rest-api/missions/misi-3.6.json` MUST didefinisikan sebagai JSON murni tervalidasi `MissionDefinitionSchema` (`chapterNumber: 3`, `orderInChapter: 6`, `helpTier: "quick-fill"`), lengkap dengan `checks` (`observe-409` → `cancel-pending-order` ber-`after`), `key` 2 langkah, dan minimal 3 `shortcuts`.
- **FR-005**: `content/rest-api/missions/misi-7.4.json` MUST didefinisikan sebagai JSON murni tervalidasi `MissionDefinitionSchema` (`chapterNumber: 7`, `orderInChapter: 4`, `helpTier: "openapi"`), lengkap dengan `openApiSpec`, `checks` (`verify-fresh-webhook` → `idempotent-duplicate` ber-`after` + `valueFrom`), `key` 2 langkah, dan minimal 3 `shortcuts`.
- **FR-006**: `src/data/curriculum.ts` (`CHAPTER_SUMMARIES` deskripsi Bab 3 & Bab 7), `src/data/blogPosts.ts` (`relatedMissionSlugs` & ringkasan pada `panduan-bab-3-write-dan-async` dan `panduan-bab-7-keandalan-produksi`), serta `src/data/glossary.ts` (menambah istilah `conflict-409`) MUST diperbarui agar selaras dengan kedua misi baru.
- **FR-007**: `tests/fixtures/item-codes.json` MUST memuat 33 kode item berurutan (menambahkan `misi-3.6` setelah `misi-3.5` dan `misi-7.4` setelah `misi-7.3`), dan `tests/missions.data.test.ts` MUST memeriksa tepat `27` file JSON misi.
- **FR-008**: Tidak ada kode misi lama yang diubah atau dihapus (`constitution.md` Prinsip I). Seluruh dokumentasi aktif yang sebelumnya menulis *"31 langkah saat ini, menjadi 33..."* (`README.md`, `catatan/serah-terima.md`, `catatan/catatan-sinkronisasi.md`) MUST diselaraskan menjadi **33 langkah**.

### Key Entities

- **Misi `misi-3.6` (`content/rest-api/missions/misi-3.6.json`)**: Misi Bab 3 urutan ke-6 tentang konflik *state* bisnis (`409 Conflict`) dan pembatalan pesanan yang sah.
- **Misi `misi-7.4` (`content/rest-api/missions/misi-7.4.json`)**: Misi Bab 7 urutan ke-4 tentang verifikasi signature webhook, toleransi *timestamp* anti-replay, dan konsumsi *event* idempoten.
- **State Simulator (`VirtualState`)**: Menambah status `'cancelled'` pada `orders` serta array `processedWebhookIds` untuk melacak *event* webhook yang telah diterima dalam sesi misi.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Track 1 memiliki tepat **33 langkah** (6 fondasi Bab 1 + 27 misi JSON Bab 2–8), tervalidasi oleh `MissionDefinitionSchema` dengan **0 fungsi** di seluruh definisi misi.
- **SC-002**: `npm test` lulus 100% termasuk 3 bukti otomatis (`key` lulus, `initialRequest` gagal, seluruh `shortcuts` gagal) untuk `misi-3.6` dan `misi-7.4` maupun 25 misi lainnya.
- **SC-003**: `npm run lint` dan `npm run build` lulus tanpa error, dan rute baru di `VirtualRouter` tetap 100% lokal (0 `fetch()` eksternal, tetap mematuhi *Anti-SSRF* dan *Anti-Prototype Pollution*).
- **SC-004**: Tidak ada perubahan pada `vite.config.ts`, `metadata.json`, maupun skrip `dev` di `package.json`, dan seluruh dokumen aktif konsisten menyebut 33 langkah.
