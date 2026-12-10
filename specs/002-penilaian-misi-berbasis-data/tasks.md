---
description: "Daftar tugas fitur 002: Penilaian Misi Berbasis Data dan Anti Jalan Pintas"
---

# Tasks: Penilaian Misi Berbasis Data dan Anti Jalan Pintas

**Input**: `specs/002-penilaian-misi-berbasis-data/spec.md`, `specs/002-penilaian-misi-berbasis-data/plan.md` (termasuk Revisi R1), `.specify/memory/constitution.md` v1.1.0, serta hasil audit kode nyata (`virtualRouter.ts`, `MissionPage.tsx`, `RequestWorkbench.tsx`, `storage.ts`, `curriculum.ts`) dan referensi standar (Hurl `[Captures]`/`[Asserts]`, Postman request chaining, PortSwigger/TryHackMe multi-step grading, RFC 9110/8594).

**Tests**: Wajib (constitution prinsip II & V; spec US3 — tiga bukti otomatis per misi: kunci lulus, `initialRequest` tidak lulus, dan minimal satu jalan pintas tidak lulus).

## Format dan Cara Pakai

- Format: `[ID] [P?] [Story] [Pelaksana] Deskripsi`
- **[P]**: boleh dikerjakan bersamaan (file berbeda, tidak saling bergantung).
- **[Pelaksana]**: `AI Studio` (kode & tes) dan `Pemilik` (keputusan push di panel GitHub AI Studio, PR di GitHub web, cek preview/live).
- **Cara perintah fleksibel**: pemilik dapat memerintah **per tugas** (`"kerjakan tugas T001"` untuk bagian yang padat/butuh ketelitian tinggi) atau **per fase** (`"kerjakan Phase 1"` untuk kelompok tugas yang ringan).
- Setiap tugas atau fase yang selesai ditutup dengan `npm run lint`, `npm run build`, dan `npm test`, lalu laporan file yang diubah.
- **Kebijakan push**: selama pengerjaan, verifikasi dilakukan di AI Studio (cek standar + preview). Push ke `main` dilakukan saat pemilik siap menguji GitHub Actions CI dan Cloudflare Preview sebelum PR ke `production`. Sebelum push, cocokkan *changed files* dan pastikan `vite.config.ts`, `metadata.json`, serta skrip `dev` di `package.json` tidak berubah.

## Catatan Hasil Audit Kode untuk Eksekusi

1. **`POST /v1/orders/export` (`misi-3.5`)**: di `src/engine/virtualRouter.ts` belum mengembalikan `newVariables: { job_id }`, `DEFAULT_VARIABLES` di `src/utils/storage.ts` belum memiliki `job_id: ''`, dan toast di `src/components/lab/RequestWorkbench.tsx` masih menyebut `({{token}}) ... dari respons login/refresh`. Ketiganya diperbaiki di T004 dan T015.
2. **`valueFrom` pada `misi-7.1`**: selain membaca `response.body` via `path`, `valueFrom` harus mendukung pembacaan `response.header` via `name` (untuk mencocokkan `ETag` ke `If-None-Match`).
3. **`misi-7.2` dan `misi-8.2`**: `virtualRouter.ts` sudah mengembalikan semua data yang diperlukan (`X-RateLimit-Remaining`, `Retry-After`, `verified: true`).
4. **`misi-8.1`**: mengacu pada PortSwigger/TryHackMe dan karena `openApiSpec` sudah menyebut `/v2/capstone/checkout`, alur wajibnya adalah 2 langkah (`POST /v1/auth/refresh` 200 → `POST /v2/capstone/checkout` 201 memakai token hasil refresh via `after` + `valueFrom`), sedangkan `POST /v1/capstone/checkout` (410) tetap sebagai `initialRequest`.

---

## Phase 1: Fondasi Penilai Berbasis Data, Jejak, dan Tes Unit

