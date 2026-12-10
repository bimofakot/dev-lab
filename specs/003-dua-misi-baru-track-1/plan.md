---
description: "Rencana implementasi fitur 003: Dua Misi Baru Track 1 (Bab 3 & Bab 7 — 33 Langkah)"
---

# Implementation Plan: Dua Misi Baru Track 1 (Bab 3 & Bab 7)

**Branch**: `main` | **Date**: 2026-12-10 | **Spec**: `specs/003-dua-misi-baru-track-1/spec.md`  
**Input**: `specs/003-dua-misi-baru-track-1/spec.md`, `.specify/memory/constitution.md` v1.1.0, audit kode nyata (`virtualRouter.ts`, `lab.ts`, `trail.ts`, `grader.ts`, `missionSchema.ts`, `curriculum.ts`, `blogPosts.ts`, `glossary.ts`, `tests/missions.data.test.ts`), serta referensi standar internet (RFC 9110 §15.5.10, RFC 9457, Stripe Webhook Reliability & Standard Webhooks).

---

## Summary

Menambah 2 misi berbasis JSON murni (`misi-3.6` di Bab 3 dan `misi-7.4` di Bab 7) sehingga Track 1 genap **33 langkah** (6 fondasi + 27 misi). Seluruh logika simulasi dijalankan 100% lokal di `VirtualRouter` secara deterministik, tanpa menambah dependensi npm baru dan tanpa mengubah mekanisme penilai `grader.ts` maupun skema `missionSchema.ts`.

---

## Technical Context

- **Language/Framework**: TypeScript, React 19, React Router 7, Vite 8, Zod, Vitest (`tests/`).
- **Storage**: `localStorage` (`massbim_lab_v3`, tidak mengubah kunci kode misi lama), `sessionStorage` per misi (`src/engine/trail.ts`).
- **Constraints**:
  - `constitution.md` Prinsip I & II: nol `fetch()` eksternal, anti-prototype-pollution, 0 fungsi pada data misi, setiap misi wajib punya kunci lulus, `initialRequest` gagal, dan minimal 1 jalan pintas gagal yang teruji otomatis.
  - `AGENTS.md`: dilarang menyentuh `vite.config.ts`, skrip `dev` di `package.json`, maupun `metadata.json`.
  - Tidak ada perubahan *storage schema* `ProgressStoreV3`: pengguna yang sudah menyelesaikan 31 langkah lama otomatis melihat `31/33` langkah selesai tanpa kehilangan XP atau riwayat.
- **Scale/Scope**: +2 berkas JSON misi (`25` → `27` misi, total `33` item kurikulum), +2 rute baru di `virtualRouter.ts`, pembaruan minor tipe `VirtualState`, `trail.ts` (jika perlu cek skema `stateAfter`), `curriculum.ts` (`CHAPTER_SUMMARIES`), `blogPosts.ts`, `glossary.ts`, `tests/fixtures/item-codes.json`, `tests/missions.data.test.ts`, dan sinkronisasi dokumen.

---

## Constitution Check

| Prinsip | Kepatuhan | Catatan |
|---|---|---|
| I. Praktik Aman di Browser | Lulus | Nol `fetch()` eksternal; payload JSON disanitasi lewat `sanitizeJsonPayload`; kode misi lama tetap tidak berubah. |
| II. Penilaian yang Jujur | Lulus | `misi-3.6` & `misi-7.4` berbentuk JSON murni tervalidasi `MissionDefinitionSchema`, dinilai dari jejak langkah (`after`, `valueFrom`) dan memiliki bukti `key`, `initialRequest`, dan `shortcuts` di `npm test`. |
| III. Bahasa dan Nada | Lulus | Narasi Bahasa Indonesia santai ("kamu"), istilah standar industri tetap Inggris (`409 Conflict`, `Webhook`, `Idempotent`, `X-Signature-256`). |
| IV. Ramah untuk Semua Pengguna | Lulus | Tidak mengubah komponen UI layout/tema; memakai komponen `MissionPage` dan indikator `waitingFor` yang sudah aksesibel. |
| V. Sederhana dan Terverifikasi | Lulus | Nol dependensi baru; diverifikasi `npm run lint`, `npm run build`, dan `npm test`. |

---

## Keputusan Desain & Arsitektur

