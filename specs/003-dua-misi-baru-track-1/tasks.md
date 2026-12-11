---
description: "Daftar tugas fitur 003: Dua Misi Baru Track 1 (Bab 3 & Bab 7 — 33 Langkah)"
---

# Tasks: Dua Misi Baru Track 1 (Bab 3 & Bab 7 — 33 Langkah)

**Input**: `specs/003-dua-misi-baru-track-1/spec.md`, `specs/003-dua-misi-baru-track-1/plan.md`, `.specify/memory/constitution.md` v1.1.0, serta referensi standar (RFC 9110 §15.5.10, RFC 9457, Stripe Webhook Reliability & Standard Webhooks).

**Tests**: Wajib (`constitution.md` Prinsip II & V — validasi skema JSON 27 misi, 33 kode item, serta 3 bukti otomatis `key` lulus, `initialRequest` gagal, dan seluruh `shortcuts` gagal).

## Format dan Cara Pakai

- Format: `[ID] [P?] [Story] [Pelaksana] Deskripsi`
- **[P]**: boleh dikerjakan bersamaan (file berbeda, tidak saling bergantung).
- **[Pelaksana]**: `AI Studio` (kode & tes) dan `Pemilik` (keputusan push ke `main`, cek preview/live, PR ke `production`).
- **Cara perintah fleksibel**: pemilik dapat memerintah **per tugas** (`"kerjakan tugas T001"`) atau **per fase** (`"kerjakan Phase 1"`).
- Setiap tugas atau fase yang selesai ditutup dengan `npm run lint`, `npm run build`, dan `npm test`, lalu laporan file yang diubah.

---

## Phase 1: Dukungan State & Rute Baru di Virtual Router (US1, US2)

**Goal**: `VirtualState` dan `VirtualRouter` mendukung pembatalan pesanan (`409 Conflict` vs `200 OK`) dan listener webhook QRIS (`401` anti-replay + `200` idempoten) secara 100% lokal dan deterministik tanpa mengganggu 25 misi lama.

- [x] T001 [US1][US2] Perbarui `src/types/lab.ts` dan verifikasi `src/engine/trail.ts` (`plan.md` D1 & D2):
  - Pada `VirtualState` di `src/types/lab.ts`: tambahkan `'cancelled'` ke union status `orders` dan tambahkan field `processedWebhookIds: string[]`.
  - Cek `src/engine/trail.ts` (skema penyimpanan `sessionStorage`) untuk memastikan struktur baru `VirtualState` tersimpan dan pulih mulus tanpa kegagalan validasi Zod.
- [x] T002 [US1][US2] Perbarui `src/engine/virtualRouter.ts` (`plan.md` D1 & D2):
  - Inisialisasi `processedWebhookIds: []` pada `createInitialVirtualState()`.
  - Tambah rute `POST /v1/orders/:id/cancel`: `404` bila ID tidak ada; `409 Conflict` (RFC 9457) bila status bukan `'pending'` (`ORDER_ALREADY_PAID`, `ORDER_ALREADY_CANCELLED`, `ORDER_ALREADY_SHIPPED`); `200 OK` + update `status: 'cancelled'` bila `'pending'`.
  - Tambah rute `POST /v1/webhooks/qris`: cek `Content-Type: application/json` (`415`), validasi JSON & `id` (`422`), cek `X-Signature-256` (`sha256=` ≥ 20 karakter → `401`), cek `X-Webhook-Timestamp` deterministik dalam `1765180800 ± 300` detik (`401` `WEBHOOK_TIMESTAMP_EXPIRED`), lalu catat `event_id` di `processedWebhookIds` dan balas `200 OK` (`duplicate: false` pertama kali, `duplicate: true` saat event yang sama dikirim ulang).
- [x] T003 [P] [US1][US2] Tambah unit test edge case rute baru di `tests/virtual-router-003.test.ts` (uji `404`/`409`/`200`/double-cancel `409` pada `/v1/orders/:id/cancel` serta `415`/`422`/`401` timestamp kedaluwarsa/`401` signature pendek/`200` fresh vs duplikat pada `/v1/webhooks/qris`).

**Checkpoint Phase 1**: `npm run lint`, `npm run build`, dan `npm test` (termasuk tes baru + 147 tes lama) lulus.

---

## Phase 2: Definisi 2 Misi JSON & Sinkronisasi Konten (US1, US2, US3)

**Goal**: Dua berkas misi JSON (`misi-3.6.json` dan `misi-7.4.json`) tersedia, tervalidasi skema Zod, dan seluruh metadata kurikulum (`curriculum.ts`, `glossary.ts`, `blogPosts.ts`) serta tes otomatis mendukung 27 misi / 33 langkah.