**Goal**: Skema Zod, katalog pemeriksa (`grader.ts`), modul jejak + `sessionStorage` (`trail.ts`), loader JSON (`missions.ts`), dan tes unit berjalan tanpa mengubah perilaku 25 misi lama terlebih dahulu.

- [x] T001 [US2] [AI Studio] Perbarui `src/types/lab.ts`:
  - Tambah tipe `GraderTarget`, `GraderOperator`, `ValueFromRef` (mendukung `path?` dan `name?` + `prefix?`), `CheckCondition`, `MissionCheck`, `MissionShortcut`, `TrailEntry` (`rawRequest`, `request`, `response`, `stateAfter`).
  - Tambah field opsional `waitingFor?: string` pada `AssertionResult`.
  - Pada `CurriculumItem`, tambah field opsional `checks?: MissionCheck[]`, `key?: LabRequest[]`, `shortcuts?: MissionShortcut[]` (pertahankan `assertions` dan `quickFillRequest` opsional selama masa transisi sampai T017).
- [x] T002 [US2] [AI Studio] Buat `src/data/missionSchema.ts` memakai Zod `.strict()` (`plan.md` D2 & R1.8):
  - Validasi semua field misi, `checks` (array minimal 1), `key` (minimal 1 langkah), `shortcuts` (minimal 1 entri, masing-masing minimal 1 langkah).
  - Tolak segmen `path` yang memuat `__proto__`, `constructor`, atau `prototype`.
  - Gunakan `superRefine` untuk memastikan: `id` check unik dalam misi; target butuh `name`/`path` terisi sesuai tabel D3; `after` dan `valueFrom.check` merujuk `id` check yang ada sebelumnya; `valueFrom` mengisi `name` atau `path` sesuai targetnya.
  - Pastikan pesan error validasi selalu menyebut `itemCode` dan `id` check yang bermasalah (FR-006).
- [x] T003 [US1][US2][US5] [AI Studio] Buat `src/engine/grader.ts` (`plan.md` D3, D6, R1.2, R1.5, R1.7):
  - Implementasikan semua 12 `GraderTarget` (dengan `new URL(...)` untuk `request.host`/`request.path`/`request.query`, case-insensitive untuk header, `rawRequest` untuk `request.rawHeader`, JSON path aman anti-prototype-pollution untuk body/state, `replayedIdempotency` untuk `response.flag`).
  - Implementasikan semua 12 `GraderOperator` (`equals`, `notEquals`, `contains`, `notContains`, `oneOf`, `exists`, `absent`, `gt`, `gte`, `lt`, `lte`, `lengthEquals`) tanpa regex dari data.
  - Implementasikan `gradeMission(item, trail, previousResults?)`: `after` terpenuhi bila ada langkah mana pun sebelumnya yang meluluskan check rujukan; `valueFrom` mengambil nilai dari langkah sebelumnya yang meluluskan check rujukan (cocok dengan salah satu bila ada beberapa); gabungkan dengan `previousResults` secara OR per `id` check agar batas 30 langkah tidak menghilangkan check yang sudah lulus; isi `waitingFor` bila prasyarat `after` belum terpenuhi.
  - Implementasikan `nextKeyStep(item, trail)`: hitung prefix langkah `key` yang sudah dikerjakan berurutan (cocokkan `method` + `pathname` hasil parse) lalu kembalikan `{ step, stepNumber, totalSteps }`.
- [x] T004 [US1][US4] [AI Studio] Siapkan dukungan jejak dan `job_id` di `src/engine/virtualRouter.ts`, `src/utils/storage.ts`, dan `src/engine/trail.ts` (`plan.md` D4, D5, R1.1):
  - Di `src/engine/virtualRouter.ts`: pada cabang `POST /v1/orders/export`, kembalikan `newVariables: { job_id: jobId }`.
  - Di `src/utils/storage.ts`: tambahkan `job_id: ''` pada `DEFAULT_VARIABLES`.
  - Buat `src/engine/trail.ts`: ekspor `MAX_TRAIL_LENGTH = 30`, `executeStep(rawRequest, variables, state)` (mengembalikan `{ entry, nextState, newVariables }` dengan `entry.request` sudah ter-interpolasi), `runSteps(steps, initialVariables?, initialState?)`, serta helper `sessionStorage` kunci `massbim_lab_trail_v1:<itemCode>` (`loadMissionTrail`, `saveMissionTrail`, `clearMissionTrail`) dengan `try/catch`, skema Zod ringan, dan `stripDangerousKeys` (`src/utils/security.ts`).