### D1. Rute `POST /v1/orders/:id/cancel` di `VirtualRouter` (`misi-3.6`)
- **Tipe `VirtualState` (`src/types/lab.ts`)**:
  - Tambah `'cancelled'` pada union status `orders`: `status: 'pending' | 'paid' | 'shipped' | 'cancelled'`.
  - Cek `src/engine/trail.ts` agar skema Zod `stateAfter` tidak menolak field/nilai baru (saat ini `trail.ts` memvalidasi `stateAfter` sebagai `z.record(...)` atau bentuk `VirtualState` — diverifikasi dan disesuaikan bila ketat).
- **Perilaku `POST /v1/orders/:id/cancel`**:
  - Tidak ditemukan → `404` RFC 9457 (`ORDER_NOT_FOUND`).
  - `found.status === 'paid'` → `409 Conflict` RFC 9457 (`ORDER_ALREADY_PAID`, `humanHint` menjelaskan perbedaan `409` konflik state vs `422` validasi input).
  - `found.status === 'cancelled'` → `409 Conflict` RFC 9457 (`ORDER_ALREADY_CANCELLED`).
  - `found.status === 'shipped'` → `409 Conflict` RFC 9457 (`ORDER_ALREADY_SHIPPED`).
  - `found.status === 'pending'` → ubah status di `nextState.orders` menjadi `'cancelled'` dan kembalikan `200 OK` `{ data: updatedOrder, message: 'Pesanan berhasil dibatalkan.' }`.
- **Isolasi terhadap misi lain**: `ord_102` dipakai pada `misi-6.1` (`GET /v1/audit/bola-vulnerable/orders/ord_102`), namun setiap misi memegang salinan `VirtualState` terisolasi sejak Fitur 002 sehingga tidak saling memengaruhi.

### D2. Rute `POST /v1/webhooks/qris` di `VirtualRouter` (`misi-7.4`)
- **Tipe `VirtualState` (`src/types/lab.ts`)**:
  - Tambah `processedWebhookIds: string[]` di `VirtualState` dan inisialisasi `[]` di `createInitialVirtualState()`.
- **Determinisme Anti-Replay (`1765180800 ± 300` detik)**:
  - Konstanta `SIMULATED_WEBHOOK_NOW_SEC = 1765180800` dan `WEBHOOK_TOLERANCE_SEC = 300`.
  - Nilai `X-Webhook-Timestamp` dianggap valid bila angka bulat dalam rentang `[1765180500, 1765181100]`.
  - Nilai di luar rentang (mis. `1765170000` pada `initialRequest`) mengembalikan `401 Unauthorized` (`WEBHOOK_TIMESTAMP_EXPIRED`).
  - `X-Signature-256` wajib berawalan `sha256=` dan panjang ≥ 20 karakter (`401` `WEBHOOK_SIGNATURE_INVALID` bila tidak memenuhi).
- **Konsumsi Idempoten (`at-least-once delivery`)**:
  - Payload wajib JSON (`415` bila `Content-Type` bukan `application/json`) dan memiliki string `id` tidak kosong (`422` `MISSING_EVENT_ID` bila kosong).
  - Bila `eventId` belum ada di `state.processedWebhookIds`: tambahkan ke `nextState.processedWebhookIds` dan balas `200 OK` `{ verified: true, event_id: eventId, type: parsedBody?.type ?? 'qris.settlement', processed: true, duplicate: false, message: 'Event webhook diterima dan diproses untuk pertama kali.' }`.
  - Bila `eventId` sudah ada di `state.processedWebhookIds`: jangan proses ulang, balas `200 OK` `{ verified: true, event_id: eventId, type: parsedBody?.type ?? 'qris.settlement', processed: true, duplicate: true, message: 'Event duplikat dikenali — diabaikan secara idempoten tanpa eksekusi ganda.' }`.

### D3. Struktur Checks, Key, dan Shortcuts Kedua Misi Baru
- **`misi-3.6.json` (`chapterNumber: 3`, `orderInChapter: 6`, `helpTier: "quick-fill"`, `xp: 75`):**
  - `initialRequest`: `POST {{base_url}}/v1/orders/ord_101/cancel` (menghasilkan `409`).
  - `checks`:
    1. `observe-409`: `POST` ke `/v1/orders/ord_101/cancel` menghasilkan `409` dan `response.body` `code == "ORDER_ALREADY_PAID"`.
    2. `cancel-pending-order` (`after: "observe-409"`): `POST` ke `/v1/orders/ord_102/cancel` menghasilkan `200` dan `response.body` `data.status == "cancelled"` serta `state` `orders.1.status == "cancelled"`.
  - `key`: 2 langkah berurutan (`ord_101/cancel` → `ord_102/cancel`).
  - `shortcuts`: (1) langsung `POST /v1/orders/ord_102/cancel` tanpa mengamati `409`, (2) `DELETE /v1/orders/ord_102`, (3) selip `/v1/orders/ord_102/cancel` di query string.
