import type { GlossaryTerm } from '../types/lab';

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'endpoint',
    term: 'Endpoint',
    category: 'REST',
    shortDefinition: 'Alamat URL spesifik yang mewakili suatu sumber daya (resource) atau layanan pada API.',
    example: 'https://api.sandbox.massbim.my.id/v1/products',
  },
  {
    id: 'payload',
    term: 'Payload',
    category: 'Format Data',
    shortDefinition: 'Data inti yang dibawa di dalam Body HTTP Request atau Response (umumnya berformat JSON).',
    example: '{"name": "Kopi Gayo", "price": 45000}',
  },
  {
    id: 'header',
    term: 'HTTP Header',
    category: 'HTTP',
    shortDefinition: 'Metadata berbentuk pasangan kunci-nilai yang menyertai Request/Response, seperti Content-Type atau Authorization.',
    example: 'Content-Type: application/json',
  },
  {
    id: 'status-code',
    term: 'Status Code',
    category: 'HTTP',
    shortDefinition: 'Angka 3 digit dari server yang menunjukkan hasil pemrosesan request (2xx sukses, 4xx salah klien, 5xx masalah server).',
    example: '201 Created, 404 Not Found, 429 Too Many Requests',
  },
  {
    id: 'path-param',
    term: 'Path Parameter',
    category: 'REST',
    shortDefinition: 'Segmen dinamis di dalam jalur URL untuk menunjuk satu item resource yang spesifik.',
    example: '/v1/orders/ord_101',
  },
  {
    id: 'query-param',
    term: 'Query Parameter',
    category: 'REST',
    shortDefinition: 'Pasangan kunci-nilai setelah tanda ? pada URL untuk menyaring, mengurutkan, atau membagi halaman data.',
    example: '?city=bandung&sort=-price&limit=5',
  },
  {
    id: 'field-mask',
    term: 'Field Mask',
    category: 'REST',
    shortDefinition: 'Parameter untuk meminta server hanya mengirim field tertentu guna menghemat ukuran payload di jaringan seluler.',
    example: '?fields=id,name,price',
  },
  {
    id: 'cursor-pagination',
    term: 'Cursor Pagination',
    category: 'REST',
    shortDefinition: 'Navigasi halaman berbasis penanda ID terakhir (starting_after) agar data tidak bergeser atau ganda saat transaksi sibuk.',
    example: '?starting_after=prod_04&limit=3',
  },
  {
    id: 'rfc-9457',
    term: 'RFC 9457 (Problem Details)',
    category: 'Format Data',
    shortDefinition: 'Standar resmi format respons error API menggunakan Content-Type application/problem+json lengkap dengan type, title, status, detail, dan instance.',
    example: 'Content-Type: application/problem+json',
  },
  {
    id: 'iso-8601',
    term: 'ISO 8601',
    category: 'Format Data',
    shortDefinition: 'Standar penulisan tanggal dan waktu internasional yang konsisten lintas zona waktu (seperti WIB +07:00 atau UTC Z).',
    example: '2026-12-08T14:30:00+07:00',
  },
  {
    id: 'bearer-token',
    term: 'Bearer Token',
    category: 'Keamanan',
    shortDefinition: 'Token akses yang dikirim di header Authorization sebagai bukti identitas pengguna yang sudah login.',
    example: 'Authorization: Bearer ms_tok_kasir_active',
  },
  {
    id: 'api-key',
    term: 'API Key',
    category: 'Keamanan',
    shortDefinition: 'Kunci identifikasi aplikasi klien yang dikirim lewat header seperti X-API-Key untuk mengakses layanan API.',
    example: 'X-API-Key: ms_pub_ongkir_2026',
  },
  {
    id: 'pii',
    term: 'PII (Personally Identifiable Information)',
    category: 'Keamanan',
    shortDefinition: 'Data sensitif pribadi seperti NIK, token rahasia, atau kata sandi yang dilarang diletakkan di Query URL.',
  },
  {
    id: 'cors',
    term: 'CORS & Preflight',
    category: 'HTTP',
    shortDefinition: 'Mekanisme keamanan browser yang mengirim request OPTIONS terlebih dahulu sebelum mengizinkan domain berbeda mengakses API.',
  },
  {
    id: 'bola-idor',
    term: 'BOLA / IDOR',
    category: 'Keamanan',
    shortDefinition: 'Broken Object Level Authorization (OWASP API1): celah saat pengguna bisa mengakses data milik orang lain hanya dengan mengganti ID di URL.',
  },
  {
    id: 'mass-assignment',
    term: 'Mass Assignment',
    category: 'Keamanan',
    shortDefinition: 'Celah keamanan ketika server langsung mengikat seluruh field JSON dari klien ke database tanpa menyaring field terlarang seperti role atau price.',
  },
  {
    id: 'etag',
    term: 'ETag & 304 Not Modified',
    category: 'Produksi',
    shortDefinition: 'Sidik jari versi resource yang dikirim server agar klien bisa mengecek lewat If-None-Match dan menghemat kuota jika data belum berubah.',
  },
  {
    id: 'rate-limiting',
    term: 'Rate Limiting',
    category: 'Produksi',
    shortDefinition: 'Pembatasan jumlah request dalam rentang waktu tertentu (mengembalikan 429 Too Many Requests dan header Retry-After).',
  },
  {
    id: 'idempotency-key',
    term: 'Idempotency-Key',
    category: 'Produksi',
    shortDefinition: 'Kunci unik pada header POST untuk menjamin aksi berulang (akibat retry jaringan) tidak mengeksekusi transaksi ganda.',
  },
  {
    id: 'webhooks',
    term: 'Webhooks & Signature',
    category: 'Produksi',
    shortDefinition: 'Notifikasi event otomatis dari server ke endpoint penerima (misal saat QRIS lunas) yang dilindungi tanda tangan HMAC-SHA256 dan timestamp.',
  },
  {
    id: 'async-202',
    term: '202 Accepted (Long-Running Task)',
    category: 'HTTP',
    shortDefinition: 'Status bahwa server menerima tugas berat secara asinkron dan menyediakan URL polling untuk memantau penyelesaiannya.',
  },
  {
    id: 'openapi',
    term: 'OpenAPI Contract',
    category: 'REST',
    shortDefinition: 'Spesifikasi kontrak resmi yang mendefinisikan endpoint, field wajib, tipe data, dan kemungkinan status respons sebuah API.',
  },
  {
    id: 'conflict-409',
    term: '409 Conflict (RFC 9110)',
    category: 'HTTP',
    shortDefinition: 'Status error ketika format request valid (bukan 400/422), tetapi operasi bertentangan dengan state resource saat ini di server—misalnya membatalkan pesanan yang sudah dibayar.',
    example: 'POST /v1/orders/ord_101/cancel -> 409 ORDER_ALREADY_PAID',
  },
];

export function findGlossaryTerm(idOrKeyword: string): GlossaryTerm | undefined {
  const q = idOrKeyword.toLowerCase();
  return GLOSSARY_TERMS.find(
    (item) => item.id === q || item.term.toLowerCase() === q
  );
}