- [x] T005 [US2][US4] [AI Studio] Buat `src/data/missions.ts` dan integrasi transisi di `src/data/curriculum.ts` (`plan.md` D1):
  - `src/data/missions.ts` memuat `/content/rest-api/missions/*.json` via `import.meta.glob`, memvalidasi dengan `MissionDefinitionSchema`, mencatat `itemCode` ke konsol dan melewati item gagal saat runtime jika invalid, lalu mengurutkan menurut `chapterNumber` dan `orderInChapter`.
  - Di `src/data/curriculum.ts`: selama transisi, ganti item lama di `TRACK_REST_API_ITEMS` dengan versi JSON dari `MISSIONS_FROM_JSON` bila `itemCode`-nya sudah tersedia.
- [x] T006 [P] [US1][US2] [AI Studio] Buat tes unit `tests/grader.test.ts` dan `tests/trail-storage.test.ts` (`plan.md` D9):
  - `tests/grader.test.ts`: uji setiap target dan operator, proteksi `__proto__`/`constructor`/`prototype`, path target yang diselipkan di query string/fragmen harus gagal, `after` & `valueFrom` (body + header + multi-match), OR-retention batas 30 langkah, dan `nextKeyStep`.
  - `tests/trail-storage.test.ts`: tiruan `sessionStorage` di environment `node` untuk uji simpan, pulihkan, reset/hapus, serta mengabaikan JSON rusak atau payload berbahaya.

**Checkpoint Phase 1**: `npm run lint`, `npm run build`, dan `npm test` (tes lama + unit baru) lulus.

---

## Phase 2: Migrasi 25 Misi ke JSON per Bab (US1, US2, US3)

**Goal**: Seluruh 25 misi pindah ke `content/rest-api/missions/<itemCode>.json` dengan `checks` (tanpa fungsi), `key`, dan `shortcuts`. Selama masa transisi, `tests/missions.grading.test.ts` mendukung misi ber-`checks` maupun yang belum dipindah agar `npm test` tetap hijau di setiap tugas.

- [x] T007 [US1][US2][US3] [AI Studio] Pindah **Bab 2** (`misi-2.1` s.d. `misi-2.5`) ke `content/rest-api/missions/misi-2.{1..5}.json` lengkap dengan `checks`, `key`, dan `shortcuts` (minimal jalan pintas query string, method salah, parameter kurang, atau nilai salah seperti `page=2&limit=5`), lalu hapus definisi Bab 2 dari `src/data/curriculum.ts`. Pastikan `npm test` tetap lulus.
- [x] T008 [US1][US2][US3] [AI Studio] Pindah **Bab 3** (`misi-3.1` s.d. `misi-3.5`) ke `content/rest-api/missions/misi-3.{1..5}.json` dan hapus definisi Bab 3 dari `src/data/curriculum.ts`. Pada `misi-3.5`: sesuaikan skenario sesuai FR-012 (hapus `"atau langsung poll GET /v1/exports/job_rekap_dec"`), `key` 2 langkah (`POST /v1/orders/export` → `GET {{base_url}}/v1/exports/{{job_id}}`), `checks` memakai `after` + `valueFrom` `job_id` ber-prefix `/v1/exports/`, dan `shortcuts` mencakup langsung `GET /v1/exports/job_rekap_dec` (baik tanpa maupun sesudah `POST`).
- [x] T009 [US1][US2][US3] [AI Studio] Pindah **Bab 4** (`misi-4.1` s.d. `misi-4.4`) ke `content/rest-api/missions/misi-4.{1..4}.json` dan hapus definisi Bab 4 dari `src/data/curriculum.ts`:
  - `4.1`: wajib `request.rawHeader` `X-API-Key` berisi `{{api_key}}` (`plan.md` R1.5); shortcut kunci mentah `ms_pub_ongkir_2026`.
  - `4.2`: 2 langkah `POST /v1/auth/login` → `GET /v1/orders` dengan token dari `valueFrom` (`after: "login-200"`); shortcut langsung `GET /v1/orders` dengan `ms_tok_kasir_active`.
  - `4.3`: `GET /v1/admin/audit-logs` dengan token kasir (`403`); shortcut tanpa token (`401`) dan dengan token admin (`200`).
  - `4.4`: 2 langkah `POST /v1/auth/refresh` → `GET /v1/orders` dengan token hasil refresh (`after` + `valueFrom`); shortcut `ms_tok_kasir_active` dan `ms_tok_kasir_refreshed` tanpa refresh.