- **`misi-7.4.json` (`chapterNumber: 7`, `orderInChapter: 4`, `helpTier: "openapi"`, `xp: 100`):**
  - `initialRequest`: `POST {{base_url}}/v1/webhooks/qris` dengan `X-Webhook-Timestamp: "1765170000"` (kedaluwarsa → `401`) dan `id: "evt_qris_701"`.
  - `openApiSpec`: mendokumentasikan `POST /v1/webhooks/qris`, header wajib (`Content-Type`, `X-Signature-256`, `X-Webhook-Timestamp` dengan acuan waktu server `1765180800 ± 300s`), field `id`, dan status `200`/`401`/`422`.
  - `checks`:
    1. `verify-fresh-webhook`: `POST /v1/webhooks/qris`, `response.status == 200`, `response.body` `processed == true`, `response.body` `duplicate == false`.
    2. `idempotent-duplicate` (`after: "verify-fresh-webhook"`): `POST /v1/webhooks/qris`, `request.body` `id` `equals` `valueFrom` (`check: "verify-fresh-webhook"`, `target: "response.body"`, `path: "event_id"`), `response.status == 200`, `response.body` `duplicate == true`.
  - `key`: 2 langkah `POST /v1/webhooks/qris` dengan `X-Webhook-Timestamp: "1765180800"`, `X-Signature-256: "sha256=9a4f7c2e1b80d3a55f6e2c1b9d8a7f04"`, dan `id: "evt_qris_701"`.
  - `shortcuts`: (1) kirim 1x saja dengan header valid tanpa pengulangan, (2) kirim 2x dengan `id` berbeda (`evt_qris_701` lalu `evt_qris_702`), (3) tanpa `X-Signature-256` valid, (4) selip `/v1/webhooks/qris` di query string.

### D4. Sinkronisasi Kurikulum, Blog, Glosarium, Tes & Dokumen
- `src/data/curriculum.ts`: perbarui `subtitle` Bab 3 dan Bab 7 di `CHAPTER_SUMMARIES` (hanya baris `CHAPTER_SUMMARIES`).
- `src/data/glossary.ts`: tambah entri `conflict-409` (`409 Conflict`).
- `src/data/blogPosts.ts`: tambah `'konflik-state-409-rfc9110'` ke `relatedMissionSlugs` Bab 3 dan `'webhook-signature-dan-idempotensi'` ke `relatedMissionSlugs` Bab 7 (serta ringkasan singkat di bagian artikel terkait bila relevan; rapikan juga kalimat minor di `misi-7.3.json` bila masih menumpang menyebut `/sandbox` sebagai pengganti misi webhook).
- `tests/fixtures/item-codes.json` & `tests/missions.data.test.ts`: perbarui dari 31 → 33 kode item dan `25` → `27` berkas misi JSON.
- `README.md`, `catatan/serah-terima.md`, `catatan/catatan-sinkronisasi.md`: perbarui status jumlah langkah menjadi **33 langkah** dan catat ringkasan Fitur 003.

---

## Project Structure (Perubahan File)

```text
content/rest-api/missions/
├── misi-3.6.json                 (baru)
└── misi-7.4.json                 (baru)
src/types/lab.ts                  (ubah: status 'cancelled', processedWebhookIds)
src/engine/virtualRouter.ts       (ubah: +2 rute POST /v1/orders/:id/cancel & POST /v1/webhooks/qris)
src/engine/trail.ts               (cek/ubah bila validasi stateAfter perlu)
src/data/curriculum.ts            (ubah: CHAPTER_SUMMARIES Bab 3 & Bab 7)
src/data/glossary.ts              (ubah: tambah conflict-409)
src/data/blogPosts.ts             (ubah: relatedMissionSlugs Bab 3 & Bab 7 + ringkasan)
tests/fixtures/item-codes.json    (ubah: 31 -> 33 kode)
tests/missions.data.test.ts       (ubah: 25 -> 27 file JSON)
tests/virtual-router-003.test.ts  (baru/opsional: unit edge case 409/404 & 401/415/422/200)
README.md, catatan/serah-terima.md, catatan/catatan-sinkronisasi.md (ubah: sinkron 33 langkah)
```
