import { z } from 'zod';
import type { CurriculumItem, LabRequest } from '../types/lab';

const req = (
  method: LabRequest['method'],
  url: string,
  headers: Record<string, string> = {},
  body = ''
): LabRequest => ({ method, url, headers, body });

export const CHAPTER_SUMMARIES = [
  { chapterNumber: 1, title: 'Cara Kerja Web & Anatomi HTTP', subtitle: '6 Fondasi Visual + Micro-Drill sebelum menembak API' },
  { chapterNumber: 2, title: 'Mengambil Data (GET) & Navigasi Koleksi', subtitle: 'Field Mask, Path Param, Query Filter, Offset & Cursor Pagination' },
  { chapterNumber: 3, title: 'Mengubah Data & Proses Asinkron', subtitle: 'POST 201, Validasi 400 vs 422, PATCH vs PUT, DELETE, & 202 Accepted' },
  { chapterNumber: 4, title: 'Autentikasi, Otorisasi & Variabel', subtitle: 'API Key, Chained Bearer Login, 401 vs 403, & Refresh Token' },
  { chapterNumber: 5, title: 'Kontrak OpenAPI, Versioning & CORS', subtitle: 'Content Negotiation 415, API Sunset 410, & Preflight OPTIONS' },
  { chapterNumber: 6, title: 'Keamanan API Nyata (OWASP Top 10)', subtitle: 'Audit BOLA/IDOR, Broken Function Auth, & Mass Assignment' },
  { chapterNumber: 7, title: 'Keandalan Produksi (Stripe-Grade)', subtitle: 'ETag 304, Rate Limit 429, Idempotency-Key & Webhook HMAC' },
  { chapterNumber: 8, title: 'Capstone: Incident Debugging', subtitle: '2 Investigasi Insiden Produksi Terpadu Lintas Konsep' },
] as const;