- [x] T010 [US1][US2][US3] [AI Studio] Pindah **Bab 5** (`misi-5.1` s.d. `misi-5.3`) ke `content/rest-api/missions/misi-5.{1..3}.json` dan hapus definisi Bab 5 dari `src/data/curriculum.ts`:
  - `5.1`: `POST /v2/products` (`201`); shortcut `Accept: text/plain` (`406`) dan selip path di query string.
  - `5.2`: 2 langkah `GET /v1/legacy/menus` (`410`, header `Link` ada) → `GET /v1/products` (`200`, `after`); shortcut langsung `GET /v1/products`.
  - `5.3`: `OPTIONS /v1/products` dengan `Origin` (`204`, `Access-Control-Allow-Origin` ada); shortcut tanpa `Origin` (`400`) dan `GET /v1/products`.
- [x] T011 [US1][US2][US3] [AI Studio] Pindah **Bab 6** (`misi-6.1` s.d. `misi-6.3`) ke `content/rest-api/missions/misi-6.{1..3}.json` dan hapus definisi Bab 6 dari `src/data/curriculum.ts`:
  - `6.1`: 2 langkah `GET /v1/audit/bola-vulnerable/orders/ord_102` (`200`, `X-Security-Finding: OWASP-API1-BOLA`) → `GET /v1/audit/bola-secure/orders/ord_102` (`403`, `after`); shortcut langsung ke endpoint aman.
  - `6.2`: 2 langkah `GET /v1/admin/audit-logs` token kasir (`403`) → token admin (`200`, `after`); shortcut langsung pakai token admin.
  - `6.3`: `POST /v1/audit/checkout-secure` dengan payload manipulasi (`price`, `role`) tetap dihitung server (`total_idr: 156000`, `role_assigned: "customer"`); shortcut tanpa field manipulasi, `qty: 1`, dan query string.
- [x] T012 [US1][US2][US3] [AI Studio] Pindah **Bab 7** (`misi-7.1` s.d. `misi-7.3`) ke `content/rest-api/missions/misi-7.{1..3}.json` dan hapus definisi Bab 7 dari `src/data/curriculum.ts`:
  - `7.1`: 2 langkah `GET /v1/products/prod_01` (`200`, `ETag` ada) → `GET /v1/products/prod_01` dengan `If-None-Match` dari `valueFrom` (`target: "response.header"`, `name: "ETag"`, `after`) → `304`; shortcut langsung kirim `If-None-Match: "prod-v1-a82c"` tanpa `GET` awal (`plan.md` R1.3).
  - `7.2`: 4× `GET /v1/payments` (3× `200`, ke-4 `429` dengan `Retry-After`); shortcut 1× `GET /v1/payments` (`200`), 3× `GET /v1/payments`, dan `POST /v1/payments`.
  - `7.3`: 2× `POST /v1/payments` ber-`Idempotency-Key` & payload sama hingga ke-2 mendapat `response.flag` `replayedIdempotency: true` (`after`); shortcut 1× kirim saja dan 2× kirim dengan `amount_idr` berbeda (`422`).
