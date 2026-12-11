import { z } from 'zod';
import type { CurriculumItem, LabRequest } from '../types/lab';
import { MISSIONS_FROM_JSON } from './missions';

const req = (
  method: LabRequest['method'],
  url: string,
  headers: Record<string, string> = {},
  body = ''
): LabRequest => ({ method, url, headers, body });

export const CHAPTER_SUMMARIES = [
  { chapterNumber: 1, title: 'Cara Kerja Web & Anatomi HTTP', subtitle: '6 Fondasi Visual + Micro-Drill sebelum menembak API' },
  { chapterNumber: 2, title: 'Mengambil Data (GET) & Navigasi Koleksi', subtitle: 'Field Mask, Path Param, Query Filter, Offset & Cursor Pagination' },
  { chapterNumber: 3, title: 'Mengubah Data & Proses Asinkron', subtitle: 'POST 201, Validasi 400 vs 422, PATCH vs PUT, DELETE, 202 Accepted & Konflik 409' },
  { chapterNumber: 4, title: 'Autentikasi, Otorisasi & Variabel', subtitle: 'API Key, Chained Bearer Login, 401 vs 403, & Refresh Token' },
  { chapterNumber: 5, title: 'Kontrak OpenAPI, Versioning & CORS', subtitle: 'Content Negotiation 415, API Sunset 410, & Preflight OPTIONS' },
  { chapterNumber: 6, title: 'Keamanan API Nyata (OWASP Top 10)', subtitle: 'Audit BOLA/IDOR, Broken Function Auth, & Mass Assignment' },
  { chapterNumber: 7, title: 'Keandalan Produksi (Stripe-Grade)', subtitle: 'ETag 304, Rate Limit 429, Idempotency-Key & Webhook HMAC' },
  { chapterNumber: 8, title: 'Capstone: Incident Debugging', subtitle: '2 Investigasi Insiden Produksi Terpadu Lintas Konsep' },
] as const;

const FOUNDATION_ITEMS: CurriculumItem[] = [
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
    xp: 10,
    domainTag: 'Kasir Warung Digital',
    scenario: 'Saat kasir menekan tombol "Cek Stok Kopi" di aplikasi HP, request tidak langsung melompat ke database. Browser/aplikasi mencari alamat IP lewat DNS, membuka saluran terenkripsi HTTPS/TLS, lalu mengirim pesan HTTP ke server API.',
    learningObjectives: [
      'Membedakan peran Client, DNS Resolver, Saluran TLS, API Server, dan Database.',
      'Memahami mengapa HTTPS melindungi token dan payload transaksi dari penyadapan jaringan publik.',
    ],
    initialRequest: req('GET', '{{base_url}}/v1/products'),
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
    xp: 10,
    domainTag: 'Standar Industri (Google & Microsoft API Guide)',
    scenario: 'Dalam gaya arsitektur REST, URL mewakili kata benda (resource) seperti /v1/orders atau /v1/products, sedangkan aksinya diwakili oleh HTTP Method (GET, POST, PATCH, DELETE).',
    learningObjectives: [
      'Mengubah nama endpoint berbasis kata kerja menjadi kata benda jamak yang konsisten.',
      'Memahami hierarki sub-resource seperti /v1/users/12/orders.',
    ],
    initialRequest: req('GET', '{{base_url}}/v1/products'),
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
    xp: 10,
    domainTag: 'Keamanan URL',
    scenario: 'URL memiliki bagian terstruktur: protocol, domain, version, resource path, path parameter, dan query parameter. Data pribadi (PII) seperti NIK, password, atau API key dilarang keras ditaruh di Query URL karena tercatat di log server dan riwayat browser.',
    learningObjectives: [
      'Mengenali setiap segmen URL secara visual.',
      'Menghindari pengiriman password/NIK/token di Query Parameter.',
    ],
    initialRequest: req('GET', '{{base_url}}/v1/products/prod_01?fields=id,name,price'),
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
    xp: 10,
    domainTag: 'Anatomi Pesan HTTP',
    scenario: 'Bayangkan mengirim paket dokumen: HTTP Header adalah label di luar amplop (Authorization, Content-Type, X-Request-ID), sedangkan Body adalah isi surat di dalamnya (JSON pesanan).',
    learningObjectives: [
      'Membedakan fungsi Content-Type, Accept, Authorization, dan X-Request-ID.',
      'Memahami mengapa GET tidak semestinya membawa JSON Body.',
    ],
    initialRequest: req('POST', '{{base_url}}/v1/orders', { 'Content-Type': 'application/json' }, '{}'),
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
    xp: 10,
    domainTag: 'Format Data Produksi',
    scenario: 'Sebagian besar error 400 dan 422 pada pemula berasal dari koma berlebih (trailing comma), tanda kutip tunggal di JSON, atau format tanggal lokal seperti "08-12-2026" alih-alih ISO 8601.',
    learningObjectives: [
      'Memperbaiki sintaks JSON yang invalid dengan cepat.',
      'Menulis timestamp ISO 8601 dengan offset zona waktu +07:00 atau UTC Z.',
    ],
    initialRequest: req('POST', '{{base_url}}/v1/appointments', { 'Content-Type': 'application/json' }, '{}'),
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
    xp: 10,
    domainTag: 'Error Handling Modern',
    scenario: 'Kamu tidak perlu menghafal puluhan kode secara acak: 2xx berarti sukses, 3xx pengalihan/cache, 4xx kesalahan pengirim (klien), dan 5xx masalah di server. Standar modern RFC 9457 membungkus detail error secara seragam.',
    learningObjectives: [
      'Memetakan situasi nyata ke kelompok status code yang tepat.',
      'Membaca properti type, title, status, detail, instance, dan errors[] pada RFC 9457.',
    ],
    initialRequest: req('GET', '{{base_url}}/v1/products/tidak-ada'),
    productionTakeaway: 'Bedakan 400 (sintaks rusak) vs 422 (aturan bisnis gagal) serta 401 (belum login) vs 403 (tidak punya izin).',
    relatedBlogSlug: 'panduan-bab-1-anatomi-http',
    glossaryTerms: ['status-code', 'rfc-9457'],
  },
];

export const TRACK_REST_API_ITEMS: CurriculumItem[] = [
  ...FOUNDATION_ITEMS,
  ...MISSIONS_FROM_JSON,
].sort(
  (a, b) => a.chapterNumber - b.chapterNumber || a.orderInChapter - b.orderInChapter
);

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