export const TRACK_REST_API_ITEMS: CurriculumItem[] = [
  // ==================== BAB 1: 6 FONDASI VISUAL + MICRO-DRILL ====================
  {
    trackSlug: 'rest-api',
    itemCode: 'bab1-01',
    slug: 'fondasi-client-server-dns-tls',
    chapterNumber: 1,
    chapterTitle: 'Cara Kerja Web & Anatomi HTTP',
    orderInChapter: 1,
    type: 'foundation',
    foundationKind: 'flow',
    helpTier: 'micro-drill',
    title: 'Client, Server, DNS & HTTPS/TLS',
    subtitle: 'Memahami perjalanan paket sebelum HTTP Request sampai ke backend.',
    durationMinutes: 3,
    xp: 30,
    domainTag: 'Kasir Warung Digital',
    scenario: 'Saat kasir menekan tombol "Cek Stok Kopi" di aplikasi HP, request tidak langsung melompat ke database. Browser/aplikasi mencari alamat IP lewat DNS, membuka saluran terenkripsi HTTPS/TLS, lalu mengirim pesan HTTP ke server API.',
    learningObjectives: [
      'Membedakan peran Client, DNS Resolver, Saluran TLS, API Server, dan Database.',
      'Memahami mengapa HTTPS melindungi token dan payload transaksi dari penyadapan jaringan publik.',
    ],
    initialRequest: req('GET', '{{base_url}}/v1/products'),
    assertions: [],
    productionTakeaway: 'API bekerja di atas jaringan nyata: masalah sering terjadi di lapisan DNS/TLS atau server sebelum menyentuh kode bisnis.',
    relatedBlogSlug: 'panduan-bab-1-anatomi-http',
    glossaryTerms: ['endpoint', 'status-code'],
  },
  {
    trackSlug: 'rest-api',
    itemCode: 'bab1-02',
    slug: 'fondasi-rest-resource-naming',
    chapterNumber: 1,
    chapterTitle: 'Cara Kerja Web & Anatomi HTTP',
    orderInChapter: 2,
    type: 'foundation',
    foundationKind: 'naming',
    helpTier: 'micro-drill',
    title: 'REST API & Desain Resource Naming',
    subtitle: 'Menghindari endpoint bergaya kata kerja seperti /buatOrder.',
    durationMinutes: 3,
    xp: 30,
    domainTag: 'Standar Industri (Google & Microsoft API Guide)',
    scenario: 'Dalam gaya arsitektur REST, URL mewakili kata benda (resource) seperti /v1/orders atau /v1/products, sedangkan aksinya diwakili oleh HTTP Method (GET, POST, PATCH, DELETE).',
    learningObjectives: [
      'Mengubah nama endpoint berbasis kata kerja menjadi kata benda jamak yang konsisten.',
      'Memahami hierarki sub-resource seperti /v1/users/12/orders.',
    ],
    initialRequest: req('GET', '{{base_url}}/v1/products'),
    assertions: [],
    productionTakeaway: 'Gunakan kata benda jamak pada URL dan biarkan HTTP Method menjelaskan aksinya.',
    relatedBlogSlug: 'panduan-bab-1-anatomi-http',
    glossaryTerms: ['endpoint', 'openapi'],
  },
  {
    trackSlug: 'rest-api',
    itemCode: 'bab1-03',
    slug: 'fondasi-anatomi-url-pii',
    chapterNumber: 1,
    chapterTitle: 'Cara Kerja Web & Anatomi HTTP',
    orderInChapter: 3,
    type: 'foundation',
    foundationKind: 'url-pii',
    helpTier: 'micro-drill',
    title: 'Anatomi URL & Larangan PII di Query',
    subtitle: 'Membedah Protocol, Path Param, Query Param, dan risiko kebocoran data sensitif.',
    durationMinutes: 4,
    xp: 35,
    domainTag: 'Keamanan URL',
    scenario: 'URL memiliki bagian terstruktur: protocol, domain, version, resource path, path parameter, dan query parameter. Data pribadi (PII) seperti NIK, password, atau API key dilarang keras ditaruh di Query URL karena tercatat di log server dan riwayat browser.',
    learningObjectives: [
      'Mengenali setiap segmen URL secara visual.',
      'Menghindari pengiriman password/NIK/token di Query Parameter.',
    ],
    initialRequest: req('GET', '{{base_url}}/v1/products/prod_01?fields=id,name,price'),
    assertions: [],
    productionTakeaway: 'Query Parameter hanya untuk filter/sort/pagination publik—taruh kredensial di Header atau Body.',
    relatedBlogSlug: 'panduan-bab-1-anatomi-http',
    glossaryTerms: ['path-param', 'query-param', 'pii'],
  },
  {
    trackSlug: 'rest-api',
    itemCode: 'bab1-04',
    slug: 'fondasi-headers-vs-body',
    chapterNumber: 1,
    chapterTitle: 'Cara Kerja Web & Anatomi HTTP',
    orderInChapter: 4,
    type: 'foundation',
    foundationKind: 'headers-body',
    helpTier: 'micro-drill',
    title: 'Amplop & Surat: Headers vs Body',
    subtitle: 'Menentukan kapan metadata masuk Header dan kapan data masuk Body.',
    durationMinutes: 3,
    xp: 30,
    domainTag: 'Anatomi Pesan HTTP',
    scenario: 'Bayangkan mengirim paket dokumen: HTTP Header adalah label di luar amplop (Authorization, Content-Type, X-Request-ID), sedangkan Body adalah isi surat di dalamnya (JSON pesanan).',
    learningObjectives: [
      'Membedakan fungsi Content-Type, Accept, Authorization, dan X-Request-ID.',
      'Memahami mengapa GET tidak semestinya membawa JSON Body.',
    ],
    initialRequest: req('POST', '{{base_url}}/v1/orders', { 'Content-Type': 'application/json' }, '{}'),
    assertions: [],
    productionTakeaway: 'Selalu sertakan header X-Request-ID atau simpan ID pelacakan dari respons error untuk memudahkan debugging bersama tim backend.',
    relatedBlogSlug: 'panduan-bab-1-anatomi-http',
    glossaryTerms: ['header', 'payload'],
  },
  {
    trackSlug: 'rest-api',
    itemCode: 'bab1-05',
    slug: 'fondasi-json-dan-iso8601',
    chapterNumber: 1,
    chapterTitle: 'Cara Kerja Web & Anatomi HTTP',
    orderInChapter: 5,
    type: 'foundation',
    foundationKind: 'json-iso',
    helpTier: 'micro-drill',
    title: 'Membaca JSON & Standar Tanggal ISO 8601',
    subtitle: 'Latihan kilat memperbaiki JSON rusak dan format waktu WIB (+07:00).',
    durationMinutes: 4,
    xp: 40,
    domainTag: 'Format Data Produksi',
    scenario: 'Sebagian besar error 400 dan 422 pada pemula berasal dari koma berlebih (trailing comma), tanda kutip tunggal di JSON, atau format tanggal lokal seperti "08-12-2026" alih-alih ISO 8601.',
    learningObjectives: [
      'Memperbaiki sintaks JSON yang invalid dengan cepat.',
      'Menulis timestamp ISO 8601 dengan offset zona waktu +07:00 atau UTC Z.',
    ],
    initialRequest: req('POST', '{{base_url}}/v1/appointments', { 'Content-Type': 'application/json' }, '{}'),
    assertions: [],
    productionTakeaway: 'Gunakan angka integer Rupiah (tanpa koma ribuan) dan tanggal ISO 8601 di semua API modern.',
    relatedBlogSlug: 'panduan-bab-1-anatomi-http',
    glossaryTerms: ['payload', 'iso-8601'],
  },
  {
    trackSlug: 'rest-api',
    itemCode: 'bab1-06',
    slug: 'fondasi-status-code-rfc9457',
    chapterNumber: 1,
    chapterTitle: 'Cara Kerja Web & Anatomi HTTP',
    orderInChapter: 6,
    type: 'foundation',
    foundationKind: 'status-rfc9457',
    helpTier: 'micro-drill',
    title: 'Pola Status Code & Error Standar RFC 9457',
    subtitle: 'Memahami kelompok 2xx–5xx serta format application/problem+json.',
    durationMinutes: 4,
    xp: 40,
    domainTag: 'Error Handling Modern',
    scenario: 'Anda tidak perlu menghafal puluhan kode secara acak: 2xx berarti sukses, 3xx pengalihan/cache, 4xx kesalahan pengirim (klien), dan 5xx masalah di server. Standar modern RFC 9457 membungkus detail error secara seragam.',
    learningObjectives: [
      'Memetakan situasi nyata ke kelompok status code yang tepat.',
      'Membaca properti type, title, status, detail, instance, dan errors[] pada RFC 9457.',
    ],
    initialRequest: req('GET', '{{base_url}}/v1/products/tidak-ada'),
    assertions: [],
    productionTakeaway: 'Bedakan 400 (sintaks rusak) vs 422 (aturan bisnis gagal) serta 401 (belum login) vs 403 (tidak punya izin).',
    relatedBlogSlug: 'panduan-bab-1-anatomi-http',
    glossaryTerms: ['status-code', 'rfc-9457'],
  },

  // ==================== BAB 2: MENGAMBIL DATA (GET) — 5 MISI ====================
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-2.1',
    slug: 'get-dasar-dan-field-mask',
    chapterNumber: 2,
    chapterTitle: 'Mengambil Data (GET) & Navigasi Koleksi',
    orderInChapter: 1,
    type: 'mission',
    helpTier: 'quick-fill',
    title: 'GET Katalog & Hemat Payload dengan Field Mask',
    subtitle: 'Mengambil daftar produk UMKM lalu menyaring kolom tertentu lewat ?fields=.',
    durationMinutes: 4,
    xp: 50,
    domainTag: 'Warung Kopi Nusantara (UMKM POS)',
    scenario: 'Aplikasi kasir mobile di daerah berjaringan lambat hanya membutuhkan id, name, dan price dari daftar produk agar ukuran respons ringan.',
    learningObjectives: [
      'Mengirim request GET ke endpoint koleksi /v1/products.',
      'Menerapkan query parameter ?fields=id,name,price (Field Mask).',
    ],
    initialRequest: req('GET', '{{base_url}}/v1/products'),
    quickFillRequest: req('GET', '{{base_url}}/v1/products?fields=id,name,price'),
    assertions: [
      {
        id: 'method-get',
        label: 'Gunakan HTTP Method GET',
        evaluate: (r) => ({ pass: r.method === 'GET', actual: r.method, expected: 'GET' }),
      },
      {
        id: 'status-200',
        label: 'Server merespons status 200 OK',
        evaluate: (_r, res) => ({ pass: res.status === 200, actual: String(res.status), expected: '200' }),
      },
      {
        id: 'fields-mask',
        label: 'Gunakan Field Mask ?fields=id,name,price (tanpa kolom stock/etag)',
        evaluate: (_r, res) => {
          const body = res.body as { data?: Array<Record<string, unknown>> } | null;
          const first = body?.data?.[0];
          const ok = Boolean(first && 'id' in first && 'name' in first && 'price' in first && !('stock' in first));
          return { pass: ok, actual: first ? Object.keys(first).join(', ') : 'kosong', expected: 'id, name, price' };
        },
      },
    ],
    productionTakeaway: 'Field Mask membantu aplikasi mobile menghemat kuota data dan mempercepat render daftar panjang.',
    relatedBlogSlug: 'panduan-bab-2-get-dan-pagination',
    glossaryTerms: ['endpoint', 'field-mask', 'query-param'],
  },
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-2.2',
    slug: 'path-parameter-dan-404',
    chapterNumber: 2,
    chapterTitle: 'Mengambil Data (GET) & Navigasi Koleksi',
    orderInChapter: 2,
    type: 'mission',
    helpTier: 'quick-fill',
    title: 'Path Parameter & Menangani 404 Not Found',
    subtitle: 'Membidik satu resource produk spesifik lewat jalur URL dan memahami respons 404.',
    durationMinutes: 4,
    xp: 50,
    domainTag: 'Katalog Produk UMKM',
    scenario: 'Untuk membuka halaman detail "Kopi Arabika Gayo", klien memanggil Path Parameter /v1/products/prod_01. Pertama, uji terlebih dahulu bagaimana server merespons bila ID tidak ditemukan, atau langsung tembak ID prod_01 yang sah.',
    learningObjectives: [
      'Membedakan endpoint koleksi (/v1/products) dengan endpoint tunggal (/v1/products/:id).',
      'Memastikan respons 200 OK mengembalikan objek data produk prod_01.',
    ],
    initialRequest: req('GET', '{{base_url}}/v1/products/prod_999'),
    quickFillRequest: req('GET', '{{base_url}}/v1/products/prod_01'),
    assertions: [
      {
        id: 'path-prod-01',
        label: 'Arahkan URL ke Path Parameter /v1/products/prod_01',
        evaluate: (r) => ({ pass: r.url.includes('/v1/products/prod_01'), actual: r.url, expected: '.../v1/products/prod_01' }),
      },
      {
        id: 'status-200',
        label: 'Status respons bernilai 200 OK',
        evaluate: (_r, res) => ({ pass: res.status === 200, actual: String(res.status), expected: '200' }),
      },
      {
        id: 'single-item',
        label: 'Data mengembalikan Kopi Arabika Gayo 250g',
        evaluate: (_r, res) => {
          const data = (res.body as { data?: { id?: string } } | null)?.data;
          return { pass: data?.id === 'prod_01', actual: data?.id ?? 'tidak ada', expected: 'prod_01' };
        },
      },
    ],
    productionTakeaway: 'Gunakan Path Parameter untuk identitas resource wajib, dan siapkan penanganan UI ramah saat API membalas 404 RFC 9457.',
    relatedBlogSlug: 'panduan-bab-2-get-dan-pagination',
    glossaryTerms: ['path-param', 'status-code', 'rfc-9457'],
  },
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-2.3',
    slug: 'query-filter-dan-multi-sort',
    chapterNumber: 2,
    chapterTitle: 'Mengambil Data (GET) & Navigasi Koleksi',
    orderInChapter: 3,
    type: 'mission',
    helpTier: 'quick-fill',
    title: 'Query Filter & Sorting Bertingkat',
    subtitle: 'Menyaring produk kopi di Bandung dan mengurutkan dari harga termahal.',
    durationMinutes: 5,
    xp: 60,
    domainTag: 'Marketplace Produk Lokal',
    scenario: 'Pelanggan ingin mencari kategori "kopi" yang dikirim dari "bandung" lalu diurutkan dari harga tertinggi ke terendah memakai konvensi tanda minus (-price).',
    learningObjectives: [
      'Menggabungkan beberapa Query Parameter dengan tanda &.',
      'Menggunakan konvensi sort=-price untuk urutan menurun (descending).',
    ],
    initialRequest: req('GET', '{{base_url}}/v1/products?category=kopi'),
    quickFillRequest: req('GET', '{{base_url}}/v1/products?category=kopi&city=bandung&sort=-price'),
    assertions: [
      {
        id: 'filter-category-city',
        label: 'Filter category=kopi dan city=bandung aktif',
        evaluate: (r) => ({
          pass: r.url.includes('category=kopi') && r.url.includes('city=bandung'),
          actual: r.url,
          expected: '?category=kopi&city=bandung&sort=-price',
        }),
      },
      {
        id: 'sort-desc',
        label: 'Urutan harga menurun (sort=-price, item pertama 115000)',
        evaluate: (_r, res) => {
          const list = (res.body as { data?: Array<{ price?: number }> } | null)?.data ?? [];
          const ok = list.length >= 2 && (list[0]?.price ?? 0) >= (list[1]?.price ?? 0);
          return { pass: ok, actual: list.map((i) => i.price).join(' -> '), expected: '115000 -> 78000' };
        },
      },
    ],
    productionTakeaway: 'Konvensi sort=-field sangat populer di API modern karena ringkas dan mudah dibaca.',
    relatedBlogSlug: 'panduan-bab-2-get-dan-pagination',
    glossaryTerms: ['query-param'],
  },
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-2.4',
    slug: 'offset-pagination',
    chapterNumber: 2,
    chapterTitle: 'Mengambil Data (GET) & Navigasi Koleksi',
    orderInChapter: 4,
    type: 'mission',
    helpTier: 'quick-fill',
    title: 'Offset Pagination (Page & Limit)',
    subtitle: 'Membagi daftar panjang menjadi halaman bernomor dengan metadata total.',
    durationMinutes: 4,
    xp: 55,
    domainTag: 'Dasbor Admin Gudang',
    scenario: 'Tabel inventaris di dasbor admin menampilkan 3 produk per halaman. Ambil halaman ke-2 dari /v1/products dengan limit 3.',
    learningObjectives: [
      'Menggunakan query ?page=2&limit=3.',
      'Membaca objek meta berisi total_items, total_pages, dan has_next_page.',
    ],
    initialRequest: req('GET', '{{base_url}}/v1/products?page=1&limit=3'),
    quickFillRequest: req('GET', '{{base_url}}/v1/products?page=2&limit=3'),
    assertions: [
      {
        id: 'page-2',
        label: 'Meminta halaman ke-2 dengan batas 3 item (?page=2&limit=3)',
        evaluate: (_r, res) => {
          const meta = (res.body as { meta?: { page?: number; limit?: number } } | null)?.meta;
          return {
            pass: meta?.page === 2 && meta?.limit === 3,
            actual: meta ? `page=${meta.page}, limit=${meta.limit}` : 'tanpa meta offset',
            expected: 'page=2, limit=3',
          };
        },
      },
      {
        id: 'three-items',
        label: 'Respons berisi tepat 3 item produk halaman kedua',
        evaluate: (_r, res) => {
          const list = (res.body as { data?: Array<{ id?: string }> } | null)?.data ?? [];
          return { pass: list.length === 3 && list[0]?.id === 'prod_04', actual: `${list.length} item (${list[0]?.id ?? '-'})`, expected: '3 item dimulai prod_04' };
        },
      },
    ],
    productionTakeaway: 'Offset pagination cocok untuk tabel admin bernomor halaman, tetapi rawan data bergeser bila daftar sering disisipi baris baru.',
    relatedBlogSlug: 'panduan-bab-2-get-dan-pagination',
    glossaryTerms: ['query-param'],
  },
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-2.5',
    slug: 'cursor-pagination',
    chapterNumber: 2,
    chapterTitle: 'Mengambil Data (GET) & Navigasi Koleksi',
    orderInChapter: 5,
    type: 'mission',
    helpTier: 'quick-fill',
    title: 'Cursor Pagination ala Stripe (starting_after)',
    subtitle: 'Menghindari data ganda pada daftar transaksi sibuk menggunakan penanda cursor.',
    durationMinutes: 5,
    xp: 65,
    domainTag: 'Pola Stripe API',
    scenario: 'Pada aplikasi mobile dengan infinite scroll, page=2 bisa menggeser data saat item baru masuk. Gunakan parameter starting_after=prod_03 dan limit=3 untuk mengambil potongan berikutnya secara stabil.',
    learningObjectives: [
      'Memakai ?starting_after=<id>&limit=3 untuk navigasi berbasis cursor.',
      'Memeriksa flag has_more dan next_cursor pada respons.',
    ],
    initialRequest: req('GET', '{{base_url}}/v1/products?limit=3'),
    quickFillRequest: req('GET', '{{base_url}}/v1/products?starting_after=prod_03&limit=3'),
    assertions: [
      {
        id: 'cursor-mode',
        label: 'Respons menggunakan pagination_mode: "cursor"',
        evaluate: (_r, res) => {
          const mode = (res.body as { pagination_mode?: string } | null)?.pagination_mode;
          return { pass: mode === 'cursor', actual: mode ?? '-', expected: 'cursor' };
        },
      },
      {
        id: 'starts-after-prod03',
        label: 'Item pertama adalah prod_04 tepat setelah prod_03',
        evaluate: (_r, res) => {
          const body = res.body as { data?: Array<{ id?: string }>; has_more?: boolean } | null;
          const firstId = body?.data?.[0]?.id;
          return {
            pass: firstId === 'prod_04' && body?.data?.length === 3 && body?.has_more === true,
            actual: `${firstId ?? '-'} (has_more=${String(body?.has_more)})`,
            expected: 'prod_04 (3 item, has_more=true)',
          };
        },
      },
    ],
    productionTakeaway: 'Cursor pagination jauh lebih cepat di database skala besar dan mencegah item terlewat atau muncul ganda.',
    relatedBlogSlug: 'panduan-bab-2-get-dan-pagination',
    glossaryTerms: ['cursor-pagination', 'query-param'],
  },

  // ==================== BAB 3: MENGUBAH DATA & ASINKRON — 5 MISI ====================
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-3.1',
    slug: 'post-buat-resi-201',
    chapterNumber: 3,
    chapterTitle: 'Mengubah Data & Proses Asinkron',
    orderInChapter: 1,
    type: 'mission',
    helpTier: 'quick-fill',
    title: 'POST Membuat Resi Baru (201 Created)',
    subtitle: 'Mengirim JSON Body beserta header Content-Type yang wajib.',
    durationMinutes: 5,
    xp: 65,
    domainTag: 'Logistik Nusantara',
    scenario: 'Gudang Bandung mengirim paket kopi ke Yogyakarta (berat 1200 gram) via kurir "JNE Reguler". Terbitkan resi baru lewat POST /v1/shipments dan pastikan header Content-Type: application/json terpasang.',
    learningObjectives: [
      'Mengirim method POST dengan header Content-Type: application/json.',
      'Menerima status 201 Created dan header Location menuju resource baru.',
    ],
    initialRequest: req(
      'POST',
      '{{base_url}}/v1/shipments',
      {},
      '{\n  "courier": "JNE Reguler",\n  "origin": "Bandung",\n  "destination": "Yogyakarta",\n  "weight_gram": 1200\n}'
    ),
    quickFillRequest: req(
      'POST',
      '{{base_url}}/v1/shipments',
      { 'Content-Type': 'application/json' },
      '{\n  "courier": "JNE Reguler",\n  "origin": "Bandung",\n  "destination": "Yogyakarta",\n  "weight_gram": 1200\n}'
    ),
    assertions: [
      {
        id: 'method-post',
        label: 'Gunakan method POST ke /v1/shipments',
        evaluate: (r) => ({ pass: r.method === 'POST' && r.url.includes('/v1/shipments'), actual: `${r.method} ${r.url}`, expected: 'POST .../v1/shipments' }),
      },
      {
        id: 'status-201',
        label: 'Server membalas 201 Created beserta Location header',
        evaluate: (_r, res) => ({
          pass: res.status === 201 && Boolean(res.headers['Location']),
          actual: `${res.status} (Location: ${res.headers['Location'] ?? 'tidak ada'})`,
          expected: '201 dengan Location header',
        }),
      },
    ],
    productionTakeaway: 'Gunakan 201 Created untuk pembuatan resource baru dan sertakan header Location agar klien tahu URL resource yang baru lahir.',
    relatedBlogSlug: 'panduan-bab-3-write-dan-async',
    glossaryTerms: ['payload', 'header', 'status-code'],
  },
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-3.2',
    slug: 'validasi-400-vs-422-rfc9457',
    chapterNumber: 3,
    chapterTitle: 'Mengubah Data & Proses Asinkron',
    orderInChapter: 2,
    type: 'mission',
    helpTier: 'quick-fill',
    title: 'Validasi Input: 400 vs 422 (RFC 9457)',
    subtitle: 'Memperbaiki JSON dan tanggal ISO 8601 pada form reservasi klinik.',
    durationMinutes: 5,
    xp: 70,
    domainTag: 'Antrean Klinik Puskesmas',
    scenario: 'Payload pendaftaran pasien awalnya memiliki sintaks rusak (400) dan tanggal non-standar "12-12-2026" (422). Perbaiki JSON dan ubah scheduled_at menjadi ISO 8601 lengkap (+07:00) hingga berhasil 201.',
    learningObjectives: [
      'Membaca detail field error dari struktur RFC 9457 (errors[].field).',
      'Mengirim scheduled_at dalam format ISO 8601 yang valid.',
    ],
    initialRequest: req(
      'POST',
      '{{base_url}}/v1/appointments',
      { 'Content-Type': 'application/json' },
      '{\n  "patient_name": "Nadia Kusuma",\n  "clinic": "Poli Gigi",\n  "scheduled_at": "12-12-2026",\n}'
    ),
    quickFillRequest: req(
      'POST',
      '{{base_url}}/v1/appointments',
      { 'Content-Type': 'application/json' },
      '{\n  "patient_name": "Nadia Kusuma",\n  "clinic": "Poli Gigi",\n  "scheduled_at": "2026-12-12T09:30:00+07:00"\n}'
    ),
    assertions: [
      {
        id: 'status-201',
        label: 'Reservasi berhasil dibuat dengan status 201 Created',
        evaluate: (_r, res) => ({ pass: res.status === 201, actual: String(res.status), expected: '201' }),
      },
      {
        id: 'iso-valid',
        label: 'Tanggal scheduled_at tersimpan dalam format ISO 8601',
        evaluate: (_r, res) => {
          const data = (res.body as { data?: { scheduledAt?: string } } | null)?.data;
          return { pass: Boolean(data?.scheduledAt?.includes('T')), actual: data?.scheduledAt ?? '-', expected: 'YYYY-MM-DDTHH:mm:ss+07:00' };
        },
      },
    ],
    productionTakeaway: '400 berarti parser gagal membaca sintaks; 422 berarti sintaks benar tapi aturan validasi bisnis gagal.',
    relatedBlogSlug: 'panduan-bab-3-write-dan-async',
    glossaryTerms: ['rfc-9457', 'iso-8601', 'status-code'],
  },
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-3.3',
    slug: 'patch-vs-put-update',
    chapterNumber: 3,
    chapterTitle: 'Mengubah Data & Proses Asinkron',
    orderInChapter: 3,
    type: 'mission',
    helpTier: 'quick-fill',
    title: 'PATCH (Sebagian) vs PUT (Ganti Utuh)',
    subtitle: 'Memperbarui stok dan harga satu produk secara aman tanpa menimpa field lain.',
    durationMinutes: 5,
    xp: 65,
    domainTag: 'Inventaris UMKM',
    scenario: 'Jika Anda mengirim PUT hanya berisi {"price": 75000}, server akan menolak (422) karena PUT menuntut seluruh field resource. Gunakan PATCH ke /v1/products/prod_01 untuk mengubah price saja menjadi 75000.',
    learningObjectives: [
      'Memahami perbedaan kontrak PATCH (partial update) dan PUT (full replacement).',
      'Berhasil memperbarui harga prod_01 tanpa menghilangkan name dan category.',
    ],
    initialRequest: req(
      'PUT',
      '{{base_url}}/v1/products/prod_01',
      { 'Content-Type': 'application/json' },
      '{\n  "price": 75000\n}'
    ),
    quickFillRequest: req(
      'PATCH',
      '{{base_url}}/v1/products/prod_01',
      { 'Content-Type': 'application/json' },
      '{\n  "price": 75000\n}'
    ),
    assertions: [
      {
        id: 'method-patch',
        label: 'Gunakan method PATCH pada /v1/products/prod_01',
        evaluate: (r) => ({ pass: r.method === 'PATCH' && r.url.includes('/v1/products/prod_01'), actual: r.method, expected: 'PATCH' }),
      },
      {
        id: 'price-updated',
        label: 'Status 200 OK dengan harga terbaru 75000 dan nama tetap utuh',
        evaluate: (_r, res) => {
          const data = (res.body as { data?: { price?: number; name?: string } } | null)?.data;
          return {
            pass: res.status === 200 && data?.price === 75000 && Boolean(data?.name),
            actual: data ? `price=${data.price}, name=${data.name}` : '-',
            expected: 'price=75000 & name utuh',
          };
        },
      },
    ],
    productionTakeaway: 'Dalam praktik REST API sehari-hari, PATCH lebih aman untuk perubahan parsial agar field lain tidak terhapus tidak sengaja.',
    relatedBlogSlug: 'panduan-bab-3-write-dan-async',
    glossaryTerms: ['payload', 'status-code'],
  },
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-3.4',
    slug: 'delete-dan-verifikasi-get',
    chapterNumber: 3,
    chapterTitle: 'Mengubah Data & Proses Asinkron',
    orderInChapter: 4,
    type: 'mission',
    helpTier: 'quick-fill',
    title: 'DELETE Resource (204 No Content)',
    subtitle: 'Menghapus resi uji coba dan memahami status 204 tanpa body.',
    durationMinutes: 4,
    xp: 60,
    domainTag: 'Logistik Nusantara',
    scenario: 'Pelanggan membatalkan pengiriman dengan resi JNE-BDG-88412 sebelum kurir menjemput. Hapus resi tersebut dengan method DELETE dan perhatikan respons 204 No Content.',
    learningObjectives: [
      'Menghapus resource spesifik memakai DELETE /v1/shipments/JNE-BDG-88412.',
      'Memahami mengapa respons 204 memiliki Body kosong.',
    ],
    initialRequest: req('GET', '{{base_url}}/v1/shipments/JNE-BDG-88412'),
    quickFillRequest: req('DELETE', '{{base_url}}/v1/shipments/JNE-BDG-88412'),
    assertions: [
      {
        id: 'method-delete',
        label: 'Kirim method DELETE ke /v1/shipments/JNE-BDG-88412',
        evaluate: (r) => ({ pass: r.method === 'DELETE' && r.url.includes('JNE-BDG-88412'), actual: `${r.method} ${r.url}`, expected: 'DELETE .../JNE-BDG-88412' }),
      },
      {
        id: 'status-204',
        label: 'Server membalas 204 No Content',
        evaluate: (_r, res) => ({ pass: res.status === 204, actual: String(res.status), expected: '204' }),
      },
    ],
    productionTakeaway: 'Jangan memanggil response.json() secara membabi buta pada status 204 di kode frontend karena body-nya kosong.',
    relatedBlogSlug: 'panduan-bab-3-write-dan-async',
    glossaryTerms: ['status-code', 'path-param'],
  },
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-3.5',
    slug: 'long-running-operation-202',
    chapterNumber: 3,
    chapterTitle: 'Mengubah Data & Proses Asinkron',
    orderInChapter: 5,
    type: 'mission',
    helpTier: 'quick-fill',
    title: 'Operasi Asinkron (202 Accepted + Polling)',
    subtitle: 'Menangani proses ekspor laporan berat ala Google API Design Guide.',
    durationMinutes: 5,
    xp: 75,
    domainTag: 'Laporan Pajak UMKM',
    scenario: 'Mengekspor 200.000 baris transaksi ke CSV butuh waktu lama. Server tidak membiarkan koneksi HTTP timeout; ia membalas 202 Accepted beserta status_url. Langkah 1: panggil POST /v1/orders/export (atau langsung poll GET /v1/exports/job_rekap_dec).',
    learningObjectives: [
      'Memahami peran 202 Accepted untuk tugas latar belakang.',
      'Melakukan GET ke status_url hingga status berubah menjadi "ready".',
    ],
    initialRequest: req('POST', '{{base_url}}/v1/orders/export', { 'Content-Type': 'application/json' }, '{"period": "2026-12"}'),
    quickFillRequest: req('GET', '{{base_url}}/v1/exports/job_rekap_dec'),
    assertions: [
      {
        id: 'poll-ready',
        label: 'Berhasil melakukan polling GET /v1/exports/... hingga status "ready"',
        evaluate: (r, res) => {
          const data = (res.body as { data?: { status?: string; downloadUrl?: string } } | null)?.data;
          return {
            pass: r.method === 'GET' && res.status === 200 && data?.status === 'ready' && Boolean(data?.downloadUrl),
            actual: data ? `status=${data.status}` : `HTTP ${res.status}`,
            expected: 'GET 200 dengan status="ready"',
          };
        },
      },
    ],
    productionTakeaway: 'Untuk proses >3 detik (ekspor PDF/CSV massal, AI processing), gunakan pola 202 Accepted + Polling atau Webhook.',
    relatedBlogSlug: 'panduan-bab-3-write-dan-async',
    glossaryTerms: ['async-202', 'status-code'],
  },

  // ==================== BAB 4: AUTENTIKASI, OTORISASI & VARIABEL — 4 MISI ====================
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-4.1',
    slug: 'x-api-key-dan-variabel',
    chapterNumber: 4,
    chapterTitle: 'Autentikasi, Otorisasi & Variabel',
    orderInChapter: 1,
    type: 'mission',
    helpTier: 'socratic',
    title: 'X-API-Key & Penggunaan Variabel {{api_key}}',
    subtitle: 'Mengautentikasi aplikasi klien saat mengakses API Cek Ongkir.',
    durationMinutes: 5,
    xp: 75,
    domainTag: 'API Cek Ongkir Publik',
    scenario: 'Endpoint GET /v1/shipping/rates?origin=Bandung&destination=Surabaya menolak permintaan anonim dengan 401. Sertakan header X-API-Key menggunakan variabel {{api_key}} tanpa mengetik kunci secara mentah.',
    learningObjectives: [
      'Mengirim API Key lewat Header (bukan di URL Query).',
      'Memanfaatkan variabel {{api_key}} di Request Builder.',
    ],
    initialRequest: req('GET', '{{base_url}}/v1/shipping/rates?origin=Bandung&destination=Surabaya'),
    hints: [
      'Konsep: API publik identifikasi aplikasi umumnya membaca kunci dari custom HTTP Header seperti X-API-Key.',
      'Bagian yang dicek: Buka tab Headers, tambahkan baris baru dengan nama key X-API-Key.',
      'Pola serupa: Isi value header X-API-Key dengan {{api_key}} lalu kirim ulang request.',
    ],
    assertions: [
      {
        id: 'uses-var',
        label: 'Header X-API-Key menggunakan variabel {{api_key}}',
        evaluate: (r) => {
          const val = Object.entries(r.headers).find(([k]) => k.toLowerCase() === 'x-api-key')?.[1] ?? '';
          return { pass: val.includes('{{api_key}}') || val === 'ms_pub_ongkir_2026', actual: val || 'kosong', expected: '{{api_key}}' };
        },
      },
      {
        id: 'status-200',
        label: 'Berhasil mendapat daftar tarif ongkir (200 OK)',
        evaluate: (_r, res) => ({ pass: res.status === 200, actual: String(res.status), expected: '200' }),
      },
    ],
    productionTakeaway: 'Jangan pernah commit nilai API Key asli ke kode frontend/Git publik—simpan sebagai variabel lingkungan.',
    relatedBlogSlug: 'panduan-bab-4-auth-dan-token',
    glossaryTerms: ['api-key', 'header', 'pii'],
  },
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-4.2',
    slug: 'chained-login-bearer-token',
    chapterNumber: 4,
    chapterTitle: 'Autentikasi, Otorisasi & Variabel',
    orderInChapter: 2,
    type: 'mission',
    helpTier: 'socratic',
    title: 'Chained Request: Login → Bearer Token',
    subtitle: 'Mendapat access_token dari login lalu menggunakannya untuk membaca /v1/orders.',
    durationMinutes: 6,
    xp: 85,
    domainTag: 'Autentikasi Kasir POS',
    scenario: 'Langkah 1: Login ke POST /v1/auth/login memakai {"email":"kasir@warung.id","password":"kopi2026"} agar variabel {{token}} otomatis terisi. Langkah 2: Panggil GET /v1/orders dengan header Authorization: Bearer {{token}}.',
    learningObjectives: [
      'Menjalankan alur berantai (chained request) antara endpoint login dan endpoint terproteksi.',
      'Menggunakan format standar Authorization: Bearer <token>.',
    ],
    initialRequest: req('POST', '{{base_url}}/v1/auth/login', { 'Content-Type': 'application/json' }, '{\n  "email": "kasir@warung.id",\n  "password": "kopi2026"\n}'),
    hints: [
      'Konsep: Endpoint terproteksi memeriksa header standar Authorization diawali kata kunci Bearer diikuti spasi dan token.',
      'Bagian yang dicek: Setelah POST /v1/auth/login berhasil 200, ganti method jadi GET ke {{base_url}}/v1/orders.',
      'Pola serupa: Tambahkan header Authorization dengan isi Bearer {{token}}.',
    ],
    assertions: [
      {
        id: 'orders-endpoint',
        label: 'Memanggil GET {{base_url}}/v1/orders dengan Bearer Token',
        evaluate: (r) => {
          const auth = Object.entries(r.headers).find(([k]) => k.toLowerCase() === 'authorization')?.[1] ?? '';
          return { pass: r.method === 'GET' && r.url.includes('/v1/orders') && auth.startsWith('Bearer '), actual: `${r.method} ${r.url} (${auth || 'no auth'})`, expected: 'GET .../v1/orders + Bearer {{token}}' };
        },
      },
      {
        id: 'status-200',
        label: 'Berhasil membuka data pesanan kasir (200 OK)',
        evaluate: (_r, res) => ({ pass: res.status === 200, actual: String(res.status), expected: '200' }),
      },
    ],
    productionTakeaway: 'Pola Bearer Token bersifat stateless: server memverifikasi token di setiap request tanpa menyimpan sesi di memori.',
    relatedBlogSlug: 'panduan-bab-4-auth-dan-token',
    glossaryTerms: ['bearer-token', 'header'],
  },
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-4.3',
    slug: 'bedakan-401-vs-403-rbac',
    chapterNumber: 4,
    chapterTitle: 'Autentikasi, Otorisasi & Variabel',
    orderInChapter: 3,
    type: 'mission',
    helpTier: 'socratic',
    title: '401 Unauthorized vs 403 Forbidden (RBAC)',
    subtitle: 'Membedakan kegagalan identitas dengan penolakan hak akses peran.',
    durationMinutes: 5,
    xp: 80,
    domainTag: 'Kontrol Akses Peran',
    scenario: 'Endpoint /v1/admin/audit-logs khusus untuk Admin. Uji akses memakai token Kasir (ms_tok_kasir_active) untuk mengamati 403 Forbidden, lalu pahami mengapa 403 berbeda dengan 401.',
    learningObjectives: [
      'Memicu dan menganalisis respons 403 Forbidden saat user sudah terautentikasi namun tidak berwenang.',
      'Membedakan Authentication (401) dan Authorization/RBAC (403).',
    ],
    initialRequest: req('GET', '{{base_url}}/v1/admin/audit-logs', {}),
    hints: [
      'Konsep: Jika tidak ada token, server membalas 401. Jika token sah milik kasir dikirim, server tahu siapa Anda namun menolak izin (403).',
      'Bagian yang dicek: Kirim header Authorization ke endpoint /v1/admin/audit-logs.',
      'Pola serupa: Isi header Authorization dengan Bearer ms_tok_kasir_active.',
    ],
    assertions: [
      {
        id: 'status-403',
        label: 'Berhasil membuktikan penolakan hak akses 403 Forbidden',
        evaluate: (_r, res) => ({ pass: res.status === 403, actual: String(res.status), expected: '403' }),
      },
    ],
    productionTakeaway: 'Selalu pisahkan 401 (arahkan user ke halaman login) dan 403 (tampilkan pesan "Anda tidak memiliki izin") di UI.',
    relatedBlogSlug: 'panduan-bab-4-auth-dan-token',
    glossaryTerms: ['bearer-token', 'status-code'],
  },
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-4.4',
    slug: 'refresh-token-flow',
    chapterNumber: 4,
    chapterTitle: 'Autentikasi, Otorisasi & Variabel',
    orderInChapter: 4,
    type: 'mission',
    helpTier: 'socratic',
    title: 'Token Kedaluwarsa & Refresh Token Flow',
    subtitle: 'Memperbarui access_token tanpa memaksa pengguna mengetik ulang password.',
    durationMinutes: 6,
    xp: 90,
    domainTag: 'Sesi Aplikasi Mobile',
    scenario: 'Permintaan awal memakai token kadaluarsa ms_tok_kasir_expired sehingga server membalas 401 TOKEN_EXPIRED. Tukar refresh_token ("ms_ref_kasir_2026") ke POST /v1/auth/refresh untuk mengisi {{token}} baru, lalu panggil ulang GET /v1/orders.',
    learningObjectives: [
      'Mengenali error TOKEN_EXPIRED dari API.',
      'Menjalankan POST /v1/auth/refresh lalu mengulang request GET /v1/orders dengan Bearer {{token}}.',
    ],
    initialRequest: req('GET', '{{base_url}}/v1/orders', { Authorization: 'Bearer ms_tok_kasir_expired' }),
    hints: [
      'Konsep: Access token berumur pendek demi keamanan; saat habis, klien menukar refresh_token di endpoint /v1/auth/refresh.',
      'Bagian yang dicek: Kirim POST ke {{base_url}}/v1/auth/refresh dengan body {"refresh_token": "ms_ref_kasir_2026"}.',
      'Pola serupa: Setelah /v1/auth/refresh membalas 200, kirim GET {{base_url}}/v1/orders dengan Authorization: Bearer {{token}}.',
    ],
    assertions: [
      {
        id: 'orders-200',
        label: 'Berhasil memanggil GET /v1/orders dengan token baru hasil refresh (200 OK)',
        evaluate: (r, res) => {
          const auth = Object.entries(r.headers).find(([k]) => k.toLowerCase() === 'authorization')?.[1] ?? '';
          return { pass: r.method === 'GET' && r.url.includes('/v1/orders') && res.status === 200 && !auth.includes('expired'), actual: `${res.status}`, expected: '200 dengan token hasil refresh' };
        },
      },
    ],
    productionTakeaway: 'Interceptor HTTP modern (seperti Axios/Fetch wrapper) otomatis melakukan refresh token secara diam-diam di balik layar saat menerima 401.',
    relatedBlogSlug: 'panduan-bab-4-auth-dan-token',
    glossaryTerms: ['bearer-token', 'status-code'],
  },

  // ==================== BAB 5: KONTRAK OPENAPI, VERSIONING & CORS — 3 MISI ====================
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-5.1',
    slug: 'openapi-contract-dan-415',
    chapterNumber: 5,
    chapterTitle: 'Kontrak OpenAPI, Versioning & CORS',
    orderInChapter: 1,
    type: 'mission',
    helpTier: 'socratic',
    title: 'Membaca Kontrak OpenAPI & Content Negotiation',
    subtitle: 'Mematuhi kontrak /v2/products agar tidak terkena error 415 atau 406.',
    durationMinutes: 5,
    xp: 80,
    domainTag: 'Integrasi Mitra B2B',
    scenario: 'Request yang ada mengirim Content-Type: text/plain ke POST /v2/products sehingga ditolak 415 Unsupported Media Type. Sesuaikan header Content-Type & Accept serta payload sesuai aturan OpenAPI v2.',
    learningObjectives: [
      'Memahami cara membaca kontrak tipe data dan header wajib pada spesifikasi API.',
      'Mengatasi error 415 Unsupported Media Type dan 406 Not Acceptable.',
    ],
    initialRequest: req('POST', '{{base_url}}/v2/products', { 'Content-Type': 'text/plain', Accept: 'application/json' }, '{\n  "name": "Kopi Tubruk Sachet",\n  "price_idr": 15000\n}'),
    hints: [
      'Konsep: Content-Type menyatakan format yang Anda kirim; Accept menyatakan format respons yang Anda harapkan.',
      'Bagian yang dicek: Periksa tab Headers pada request POST /v2/products.',
      'Pola serupa: Ubah Content-Type dari text/plain menjadi application/json.',
    ],
    openApiSpec: {
      method: 'POST',
      path: '/v2/products',
      summary: 'Tambah produk baru di API v2',
      requiredHeaders: ['Content-Type: application/json', 'Accept: application/json'],
      requestBodyFields: [
        { name: 'name', type: 'string', required: true, example: '"Kopi Tubruk"', description: 'Nama produk' },
        { name: 'price_idr', type: 'integer', required: true, example: '15000', description: 'Harga dalam Rupiah' },
      ],
      responses: [
        { status: 201, description: 'Produk v2 terbuat' },
        { status: 415, description: 'Content-Type bukan application/json' },
      ],
    },
    assertions: [
      {
        id: 'status-201',
        label: 'Kontrak /v2/products terpenuhi (201 Created)',
        evaluate: (_r, res) => ({ pass: res.status === 201, actual: String(res.status), expected: '201' }),
      },
    ],
    productionTakeaway: 'Selalu cek tab kontrak/OpenAPI terlebih dahulu sebelum menebak-nebak nama field API.',
    relatedBlogSlug: 'panduan-bab-5-kontrak-dan-cors',
    glossaryTerms: ['openapi', 'header', 'status-code'],
  },
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-5.2',
    slug: 'api-versioning-dan-410-gone',
    chapterNumber: 5,
    chapterTitle: 'Kontrak OpenAPI, Versioning & CORS',
    orderInChapter: 2,
    type: 'mission',
    helpTier: 'socratic',
    title: 'API Versioning & Sunset 410 Gone',
    subtitle: 'Membaca header Deprecation/Link saat endpoint lama dipensiunkan.',
    durationMinutes: 5,
    xp: 80,
    domainTag: 'Migrasi API Produksi',
    scenario: 'Aplikasi kasir lama masih memanggil GET /v1/legacy/menus yang baru saja dipensiunkan. Kirim request ke endpoint lama tersebut untuk membaca petunjuk header Link/Deprecation, lalu migrasikan ke endpoint penggantinya.',
    learningObjectives: [
      'Memahami fungsi status 410 Gone dibanding 404 Not Found.',
      'Menemukan successor-version dari header Link untuk bermigrasi dengan aman.',
    ],
    initialRequest: req('GET', '{{base_url}}/v1/legacy/menus'),
    hints: [
      'Konsep: Saat versi API dipensiunkan, server mengirim 410 Gone dengan header Link menunjuk URL pengganti.',
      'Bagian yang dicek: Kirim request awal lalu baca pesan detail & header Link di panel Response.',
      'Pola serupa: Pindahkan URL ke {{base_url}}/v1/products.',
    ],
    assertions: [
      {
        id: 'migrated-v1-products',
        label: 'Berhasil bermigrasi ke GET /v1/products (200 OK)',
        evaluate: (r, res) => ({ pass: r.url.includes('/v1/products') && res.status === 200, actual: `${r.url} -> ${res.status}`, expected: '.../v1/products -> 200' }),
      },
    ],
    productionTakeaway: 'Memasang header Deprecation & Sunset membantu pengguna API bermigrasi jauh sebelum endpoint dimatikan.',
    relatedBlogSlug: 'panduan-bab-5-kontrak-dan-cors',
    glossaryTerms: ['status-code', 'header'],
  },
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-5.3',
    slug: 'cors-dan-preflight-options',
    chapterNumber: 5,
    chapterTitle: 'Kontrak OpenAPI, Versioning & CORS',
    orderInChapter: 3,
    type: 'mission',
    helpTier: 'socratic',
    title: 'CORS & Preflight (OPTIONS) di Browser',
    subtitle: 'Memahami mengapa browser mengirim OPTIONS sebelum request lintas domain.',
    durationMinutes: 5,
    xp: 85,
    domainTag: 'Integrasi Frontend–Backend',
    scenario: 'Frontend di https://app.warungkita.id ingin mengirim request lintas domain ke API. Simulasikan pemeriksaan Preflight browser dengan method OPTIONS ke /v1/products beserta header Origin dan Access-Control-Request-Method.',
    learningObjectives: [
      'Mengetahui alasan error CORS hanya terjadi di browser, bukan di Postman/cURL.',
      'Memeriksa header Access-Control-Allow-Origin dan Access-Control-Allow-Methods pada respons 204.',
    ],
    initialRequest: req('OPTIONS', '{{base_url}}/v1/products', {}),
    hints: [
      'Konsep: Sebelum browser mengizinkan request lintas origin dengan header kustom/JSON, ia bertanya dulu lewat OPTIONS.',
      'Bagian yang dicek: Tambahkan header Origin (misal https://app.warungkita.id) dan Access-Control-Request-Method: POST.',
      'Pola serupa: Pastikan Origin terisi lalu tekan Kirim agar server membalas 204 beserta header Access-Control-Allow-*.',
    ],
    assertions: [
      {
        id: 'options-204',
        label: 'Preflight OPTIONS lolos dengan 204 dan header Access-Control-Allow-Origin',
        evaluate: (r, res) => ({
          pass: r.method === 'OPTIONS' && res.status === 204 && Boolean(res.headers['Access-Control-Allow-Origin']),
          actual: `${res.status} (ACAO: ${res.headers['Access-Control-Allow-Origin'] ?? 'tidak ada'})`,
          expected: '204 dengan Access-Control-Allow-Origin',
        }),
      },
    ],
    productionTakeaway: 'CORS diatur di sisi server backend, bukan dimatikan di browser; selalu izinkan domain frontend tepercaya saja.',
    relatedBlogSlug: 'panduan-bab-5-kontrak-dan-cors',
    glossaryTerms: ['cors', 'header'],
  },

  // ==================== BAB 6: KEAMANAN API NYATA (OWASP TOP 10) — 3 MISI ====================
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-6.1',
    slug: 'audit-bola-idor',
    chapterNumber: 6,
    chapterTitle: 'Keamanan API Nyata (OWASP Top 10)',
    orderInChapter: 1,
    type: 'mission',
    helpTier: 'socratic',
    title: 'Audit BOLA / IDOR (OWASP API1)',
    subtitle: 'Menguji apakah endpoint pesanan membocorkan data milik pengguna lain.',
    durationMinutes: 5,
    xp: 90,
    domainTag: 'Keamanan Aplikasi Web',
    scenario: 'Anda login sebagai usr_bimo (pemilik ord_101). Uji endpoint rentan /v1/audit/bola-vulnerable/orders/ord_101 dengan mengganti ID menjadi ord_102 milik pengguna lain, lalu bandingkan dengan /v1/audit/bola-secure/orders/ord_102.',
    learningObjectives: [
      'Membuktikan celah Broken Object Level Authorization (BOLA/IDOR) dengan mengganti ID resource.',
      'Memastikan endpoint yang aman menolak akses lintas pemilik dengan 403.',
    ],
    initialRequest: req('GET', '{{base_url}}/v1/audit/bola-vulnerable/orders/ord_101', { Authorization: 'Bearer ms_tok_kasir_active' }),
    hints: [
      'Konsep: BOLA terjadi saat server mengecek token valid, tapi lupa mengecek apakah pemilik ID cocok dengan user yang login.',
      'Bagian yang dicek: Pertama ubah ord_101 menjadi ord_102 pada URL vulnerable, lalu uji URL /v1/audit/bola-secure/orders/ord_102.',
      'Pola serupa: Target akhir misi ini adalah memverifikasi endpoint /v1/audit/bola-secure/orders/ord_102 memblokir akses dengan 403.',
    ],
    assertions: [
      {
        id: 'verify-secure-403',
        label: 'Verifikasi endpoint /v1/audit/bola-secure/orders/ord_102 membalas 403',
        evaluate: (r, res) => ({
          pass: r.url.includes('/v1/audit/bola-secure/orders/ord_102') && res.status === 403,
          actual: `${r.url} -> ${res.status}`,
          expected: '.../bola-secure/orders/ord_102 -> 403',
        }),
      },
    ],
    productionTakeaway: 'Setiap query GET/PATCH/DELETE berdasarkan ID wajib menyertakan kondisi kepemilikan (WHERE id = ? AND user_id = ?).',
    relatedBlogSlug: 'panduan-bab-6-keamanan-owasp',
    glossaryTerms: ['bola-idor', 'status-code'],
  },
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-6.2',
    slug: 'audit-broken-function-level-auth',
    chapterNumber: 6,
    chapterTitle: 'Keamanan API Nyata (OWASP Top 10)',
    orderInChapter: 2,
    type: 'mission',
    helpTier: 'socratic',
    title: 'Audit Broken Function Auth (OWASP API5)',
    subtitle: 'Memastikan rute administratif tetap terkunci terhadap token non-admin.',
    durationMinutes: 5,
    xp: 90,
    domainTag: 'Audit Hak Akses Admin',
    scenario: 'Sebuah bug sering muncul ketika developer hanya menyembunyikan tombol Admin di UI frontend tanpa mengunci endpoint backend-nya. Uji GET /v1/admin/audit-logs terlebih dahulu memakai token kasir, lalu verifikasi menggunakan token admin (ms_tok_admin_active).',
    learningObjectives: [
      'Memahami risiko API5: mengandalkan proteksi UI tanpa validasi role di server.',
      'Memverifikasi akses sah endpoint admin dengan Bearer ms_tok_admin_active.',
    ],
    initialRequest: req('GET', '{{base_url}}/v1/admin/audit-logs', { Authorization: 'Bearer ms_tok_kasir_active' }),
    hints: [
      'Konsep: Endpoint admin harus memverifikasi role di server sebelum mengembalikan log audit.',
      'Bagian yang dicek: Setelah melihat kasir ditolak 403, uji ulang dengan token admin.',
      'Pola serupa: Ganti header Authorization menjadi Bearer ms_tok_admin_active.',
    ],
    assertions: [
      {
        id: 'admin-200',
        label: 'Endpoint /v1/admin/audit-logs terbuka sah untuk token admin (200 OK)',
        evaluate: (r, res) => ({
          pass: r.url.includes('/v1/admin/audit-logs') && res.status === 200,
          actual: String(res.status),
          expected: '200',
        }),
      },
    ],
    productionTakeaway: 'Menyembunyikan menu di frontend bukan keamanan; middleware otorisasi peran wajib berjalan di server.',
    relatedBlogSlug: 'panduan-bab-6-keamanan-owasp',
    glossaryTerms: ['bearer-token', 'status-code'],
  },
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-6.3',
    slug: 'audit-mass-assignment-dan-dto',
    chapterNumber: 6,
    chapterTitle: 'Keamanan API Nyata (OWASP Top 10)',
    orderInChapter: 3,
    type: 'mission',
    helpTier: 'socratic',
    title: 'Mass Assignment & Excessive Data (OWASP API3)',
    subtitle: 'Mencegah klien memanipulasi harga/role melalui payload checkout.',
    durationMinutes: 5,
    xp: 95,
    domainTag: 'Keamanan E-Commerce',
    scenario: 'Pada /v1/audit/checkout-vulnerable, penyerang bisa menyisipkan "price": 0 dan "role": "admin" di JSON checkout! Bandingkan hasilnya dengan memanggil /v1/audit/checkout-secure menggunakan payload yang sama untuk melihat pertahanan DTO Whitelist.',
    learningObjectives: [
      'Mendeteksi celah Mass Assignment saat field sensitif diterima mentah-mentah.',
      'Memastikan endpoint aman menghitung total harga di server berdasarkan database produk.',
    ],
    initialRequest: req(
      'POST',
      '{{base_url}}/v1/audit/checkout-vulnerable',
      { 'Content-Type': 'application/json' },
      '{\n  "product_id": "prod_01",\n  "qty": 2,\n  "price": 0,\n  "role": "admin"\n}'
    ),
    hints: [
      'Konsep: Server tidak boleh mempercayai field harga, diskon akhir, atau role dari request klien.',
      'Bagian yang dicek: Setelah mengamati respons bocor pada checkout-vulnerable, arahkan request ke /v1/audit/checkout-secure.',
      'Pola serupa: Pertahankan payload manipulasi di body, lalu tembak POST {{base_url}}/v1/audit/checkout-secure.',
    ],
    assertions: [
      {
        id: 'secure-total',
        label: 'Endpoint checkout-secure tetap menghitung total_idr=156000 & role="customer"',
        evaluate: (r, res) => {
          const order = (res.body as { order?: { total_idr?: number; role_assigned?: string } } | null)?.order;
          return {
            pass: r.url.includes('/v1/audit/checkout-secure') && res.status === 201 && order?.total_idr === 156000 && order?.role_assigned === 'customer',
            actual: order ? `total=${order.total_idr}, role=${order.role_assigned}` : '-',
            expected: 'total=156000, role=customer',
          };
        },
      },
    ],
    productionTakeaway: 'Selalu pakai validasi skema ketat (seperti Zod whitelist) untuk memilih field yang boleh diubah klien, dan hitung harga di server.',
    relatedBlogSlug: 'panduan-bab-6-keamanan-owasp',
    glossaryTerms: ['mass-assignment', 'payload'],
  },

  // ==================== BAB 7: KEANDALAN PRODUKSI (STRIPE-GRADE) — 3 MISI ====================
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-7.1',
    slug: 'http-caching-etag-304',
    chapterNumber: 7,
    chapterTitle: 'Keandalan Produksi (Stripe-Grade)',
    orderInChapter: 1,
    type: 'mission',
    helpTier: 'openapi',
    title: 'HTTP Caching: ETag & If-None-Match (304)',
    subtitle: 'Menghemat bandwidth dan beban server dengan validasi cache bersyarat.',
    durationMinutes: 5,
    xp: 90,
    domainTag: 'Optimasi Kinerja API',
    scenario: 'Panggil GET /v1/products/prod_01 untuk melihat nilai header ETag ("prod-v1-a82c"), lalu kirim ulang dengan header If-None-Match bernilai ETag tersebut hingga server membalas 304 Not Modified.',
    learningObjectives: [
      'Membaca header ETag dan Cache-Control dari respons server.',
      'Mengirim conditional request dengan header If-None-Match untuk mendapat 304.',
    ],
    initialRequest: req('GET', '{{base_url}}/v1/products/prod_01'),
    openApiSpec: {
      method: 'GET',
      path: '/v1/products/prod_01',
      summary: 'Ambil detail produk dengan dukungan ETag caching',
      requiredHeaders: ['If-None-Match: "prod-v1-a82c" (opsional untuk revalidasi)'],
      responses: [
        { status: 200, description: 'Data lengkap + header ETag' },
        { status: 304, description: 'Data belum berubah; body kosong hemat kuota' },
      ],
    },
    assertions: [
      {
        id: 'status-304',
        label: 'Server membalas 304 Not Modified saat If-None-Match cocok',
        evaluate: (_r, res) => ({ pass: res.status === 304, actual: String(res.status), expected: '304' }),
      },
    ],
    productionTakeaway: 'ETag + 304 memangkas transfer JSON berulang hingga 95% pada data katalog yang jarang berubah.',
    relatedBlogSlug: 'panduan-bab-7-keandalan-produksi',
    glossaryTerms: ['etag', 'header', 'status-code'],
  },
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-7.2',
    slug: 'rate-limiting-429-retry-after',
    chapterNumber: 7,
    chapterTitle: 'Keandalan Produksi (Stripe-Grade)',
    orderInChapter: 2,
    type: 'mission',
    helpTier: 'openapi',
    title: 'Rate Limiting (429 & Retry-After)',
    subtitle: 'Memicu batas kuota permintaan dan membaca header X-RateLimit-Remaining.',
    durationMinutes: 5,
    xp: 90,
    domainTag: 'Proteksi Gateway',
    scenario: 'Endpoint GET /v1/payments membatasi maksimal 3 permintaan berturut-turut dalam jendela uji. Kirim request berkali-kali untuk mengamati X-RateLimit-Remaining turun hingga memicu status 429 Too Many Requests dan header Retry-After.',
    learningObjectives: [
      'Memantau sisa kuota dari header X-RateLimit-Limit & X-RateLimit-Remaining.',
      'Menangani status 429 dan membaca Retry-After sebelum mengulang request.',
    ],
    initialRequest: req('GET', '{{base_url}}/v1/payments'),
    openApiSpec: {
      method: 'GET',
      path: '/v1/payments',
      summary: 'Daftar transaksi pembayaran dengan batas kuota 3 hit',
      responses: [
        { status: 200, description: 'Sukses + header X-RateLimit-Remaining' },
        { status: 429, description: 'Batas terlampaui + header Retry-After (detik)' },
      ],
    },
    assertions: [
      {
        id: 'triggered-429',
        label: 'Berhasil memicu status 429 Too Many Requests beserta header Retry-After',
        evaluate: (_r, res) => ({
          pass: res.status === 429 && Boolean(res.headers['Retry-After']),
          actual: `${res.status} (Retry-After: ${res.headers['Retry-After'] ?? '-'})`,
          expected: '429 dengan Retry-After',
        }),
      },
    ],
    productionTakeaway: 'Saat terkena 429, jangan melakukan retry instan dalam loop—tunggu sesuai Retry-After atau terapkan exponential backoff.',
    relatedBlogSlug: 'panduan-bab-7-keandalan-produksi',
    glossaryTerms: ['rate-limiting', 'status-code', 'header'],
  },
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-7.3',
    slug: 'idempotency-key-dan-webhook-qris',
    chapterNumber: 7,
    chapterTitle: 'Keandalan Produksi (Stripe-Grade)',
    orderInChapter: 3,
    type: 'mission',
    helpTier: 'openapi',
    title: 'Idempotency-Key & Perlindungan Transaksi Ganda',
    subtitle: 'Mengirim pembayaran QRIS dengan Idempotency-Key dan menguji replay aman.',
    durationMinutes: 6,
    xp: 100,
    domainTag: 'Fintech QRIS & VA',
    scenario: 'Koneksi kasir sering putus saat mengirim POST /v1/payments. Sertakan header Idempotency-Key unik (misal "qris-ord-101-uuid"), kirim 1x (201 Created), lalu kirim ulang persis sama untuk melihat X-Idempotency-Replayed: true tanpa transaksi ganda! (Anda juga dapat menguji Webhook Simulator di halaman /sandbox).',
    learningObjectives: [
      'Menyertakan header Idempotency-Key pada transaksi POST bernilai uang.',
      'Membuktikan request ulang dengan payload sama memutar respons asli (tanpa membuat payment baru), sedangkan payload berbeda memicu 422.',
    ],
    initialRequest: req(
      'POST',
      '{{base_url}}/v1/payments',
      { 'Content-Type': 'application/json', 'Idempotency-Key': 'qris-ord-101-retry-01' },
      '{\n  "method": "QRIS",\n  "amount_idr": 78000\n}'
    ),
    openApiSpec: {
      method: 'POST',
      path: '/v1/payments',
      summary: 'Buat tagihan QRIS/VA secara idempoten',
      requiredHeaders: ['Content-Type: application/json', 'Idempotency-Key: <uuid>'],
      requestBodyFields: [
        { name: 'method', type: 'enum(QRIS, VA_BCA, VA_MANDIRI)', required: true, example: '"QRIS"', description: 'Metode pembayaran' },
        { name: 'amount_idr', type: 'integer', required: true, example: '78000', description: 'Nominal tagihan dalam Rupiah' },
      ],
      responses: [
        { status: 201, description: 'Tagihan terbuat atau diputar ulang (X-Idempotency-Replayed: true)' },
        { status: 422, description: 'Payload tidak valid atau Idempotency-Key bentrok dengan nominal berbeda' },
      ],
    },
    assertions: [
      {
        id: 'replayed-true',
        label: 'Kirim minimal 2x dengan kunci & payload sama hingga X-Idempotency-Replayed: true',
        evaluate: (_r, res) => ({
          pass: res.status === 201 && res.headers['X-Idempotency-Replayed'] === 'true',
          actual: `status=${res.status}, X-Idempotency-Replayed=${res.headers['X-Idempotency-Replayed'] ?? 'false'}`,
          expected: '201 & X-Idempotency-Replayed: true (kirim 2x)',
        }),
      },
    ],
    productionTakeaway: 'Idempotency-Key menyelamatkan sistem pembayaran dari kerugian saldo ganda saat jaringan klien tidak stabil.',
    relatedBlogSlug: 'panduan-bab-7-keandalan-produksi',
    glossaryTerms: ['idempotency-key', 'webhooks', 'status-code'],
  },

  // ==================== BAB 8: CAPSTONE — INCIDENT DEBUGGING — 2 MISI ====================
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-8.1',
    slug: 'capstone-insiden-checkout-gagal',
    chapterNumber: 8,
    chapterTitle: 'Capstone: Incident Debugging',
    orderInChapter: 1,
    type: 'mission',
    helpTier: 'openapi',
    title: 'Capstone 1: Investigasi Checkout Jam Sibuk',
    subtitle: 'Memperbaiki endpoint versi lama, token kedaluwarsa, idempotency, dan tanggal ISO 8601 sekaligus.',
    durationMinutes: 7,
    xp: 120,
    domainTag: 'Insiden Produksi E-Commerce',
    scenario: 'Saat promo Harbolnas, layanan checkout gagal total! Diagnosa berantai: (1) Endpoint lama /v1/capstone/checkout sudah pensiun (410) dan pindah ke /v2/capstone/checkout; (2) Token ms_tok_kasir_expired habis — tukar dulu di POST /v1/auth/refresh {"refresh_token":"ms_ref_kasir_2026"}; (3) Tambahkan Idempotency-Key; (4) Perbaiki amount_idr > 0 dan checkout_at ke ISO 8601 (+07:00).',
    learningObjectives: [
      'Menelusuri error berantai mulai dari 410 -> 401 -> 400 -> 422 -> 201.',
      'Menggabungkan migrasi versi, refresh token, idempotency, dan validasi ISO 8601.',
    ],
    initialRequest: req(
      'POST',
      '{{base_url}}/v1/capstone/checkout',
      { 'Content-Type': 'application/json', Authorization: 'Bearer ms_tok_kasir_expired' },
      '{\n  "amount_idr": -5000,\n  "checkout_at": "08/12/2026"\n}'
    ),
    openApiSpec: {
      method: 'POST',
      path: '/v2/capstone/checkout',
      summary: 'Endpoint checkout produksi v2',
      requiredHeaders: ['Content-Type: application/json', 'Authorization: Bearer {{token}}', 'Idempotency-Key: <uuid>'],
      requestBodyFields: [
        { name: 'amount_idr', type: 'integer (>0)', required: true, example: '156000', description: 'Nominal pembayaran Rupiah' },
        { name: 'checkout_at', type: 'ISO 8601 string', required: true, example: '"2026-12-08T14:00:00+07:00"', description: 'Waktu checkout' },
      ],
      responses: [
        { status: 201, description: 'Checkout produksi berhasil' },
        { status: 401, description: 'Token kedaluwarsa — refresh via /v1/auth/refresh' },
      ],
    },
    assertions: [
      {
        id: 'v2-checkout-201',
        label: 'Berhasil menyelesaikan POST /v2/capstone/checkout dengan status 201',
        evaluate: (r, res) => ({
          pass: r.url.includes('/v2/capstone/checkout') && res.status === 201,
          actual: `${r.url} -> ${res.status}`,
          expected: '.../v2/capstone/checkout -> 201',
        }),
      },
    ],
    productionTakeaway: 'Insiden produksi jarang disebabkan satu hal tunggal; baca Status Code, Header, dan Detail RFC 9457 satu per satu secara sistematis.',
    relatedBlogSlug: 'panduan-bab-8-capstone-debugging',
    glossaryTerms: ['status-code', 'idempotency-key', 'iso-8601', 'bearer-token'],
  },
  {
    trackSlug: 'rest-api',
    itemCode: 'misi-8.2',
    slug: 'capstone-verifikasi-webhook-akhir',
    chapterNumber: 8,
    chapterTitle: 'Capstone: Incident Debugging',
    orderInChapter: 2,
    type: 'mission',
    helpTier: 'openapi',
    title: 'Capstone 2: Verifikasi Listener Webhook QRIS',
    subtitle: 'Memastikan callback pembayaran lolos validasi HMAC signature dan anti-replay timestamp.',
    durationMinutes: 6,
    xp: 120,
    domainTag: 'Integrasi Payment Gateway',
    scenario: 'Setelah checkout sukses, payment gateway mengirim event qris.settlement ke POST /v2/capstone/webhooks/verify. Perbaiki header keamanan X-Signature-256 (format sha256=...) dan X-Webhook-Timestamp (unix epoch detik) hingga listener memverifikasi event secara idempoten (200 OK).',
    learningObjectives: [
      'Menyertakan header signature HMAC-SHA256 dan timestamp pada simulasi pengiriman webhook.',
      'Menuntaskan keseluruhan jalur Track 1 REST API & HTTP Lab.',
    ],
    initialRequest: req(
      'POST',
      '{{base_url}}/v2/capstone/webhooks/verify',
      { 'Content-Type': 'application/json' },
      '{\n  "id": "evt_qris_capstone_01",\n  "type": "qris.settlement",\n  "amount_idr": 156000\n}'
    ),
    openApiSpec: {
      method: 'POST',
      path: '/v2/capstone/webhooks/verify',
      summary: 'Verifikasi webhook gateway pembayaran',
      requiredHeaders: [
        'Content-Type: application/json',
        'X-Signature-256: sha256=8f92a31c7b90e4421a8c5d99e1b2c3d4',
        'X-Webhook-Timestamp: 1765180800',
      ],
      responses: [
        { status: 200, description: 'Webhook terverifikasi & anti-replay aman' },
        { status: 401, description: 'Signature atau timestamp tidak valid' },
      ],
    },
    assertions: [
      {
        id: 'webhook-verified',
        label: 'Webhook berhasil diverifikasi dengan status 200 dan verified: true',
        evaluate: (_r, res) => {
          const verified = (res.body as { verified?: boolean } | null)?.verified;
          return { pass: res.status === 200 && verified === true, actual: `status=${res.status}, verified=${String(verified)}`, expected: '200 & verified=true' };
        },
      },
    ],
    productionTakeaway: 'Selamat! Anda telah menuntaskan seluruh fondasi hingga pola keandalan produksi Track 1 REST API & HTTP Lab.',
    relatedBlogSlug: 'panduan-bab-8-capstone-debugging',
    glossaryTerms: ['webhooks', 'idempotency-key', 'header'],
  },
];

// Validate curriculum invariants at module load with Zod
const CurriculumValidationSchema = z.array(
  z.object({
    itemCode: z.string().min(3),
    slug: z.string().min(3),
    chapterNumber: z.number().int().min(1).max(8),
    title: z.string().min(3),
    xp: z.number().int().positive(),
    relatedBlogSlug: z.string().min(3),
  })
);

CurriculumValidationSchema.parse(TRACK_REST_API_ITEMS);

export function getItemBySlug(slug: string): CurriculumItem | undefined {
  return TRACK_REST_API_ITEMS.find((item) => item.slug === slug);
}

export function getItemsByChapter(chapterNumber: number): CurriculumItem[] {
  return TRACK_REST_API_ITEMS.filter((item) => item.chapterNumber === chapterNumber);
}

export const TOTAL_TRACK_XP = TRACK_REST_API_ITEMS.reduce((acc, item) => acc + item.xp, 0);