- [x] T013 [US1][US2][US3] [AI Studio] Pindah **Bab 8** (`misi-8.1` & `misi-8.2`) ke `content/rest-api/missions/misi-8.{1..2}.json` dan hapus definisi Bab 8 dari `src/data/curriculum.ts`:
  - `8.1`: 2 langkah `POST /v1/auth/refresh` (`200`) → `POST /v2/capstone/checkout` (`201`) dengan `Authorization` dari `valueFrom` token refresh (`after`) + `Idempotency-Key` + `amount_idr > 0` + `checkout_at` ISO 8601; shortcut langsung `POST /v2/capstone/checkout` memakai `Bearer ms_tok_kasir_active` atau `ms_tok_kasir_refreshed` tanpa refresh.
  - `8.2`: `POST /v2/capstone/webhooks/verify` (`200`, `verified: true`) dengan `X-Signature-256: sha256=...` dan `X-Webhook-Timestamp` valid; shortcut tanpa `X-Webhook-Timestamp` (`401`), signature pendek (`401`), dan path diselipkan di query string.

**Checkpoint Phase 2**: 25 file JSON misi tervalidasi, tidak ada lagi definisi misi di `src/data/curriculum.ts`.

---

## Phase 3: Tes Penuh 25 Misi & Pembaruan UI (US1, US2, US3, US4, US5)

**Goal**: Seluruh 25 misi tervalidasi lewat tes 3-kelompok (`key`, `initialRequest`, `shortcuts`), dan UI menjalankan jejak langkah, `sessionStorage`, Isi Contoh berlangkah, state misi terisolasi dari Sandbox, serta tampilan `waitingFor`.

- [x] T014 [US2][US3] [AI Studio] Perbarui `tests/missions.data.test.ts` dan tulis ulang `tests/missions.grading.test.ts` (`plan.md` D9):
  - `tests/missions.data.test.ts`: validasi semua file di `content/rest-api/missions/*.json` (jumlah = 25) dengan `MissionDefinitionSchema`, pastikan 0 fungsi di `checks`, `id` unik, `after`/`valueFrom` sah, `key` ≥ 1, `shortcuts` ≥ 1, serta pertahankan cek `item-codes.json` & `DEPRECATED_ITEM_ALIASES`.
  - `tests/missions.grading.test.ts`: gunakan `runSteps` + `gradeMission` untuk seluruh 25 misi: (1) `key` lulus semua check; (2) `initialRequest` tidak meluluskan semua check; (3) setiap entri `shortcuts` tidak meluluskan semua check. Nama tes memuat `itemCode` dan nama jalan pintas.
- [x] T015 [US1][US5] [AI Studio] Perbarui `src/components/lab/RequestWorkbench.tsx` (`plan.md` D4 & R1.6):
  - Tambah props opsional `virtualState?: VirtualState` dan `onVirtualStateChange?: (next: VirtualState) => void`; bila tidak diberikan (mis. di `SandboxPage`), pakai `virtualState`/`setVirtualState` dari `LabContext`.
  - Jalankan request memakai `executeStep` (`src/engine/trail.ts`), perbarui state lewat handler aktif, dan panggil `onExecuted?.(entry)` dengan `TrailEntry`.
  - Perbarui teks toast saat `result.newVariables` terisi agar menyebut variabel yang diperbarui secara dinamis (termasuk `{{job_id}}` maupun `{{token}}`).