- [x] T004 [P] [US1] Buat `content/rest-api/missions/misi-3.6.json` (`plan.md` D3):
  - `itemCode: "misi-3.6"`, `slug: "konflik-state-409-rfc9110"`, `chapterNumber: 3`, `orderInChapter: 6`, `helpTier: "quick-fill"`, `xp: 75`, domain `Kasir Warung Digital`.
  - `initialRequest`: `POST {{base_url}}/v1/orders/ord_101/cancel` (`409`).
  - `checks`: `observe-409` → `cancel-pending-order` (`after: "observe-409"`).
  - `key` 2 langkah + minimal 3 `shortcuts` (langsung `ord_102/cancel`, `DELETE /v1/orders/ord_102`, selip query string).
- [x] T005 [P] [US2] Buat `content/rest-api/missions/misi-7.4.json` (`plan.md` D3):
  - `itemCode: "misi-7.4"`, `slug: "webhook-signature-dan-idempotensi"`, `chapterNumber: 7`, `orderInChapter: 4`, `helpTier: "openapi"`, `xp: 100`, domain `Fintech QRIS & VA`, lengkap dengan `openApiSpec`.
  - `initialRequest`: `POST {{base_url}}/v1/webhooks/qris` dengan `X-Webhook-Timestamp: "1765170000"` (`401`).
  - `checks`: `verify-fresh-webhook` → `idempotent-duplicate` (`after` + `valueFrom` `event_id` ke `request.body.id`).
  - `key` 2 langkah + minimal 4 `shortcuts` (1x tanpa ulang, 2x beda `id`, tanpa signature valid, selip query string).
- [x] T006 [P] [US3] Perbarui `src/data/curriculum.ts`, `src/data/glossary.ts`, dan `src/data/blogPosts.ts`:
  - Di `src/data/curriculum.ts`: perbarui `CHAPTER_SUMMARIES` Bab 3 (tambahkan `& Konflik 409`) dan Bab 7 (jelaskan `ETag 304, Rate Limit 429, Idempotency-Key & Webhook HMAC`).
  - Di `src/data/glossary.ts`: tambah entri `conflict-409` (`409 Conflict`).
  - Di `src/data/blogPosts.ts`: tambah slug `konflik-state-409-rfc9110` ke `relatedMissionSlugs` Bab 3 dan `webhook-signature-dan-idempotensi` ke `relatedMissionSlugs` Bab 7 (plus satu paragraf ringkas masing-masing bila perlu).
- [x] T007 [US3] Perbarui `tests/fixtures/item-codes.json` (31 → 33 kode dengan `misi-3.6` di akhir Bab 3 dan `misi-7.4` di akhir Bab 7) dan `tests/missions.data.test.ts` (ubah ekspektasi jumlah file misi JSON dari `25` menjadi `27`).

**Checkpoint Phase 2**: `npm run lint`, `npm run build`, dan `npm test` lulus penuh untuk seluruh 27 misi (33 langkah).

---

## Phase 3: Sinkronisasi Dokumen & Verifikasi Akhir (US3)

**Goal**: Dokumen proyek selaras menyebut 33 langkah dan uji kualitas akhir termasuk uji sensitivitas tes jalan pintas lulus sebelum push.

- [x] T008 [P] [US3] Perbarui `README.md`, `catatan/serah-terima.md`, dan `catatan/catatan-sinkronisasi.md`: ganti keterangan *"31 langkah saat ini, menjadi 33 setelah 2 misi baru..."* menjadi **33 langkah** (6 fondasi + 27 misi) dan catat ringkasan Fitur 003.
- [x] T009 [US1..US3] Verifikasi teknis akhir:
  - Jalankan `npm run lint`, `npm run build`, dan `npm test` (pastikan seluruh 27 misi + unit tes lulus).
  - Uji sensitivitas cepat pada salah satu misi baru (`misi-3.6` atau `misi-7.4`): longgarkan sementara satu kondisi check agar terbukti tes jalan pintas terkait gagal, lalu kembalikan persis seperti semula dan jalankan ulang `npm test`.
- [x] T010 [Pemilik] Verifikasi preview AI Studio pada `/track/rest-api` (33 langkah, Bab 3 = 6 misi, Bab 7 = 4 misi), coba langsung `misi-3.6` dan `misi-7.4` (termasuk `waitingFor`, Reset Misi, dan tampilan tema terang/gelap), lalu saat siap 🚀 Push ke `main`, pastikan CI hijau, buat PR `main` → `production`, dan merge.

**Checkpoint Phase 3**: Fitur 003 selesai; Track 1 genap 33 langkah dan `SC-001` s.d. `SC-004` terpenuhi.

---

## Dependensi dan Urutan

- Phase 1 (T001 → T002 → T003) harus selesai sebelum Phase 2 agar rute baru tersedia saat tes 27 misi dijalankan.
- Dalam Phase 2: T004, T005, T006 `[P]` dapat dikerjakan bersamaan, lalu ditutup T007.
- Phase 3 dijalankan setelah Phase 2 lulus `npm test`.
