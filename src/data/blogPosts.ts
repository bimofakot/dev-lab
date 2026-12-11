import type { BlogPost } from '../types/lab';

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'panduan-bab-1-anatomi-http',
    chapterNumber: 1,
    title: 'Anatomi HTTP & REST: Dari Alamat URL hingga JSON dan Status RFC 9457',
    excerpt: 'Memahami alur Client–DNS–TLS–Server, aturan penamaan endpoint kata benda, perbedaan Headers vs Body, serta cara membaca JSON dan Status Code tanpa menghafal.',
    author: 'Bimo Praharbiyanto (massbim dev)',
    publishedAt: '2026-10-15',
    lastVerifiedAt: '2026-12-01',
    readingTimeMinutes: 6,
    tags: ['HTTP', 'REST', 'JSON', 'RFC 9457'],
    relatedMissionSlugs: [
      'fondasi-client-server-dns-tls',
      'fondasi-rest-resource-naming',
      'fondasi-anatomi-url-pii',
      'fondasi-json-dan-iso8601',
    ],
    sections: [
      {
        id: 'perjalanan-request',
        heading: '1. Perjalanan Satu Kali Klik: DNS, TLS, dan HTTP',
        paragraphs: [
          'Setiap kali aplikasi kasir warung digital mengambil daftar kopi, permintaan melewati tiga tahap: DNS menerjemahkan nama domain menjadi alamat IP, TLS mengenkripsi jalur komunikasi (HTTPS), dan barulah pesan HTTP dikirim ke server API.',
          'Dalam REST API modern, URL merepresentasikan resource (kata benda jamak seperti /v1/products), sementara HTTP Method (GET, POST, PATCH, DELETE) menyatakan aksi yang ingin dilakukan.',
        ],
        glossaryHighlights: ['endpoint', 'header'],
      },
      {
        id: 'url-dan-larangan-pii',
        heading: '2. Anatomi URL & Mengapa Data Sensitif Dilarang di Query Parameter',
        paragraphs: [
          'Struktur URL terdiri atas protocol, domain, versi, resource path, path parameter (/prod_01), dan query parameter (?fields=id,name).',
          'Sesuai pedoman Microsoft REST API Guidelines, data pribadi sensitif (PII) seperti kata sandi, token rahasia, atau NIK tidak boleh ditempel di URL karena URL otomatis tercatat di log proxy dan riwayat peramban.',
        ],
        glossaryHighlights: ['path-param', 'query-param', 'pii'],
        tryInLab: {
          label: 'Coba Request Ini di Lab',
          targetMissionSlug: 'get-dasar-dan-field-mask',
          request: {
            method: 'GET',
            url: '{{base_url}}/v1/products?fields=id,name,price',
            headers: {},
            body: '',
          },
        },
        quickCheck: {
          id: 'qc-bab1',
          prompt: 'Mengapa menaruh ?nik=3273... atau ?token=rahasia di Query Parameter berbahaya?',
          options: [
            'Karena JSON tidak bisa membaca tanda tanya pada URL',
            'Karena URL tersimpan di server access log dan riwayat browser',
            'Karena HTTP Method GET tidak mendukung Query Parameter',
          ],
          correctIndex: 1,
          explanation: 'URL tercatat hampir di seluruh perantara jaringan (proxy, server log, history), sehingga rahasia/PII wajib diletakkan di Header atau Body terenkripsi HTTPS.',
        },
      },
    ],
  },
  {
    slug: 'panduan-bab-2-get-dan-pagination',
    chapterNumber: 2,
    title: 'Menguasai GET: Field Mask, Filter, Offset vs Cursor Pagination',
    excerpt: 'Cara mengambil data secara efisien di jaringan seluler Indonesia menggunakan Field Mask, konvensi sort=-price, dan perbedaan Offset vs Cursor Pagination.',
    author: 'Bimo Praharbiyanto (massbim dev)',
    publishedAt: '2026-10-22',
    lastVerifiedAt: '2026-12-01',
    readingTimeMinutes: 7,
    tags: ['GET', 'Pagination', 'Performance'],
    relatedMissionSlugs: [
      'get-dasar-dan-field-mask',
      'query-filter-dan-multi-sort',
      'offset-pagination',
      'cursor-pagination',
    ],
    sections: [
      {
        id: 'field-mask-filter',
        heading: '1. Hemat Kuota Seluler dengan Field Mask & Query Filter',
        paragraphs: [
          'Mengembalikan seluruh kolom objek JSON padahal aplikasi mobile hanya merender nama dan harga membuat payload membengkak. Dengan ?fields=id,name,price, ukuran data dapat dipangkas signifikan.',
          'Untuk penyaringan dan pengurutan, gabungkan query parameter menggunakan & dan awali nama kolom dengan tanda minus (?sort=-price) untuk urutan menurun.',
        ],
        glossaryHighlights: ['field-mask', 'query-param'],
        tryInLab: {
          label: 'Coba Filter & Sort di Lab',
          targetMissionSlug: 'query-filter-dan-multi-sort',
          request: {
            method: 'GET',
            url: '{{base_url}}/v1/products?category=kopi&city=bandung&sort=-price',
            headers: {},
            body: '',
          },
        },
      },
      {
        id: 'offset-vs-cursor',
        heading: '2. Kapan Memakai Offset (?page=2) vs Cursor (?starting_after=)',
        paragraphs: [
          'Offset pagination (?page=2&limit=3) sangat akrab untuk tabel admin yang butuh melompat ke halaman tertentu. Namun pada daftar transaksi yang terus bertambah tiap detik, posisi baris bisa bergeser sehingga item muncul ganda.',
          'Solusi produksi ala Stripe API adalah Cursor Pagination: klien mengirim ID item terakhir lewat ?starting_after=prod_03 agar potongan berikutnya tetap konsisten.',
        ],
        glossaryHighlights: ['cursor-pagination'],
        quickCheck: {
          id: 'qc-bab2',
          prompt: 'Kapan Cursor Pagination lebih unggul daripada Offset Pagination?',
          options: [
            'Saat data bersifat statis dan admin harus loncat langsung ke halaman 50',
            'Saat daftar transaksi/feed sering menerima data baru agar tidak ada item bergeser atau ganda',
            'Saat ingin menghapus seluruh data dengan satu request',
          ],
          correctIndex: 1,
          explanation: 'Cursor terikat pada penanda ID terakhir sehingga penambahan baris baru di awal daftar tidak menggeser halaman berikutnya.',
        },
      },
    ],
  },
  {
    slug: 'panduan-bab-3-write-dan-async',
    chapterNumber: 3,
    title: 'Operasi Tulis & Asinkron: POST, 400 vs 422, PATCH vs PUT, dan 202 Accepted',
    excerpt: 'Panduan lengkap memilih metode ubah data, memahami error validasi bisnis RFC 9457, serta menangani proses berat dengan 202 Accepted.',
    author: 'Bimo Praharbiyanto (massbim dev)',
    publishedAt: '2026-10-28',
    lastVerifiedAt: '2026-12-02',
    readingTimeMinutes: 7,
    tags: ['POST', 'PATCH', 'RFC 9457', 'Async 202'],
    relatedMissionSlugs: [
      'post-buat-resi-201',
      'validasi-400-vs-422-rfc9457',
      'patch-vs-put-update',
      'long-running-operation-202',
      'konflik-state-409-rfc9110',
    ],
    sections: [
      {
        id: '400-vs-422',
        heading: '1. Membedakan 400 Bad Request dan 422 Unprocessable Entity',
        paragraphs: [
          'Gunakan 400 ketika struktur sintaks JSON rusak atau tidak bisa di-parse oleh server. Gunakan 422 ketika JSON sudah valid secara sintaks, tetapi gagal melewati aturan bisnis—misalnya tanggal tidak sesuai format ISO 8601 (+07:00) atau stok bernilai negatif.',
        ],
        glossaryHighlights: ['rfc-9457', 'iso-8601'],
      },
      {
        id: 'async-202',
        heading: '2. Jangan Biarkan Request Timeout: Gunakan 202 Accepted',
        paragraphs: [
          'Ekspor rekap transaksi ratusan ribu baris atau pembuatan berkas massal tidak cocok ditunggu secara sinkron. Server membalas 202 Accepted beserta URL status untuk di-poll klien secara berkala hingga status berubah menjadi ready.',
        ],
        glossaryHighlights: ['async-202', 'status-code'],
        tryInLab: {
          label: 'Uji Polling 202 di Lab',
          targetMissionSlug: 'long-running-operation-202',
          request: {
            method: 'GET',
            url: '{{base_url}}/v1/exports/job_rekap_dec',
            headers: {},
            body: '',
          },
        },
      },
      {
        id: 'conflict-409',
        heading: '3. Konflik State Bisnis: Kapan Memakai 409 Conflict',
        paragraphs: [
          'Ketika request sudah sah secara sintaks maupun tipe data, tetapi melanggar aturan transisi state di server—seperti membatalkan pesanan yang sudah berstatus paid—kembalikan 409 Conflict (RFC 9110) dengan kode error RFC 9457 yang jelas, bukan 422 atau 400.',
        ],
        glossaryHighlights: ['conflict-409', 'rfc-9457'],
      },
    ],
  },
  {
    slug: 'panduan-bab-4-auth-dan-token',
    chapterNumber: 4,
    title: 'Autentikasi API: X-API-Key, Bearer Token, 401 vs 403 & Refresh Flow',
    excerpt: 'Memahami alur login berantai, pemisahan peran (RBAC), perbedaan tegas 401 vs 403, serta mekanisme pembaruan Access Token.',
    author: 'Bimo Praharbiyanto (massbim dev)',
    publishedAt: '2026-11-03',
    lastVerifiedAt: '2026-12-03',
    readingTimeMinutes: 6,
    tags: ['Auth', 'Bearer Token', 'RBAC'],
    relatedMissionSlugs: [
      'x-api-key-dan-variabel',
      'chained-login-bearer-token',
      'bedakan-401-vs-403-rbac',
      'refresh-token-flow',
    ],
    sections: [
      {
        id: '401-vs-403',
        heading: '1. Jangan Tertukar: 401 Unauthorized vs 403 Forbidden',
        paragraphs: [
          '401 sebenarnya bermakna "Unauthenticated": server belum mengenal siapa Anda karena token hilang, salah, atau kedaluwarsa. Sebaliknya, 403 Forbidden berarti identitas Anda sudah dikenal, tetapi peran Anda (misal kasir) tidak diizinkan mengakses resource admin.',
        ],
        glossaryHighlights: ['bearer-token', 'api-key', 'status-code'],
        tryInLab: {
          label: 'Uji 403 RBAC di Lab',
          targetMissionSlug: 'bedakan-401-vs-403-rbac',
          request: {
            method: 'GET',
            url: '{{base_url}}/v1/admin/audit-logs',
            headers: { Authorization: 'Bearer ms_tok_kasir_active' },
            body: '',
          },
        },
        quickCheck: {
          id: 'qc-bab4',
          prompt: 'Pengguna sudah login sebagai Kasir dan mengirim Bearer token valid, lalu memanggil endpoint hapus akun admin. Status apa yang tepat?',
          options: ['401 Unauthorized', '403 Forbidden', '404 Not Found'],
          correctIndex: 1,
          explanation: 'Karena token valid (sudah terautentikasi) tetapi hak aksesnya kurang, server harus membalas 403 Forbidden.',
        },
      },
    ],
  },
  {
    slug: 'panduan-bab-5-kontrak-dan-cors',
    chapterNumber: 5,
    title: 'Kontrak OpenAPI, API Sunset 410, dan Misteri CORS Preflight',
    excerpt: 'Mengakhiri kebingungan klasik frontend–backend tentang error 415, header Deprecation, dan mengapa browser menembak OPTIONS sebelum POST.',
    author: 'Bimo Praharbiyanto (massbim dev)',
    publishedAt: '2025-10-10',
    lastVerifiedAt: '2025-10-10',
    readingTimeMinutes: 6,
    tags: ['OpenAPI', 'CORS', 'Versioning'],
    relatedMissionSlugs: [
      'openapi-contract-dan-415',
      'api-versioning-dan-410-gone',
      'cors-dan-preflight-options',
    ],
    sections: [
      {
        id: 'mengapa-cors-muncul',
        heading: '1. Mengapa Jalan di Postman Tapi Gagal di Browser? (CORS)',
        paragraphs: [
          'CORS adalah kebijakan keamanan milik browser, bukan Postman atau cURL. Saat aplikasi web di domain A mencoba mengirim JSON ke API di domain B, browser mengirim permintaan pendahuluan OPTIONS (Preflight) untuk menanyakan apakah domain A diizinkan.',
          'Server API harus menjawab dengan header Access-Control-Allow-Origin, Access-Control-Allow-Methods, dan Access-Control-Allow-Headers.',
        ],
        glossaryHighlights: ['cors', 'openapi', 'header'],
        tryInLab: {
          label: 'Simulasikan Preflight OPTIONS',
          targetMissionSlug: 'cors-dan-preflight-options',
          request: {
            method: 'OPTIONS',
            url: '{{base_url}}/v1/products',
            headers: {
              Origin: 'https://app.warungkita.id',
              'Access-Control-Request-Method': 'POST',
            },
            body: '',
          },
        },
      },
    ],
  },
  {
    slug: 'panduan-bab-6-keamanan-owasp',
    chapterNumber: 6,
    title: 'Tiga Celah API Paling Sering Jebol (OWASP API Top 10)',
    excerpt: 'Membongkar BOLA/IDOR, Broken Function Level Authorization, dan Mass Assignment dengan contoh nyata dari PortSwigger & OWASP 2023.',
    author: 'Bimo Praharbiyanto (massbim dev)',
    publishedAt: '2026-11-12',
    lastVerifiedAt: '2026-12-04',
    readingTimeMinutes: 8,
    tags: ['Security', 'OWASP API', 'BOLA', 'Mass Assignment'],
    relatedMissionSlugs: [
      'audit-bola-idor',
      'audit-broken-function-level-auth',
      'audit-mass-assignment-dan-dto',
    ],
    sections: [
      {
        id: 'bola-dan-mass-assignment',
        heading: '1. BOLA (API1) & Mass Assignment (API3) di Dunia Nyata',
        paragraphs: [
          'BOLA terjadi ketika API percaya begitu saja pada angka ID di URL (/orders/ord_102) tanpa memeriksa apakah pemilik pesanan tersebut adalah akun yang sedang login.',
          'Sementara itu, Mass Assignment terjadi saat backend langsung menyimpan seluruh payload req.body ke database—memungkinkan penyerang menyisipkan "price": 0 atau "role": "admin". Solusinya adalah validasi DTO ketat (whitelist field) serta penghitungan harga di server.',
        ],
        glossaryHighlights: ['bola-idor', 'mass-assignment'],
        tryInLab: {
          label: 'Uji Pertahanan Checkout Aman',
          targetMissionSlug: 'audit-mass-assignment-dan-dto',
          request: {
            method: 'POST',
            url: '{{base_url}}/v1/audit/checkout-secure',
            headers: { 'Content-Type': 'application/json' },
            body: '{\n  "product_id": "prod_01",\n  "qty": 2,\n  "price": 0,\n  "role": "admin"\n}',
          },
        },
      },
    ],
  },
  {
    slug: 'panduan-bab-7-keandalan-produksi',
    chapterNumber: 7,
    title: 'API Tahan Banting ala Stripe: ETag 304, Rate Limit 429, Idempotency & Webhook',
    excerpt: 'Cara menjaga sistem pembayaran QRIS dan lalu lintas API tetap hemat, aman dari spam, bebas transaksi ganda, dan terverifikasi HMAC.',
    author: 'Bimo Praharbiyanto (massbim dev)',
    publishedAt: '2026-11-20',
    lastVerifiedAt: '2026-12-05',
    readingTimeMinutes: 8,
    tags: ['Idempotency', 'Webhook', 'ETag', 'Rate Limiting'],
    relatedMissionSlugs: [
      'http-caching-etag-304',
      'rate-limiting-429-retry-after',
      'idempotency-key-dan-webhook-qris',
      'webhook-signature-dan-idempotensi',
    ],
    sections: [
      {
        id: 'idempotency-dan-webhook',
        heading: '1. Idempotency-Key & Perlindungan Parameter Mismatch (422)',
        paragraphs: [
          'Ketika kasir menekan Bayar QRIS lalu sinyal 4G terputus sebelum respons tiba, aplikasi akan melakukan retry. Dengan header Idempotency-Key yang sama, server memutar ulang hasil transaksi pertama tanpa membuat tagihan baru.',
          'Jika kunci yang sama tidak sengaja dipakai ulang untuk nominal berbeda, server wajib menolak dengan 422 Parameter Mismatch.',
        ],
        glossaryHighlights: ['idempotency-key', 'webhooks', 'etag', 'rate-limiting'],
        tryInLab: {
          label: 'Uji Idempotency di Lab',
          targetMissionSlug: 'idempotency-key-dan-webhook-qris',
          request: {
            method: 'POST',
            url: '{{base_url}}/v1/payments',
            headers: {
              'Content-Type': 'application/json',
              'Idempotency-Key': 'qris-ord-101-retry-01',
            },
            body: '{\n  "method": "QRIS",\n  "amount_idr": 78000\n}',
          },
        },
      },
      {
        id: 'webhook-anti-replay',
        heading: '2. Verifikasi Signature Webhook, Anti-Replay & Event Duplikat',
        paragraphs: [
          'Pada sisi penerima webhook, verifikasi header X-Signature-256 dan pastikan X-Webhook-Timestamp berada dalam jendela toleransi (±300 detik) untuk mencegah replay attack. Karena pengiriman bersifat at-least-once, catat event.id yang sudah diproses agar pengiriman ulang dibalas 200 OK secara idempoten tanpa eksekusi ganda.',
        ],
        glossaryHighlights: ['webhooks', 'idempotency-key'],
      },
    ],
  },
  {
    slug: 'panduan-bab-8-capstone-debugging',
    chapterNumber: 8,
    title: 'Playbook Investigasi Insiden API: Membaca Jejak 410, 401, 422 hingga Webhook',
    excerpt: 'Langkah sistematis mendiagnosis kerusakan API multi-lapisan saat puncak trafik promo tanpa panik.',
    author: 'Bimo Praharbiyanto (massbim dev)',
    publishedAt: '2026-12-01',
    lastVerifiedAt: '2026-12-08',
    readingTimeMinutes: 5,
    tags: ['Debugging', 'Capstone', 'Production'],
    relatedMissionSlugs: [
      'capstone-insiden-checkout-gagal',
      'capstone-verifikasi-webhook-akhir',
    ],
    sections: [
      {
        id: 'playbook-triage',
        heading: '1. Urutan Triage Saat API Gagal di Produksi',
        paragraphs: [
          'Saat insiden terjadi, periksa secara berurutan: (1) Status dan URL (apakah terkena 410 Gone/404?), (2) Autentikasi (apakah 401 token kedaluwarsa?), (3) Header wajib (Content-Type, Idempotency-Key, Origin), (4) Struktur payload & ISO 8601 pada error 422 RFC 9457, dan (5) Verifikasi signature webhook.',
        ],
        glossaryHighlights: ['rfc-9457', 'webhooks', 'idempotency-key'],
      },
    ],
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export function isArticleOutdated(lastVerifiedAt: string): boolean {
  const verified = new Date(lastVerifiedAt).getTime();
  const now = Date.now();
  const days = (now - verified) / (1000 * 60 * 60 * 24);
  return days > 365;
}