- [x] T016 [US1][US4][US5] [AI Studio] Perbarui `src/App.tsx` dan `src/pages/MissionPage.tsx` (`plan.md` D5, D6, D10, R1.6, R1.7):
  - Di `src/App.tsx`: bungkus atau beri `key` berdasarkan `missionSlug` untuk `MissionPage` agar state lokal misi bersih saat berpindah misi.
  - Di `src/pages/MissionPage.tsx`:
    - Pegang `virtualState` lokal misi, `trail`, dan `assertionResults`, pulihkan/simpan ke `sessionStorage` per `itemCode` lewat helper `trail.ts`.
    - Saat request dieksekusi (`handleExecuted(entry)`), simpan maksimal 30 entri `trail` terbaru lalu hitung hasil lewat `gradeMission(item, nextTrail, assertionResults)`.
    - Tombol **Reset Misi** memanggil `clearMissionTrail(item.itemCode)`, mengembalikan `request` ke `initialRequest`, mengosongkan `trail` & `assertionResults`, dan mereset `virtualState` lokal (tanpa menyentuh Sandbox di `LabContext`).
    - Untuk `helpTier === 'quick-fill'`, gunakan `nextKeyStep(item, trail)` untuk mengisi langkah kunci berikutnya, dengan label `"Isi Contoh (langkah X dari Y)"` bila `key.length > 1`.
    - Pada daftar kriteria kelulusan, bila item punya `waitingFor`, tampilkan teks `"Kerjakan dulu: <label>"` disertai ikon `Clock` (`lucide-react`) agar tidak bergantung pada warna saja (FR-020).

**Checkpoint Phase 3**: `npm run lint`, `npm run build`, `npm test` lulus penuh untuk 25 misi + UI berjalan di preview AI Studio.

---

## Phase 4: Pembersihan, Sinkronisasi Dokumen, dan Verifikasi Rilis

**Goal**: Tidak ada sisa fungsi `evaluate` di data misi, dokumen sinkron, uji manual dan SC-001 s.d. SC-007 terpenuhi, dan rilis ke `production` saat pemilik siap.

- [x] T017 [US2] [AI Studio] Bersihkan sisa kode lama: hapus tipe `MissionAssertion` dan field lama `assertions` / `quickFillRequest` dari `src/types/lab.ts`, serta hapus kode transisi yang tidak dipakai di `src/data/curriculum.ts` (sisakan 6 fondasi + gabungan `MISSIONS_FROM_JSON`). Pastikan `npm run lint`, `npm run build`, `npm test` lulus.
- [x] T018 [P] [AI Studio] Perbarui `README.md`, `CONTRIBUTING.md`, dan `catatan/catatan-sinkronisasi.md` untuk mencatat lokasi data misi di `content/rest-api/missions/*.json` dan ringkasan fitur 002.
- [x] T019 [US1..US5] [AI Studio] Verifikasi teknis akhir:
  - Jalankan `npm run lint`, `npm run build`, dan `npm test` (pastikan waktu tes < 60 detik, SC-005, dan 0 fungsi di definisi misi, SC-001).
  - Uji SC-004: longgarkan sementara satu syarat di satu misi JSON, jalankan `npm test` untuk membuktikan tes jalan pintas gagal, lalu kembalikan persis seperti semula.
- [x] T020 [Pemilik] Verifikasi manual preview AI Studio / `main` (impor cadangan JSON lama SC-006, uji misi berlangkah banyak seperti 3.5, 4.4, 5.2, 6.1, 7.1, 8.1, reload tengah jalan, Reset Misi, Isi Contoh berlangkah, dan pastikan Sandbox tetap terpisah), lalu saat siap 🚀 Push ke `main`, cek GitHub Actions `ci` hijau & Cloudflare Preview, buat PR `main` → `production`, dan merge.

**Checkpoint Phase 4**: Fitur 002 selesai; seluruh `SC-001` sampai `SC-007` terpenuhi.

---

## Dependensi dan Urutan

- Phase 1 (T001 → T006) berurutan sebagian; T006 `[P]` setelah T002–T004 selesai.
- Phase 2 (T007–T013) berurutan per bab atau sekaligus sebagai satu fase.
- Phase 3 (T014–T016) setelah seluruh 25 file JSON selesai; T015 dan T016 saling melengkapi.
- Phase 4 (T017–T020) menutup fitur setelah Phase 3 lulus tes.
