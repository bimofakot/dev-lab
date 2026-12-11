import type {
  LabRequest,
  LabResponse,
  VirtualState,
  WebhookEventTemplate,
} from '../types/lab';
import { interpolateVariables, sanitizeJsonPayload } from '../utils/security';

export function createInitialVirtualState(): VirtualState {
  return {
    products: [
      { id: 'prod_01', name: 'Kopi Arabika Gayo 250g', category: 'kopi', city: 'bandung', price: 78000, stock: 24, available: true, etag: '"prod-v1-a82c"' },
      { id: 'prod_02', name: 'Matcha Latte Bubuk Premium', category: 'teh', city: 'jakarta', price: 65000, stock: 12, available: true, etag: '"prod-v1-b19d"' },
      { id: 'prod_03', name: 'Gula Aren Cair Organik 500ml', category: 'pemanis', city: 'bandung', price: 38000, stock: 40, available: true, etag: '"prod-v1-c44e"' },
      { id: 'prod_04', name: 'Teh Tubruk Solo Melati', category: 'teh', city: 'surabaya', price: 22000, stock: 0, available: false, etag: '"prod-v1-d91f"' },
      { id: 'prod_05', name: 'Kopi Robusta Lampung 500g', category: 'kopi', city: 'jakarta', price: 92000, stock: 18, available: true, etag: '"prod-v1-e05a"' },
      { id: 'prod_06', name: 'Sirup Pandan Rumahan', category: 'pemanis', city: 'surabaya', price: 34000, stock: 15, available: true, etag: '"prod-v1-f73b"' },
      { id: 'prod_07', name: 'Espresso Blend Nusantara', category: 'kopi', city: 'bandung', price: 115000, stock: 9, available: true, etag: '"prod-v1-g28c"' },
    ],
    orders: [
      {
        id: 'ord_101',
        ownerId: 'usr_bimo',
        customerName: 'Bimo Praharbiyanto',
        items: [{ productId: 'prod_01', qty: 2 }],
        totalIdr: 156000,
        status: 'paid',
        createdAt: '2026-12-07T09:15:00+07:00',
      },
      {
        id: 'ord_102',
        ownerId: 'usr_sari',
        customerName: 'Sari Wulandari',
        items: [{ productId: 'prod_02', qty: 1 }],
        totalIdr: 65000,
        status: 'pending',
        createdAt: '2026-12-07T11:40:00+07:00',
      },
    ],
    shipments: [
      {
        awb: 'JNE-BDG-88412',
        courier: 'JNE Reguler',
        origin: 'Bandung',
        destination: 'Jakarta Selatan',
        status: 'in_transit',
        weightGram: 1200,
        updatedAt: '2026-12-08T08:00:00+07:00',
      },
      {
        awb: 'SICEPAT-SBY-44109',
        courier: 'SiCepat BEST',
        origin: 'Surabaya',
        destination: 'Yogyakarta',
        status: 'delivered',
        weightGram: 750,
        updatedAt: '2026-12-07T16:20:00+07:00',
      },
    ],
    appointments: [
      {
        id: 'apt_201',
        patientName: 'Raka Pratama',
        clinic: 'Poli Umum Puskesmas Menteng',
        scheduledAt: '2026-12-10T09:30:00+07:00',
        status: 'booked',
      },
    ],
    payments: [
      {
        id: 'pay_qris_01',
        method: 'QRIS',
        amountIdr: 78000,
        status: 'settled',
        createdAt: '2026-12-08T07:45:00+07:00',
      },
    ],
    exportJobs: {
      job_rekap_dec: {
        id: 'job_rekap_dec',
        status: 'processing',
        progress: 40,
        pollCount: 0,
      },
    },
    idempotencyCache: {},
    rateLimitCounter: 0,
    activeTokens: {
      ms_tok_kasir_active: { userId: 'usr_bimo', role: 'cashier', expired: false },
      ms_tok_kasir_expired: { userId: 'usr_bimo', role: 'cashier', expired: true },
      ms_tok_admin_active: { userId: 'usr_admin', role: 'admin', expired: false },
    },
    refreshTokens: {
      ms_ref_kasir_2026: { userId: 'usr_bimo', role: 'cashier' },
    },
    processedWebhookIds: [],
    capstoneFixed: {
      endpointMigrated: false,
      authRefreshed: false,
      payloadFixed: false,
      webhookVerified: false,
    },
  };
}

export const WEBHOOK_EVENT_TEMPLATES: WebhookEventTemplate[] = [
  {
    id: 'qris-settled',
    eventType: 'qris.settlement',
    title: 'Pembayaran QRIS Berhasil (Settlement)',
    description: 'Dikirim otomatis oleh gateway pembayaran ketika pelanggan menyelesaikan scan QRIS.',
    payload: {
      id: 'evt_qris_20261208_01',
      type: 'qris.settlement',
      created_at: '2026-12-08T10:15:30+07:00',
      data: {
        payment_id: 'pay_qris_9921',
        order_id: 'ord_101',
        amount_idr: 156000,
        issuer: 'Bank Mandiri / Livin',
        status: 'settled',
      },
    },
  },
  {
    id: 'resi-delivered',
    eventType: 'shipment.delivered',
    title: 'Paket Telah Diterima Pelanggan',
    description: 'Notifikasi status logistik terakhir ketika kurir mengunggah bukti terima.',
    payload: {
      id: 'evt_log_20261208_02',
      type: 'shipment.delivered',
      created_at: '2026-12-08T13:05:00+07:00',
      data: {
        awb: 'JNE-BDG-88412',
        courier: 'JNE Reguler',
        recipient: 'Bimo Praharbiyanto',
        status: 'delivered',
      },
    },
  },
];

function statusTextFor(code: number): string {
  const map: Record<number, string> = {
    200: 'OK',
    201: 'Created',
    202: 'Accepted',
    204: 'No Content',
    304: 'Not Modified',
    400: 'Bad Request',
    401: 'Unauthorized',
    403: 'Forbidden',
    404: 'Not Found',
    406: 'Not Acceptable',
    409: 'Conflict',
    410: 'Gone',
    415: 'Unsupported Media Type',
    422: 'Unprocessable Entity',
    429: 'Too Many Requests',
    500: 'Internal Server Error',
  };
  return map[code] ?? 'OK';
}

function problemResponse(
  status: number,
  title: string,
  detail: string,
  instance: string,
  code: string,
  errors?: Array<{ field: string; code: string; message: string }>,
  extraHeaders?: Record<string, string>,
  humanHint?: string
): LabResponse {
  const reqId = `req_${Math.random().toString(36).slice(2, 10)}`;
  const body = {
    type: `https://api.sandbox.massbim.my.id/errors/${code.toLowerCase()}`,
    title,
    status,
    detail,
    instance,
    code,
    request_id: reqId,
    ...(errors && errors.length > 0 ? { errors } : {}),
  };
  const serialized = JSON.stringify(body);
  return {
    status,
    statusText: statusTextFor(status),
    latencyMs: 28 + Math.floor(Math.random() * 24),
    sizeBytes: serialized.length,
    headers: {
      'Content-Type': 'application/problem+json',
      'X-Request-ID': reqId,
      ...extraHeaders,
    },
    body,
    timing: { dnsMs: 4, tlsMs: 8, ttfbMs: 14, transferMs: 4 },
    humanHint,
  };
}

function jsonResponse(
  status: number,
  body: unknown,
  extraHeaders?: Record<string, string>,
  humanHint?: string,
  replayedIdempotency = false
): LabResponse {
  const reqId = `req_${Math.random().toString(36).slice(2, 10)}`;
  const serialized = status === 204 ? '' : JSON.stringify(body);
  const ttfb = 16 + Math.floor(Math.random() * 32);
  return {
    status,
    statusText: statusTextFor(status),
    latencyMs: 12 + ttfb,
    sizeBytes: serialized.length,
    headers: {
      ...(status === 204 || status === 304 ? {} : { 'Content-Type': 'application/json' }),
      'X-Request-ID': reqId,
      ...extraHeaders,
    },
    body: status === 204 || status === 304 ? null : body,
    timing: { dnsMs: 4, tlsMs: 7, ttfbMs: ttfb, transferMs: 3 },
    humanHint,
    replayedIdempotency,
  };
}

function getHeaderCaseInsensitive(headers: Record<string, string>, name: string): string | undefined {
  const target = name.toLowerCase();
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === target) return v;
  }
  return undefined;
}

function isValidIso8601(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(value);
}

function simpleHash(str: string): string {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

const SIMULATED_WEBHOOK_NOW_SEC = 1765180800;
const WEBHOOK_TOLERANCE_SEC = 300;

export function executeVirtualRequest(
  rawReq: LabRequest,
  vars: Record<string, string>,
  state: VirtualState
): { response: LabResponse; nextState: VirtualState; newVariables?: Record<string, string> } {
  const resolvedUrlStr = interpolateVariables(rawReq.url.trim(), vars);
  const resolvedHeaders: Record<string, string> = {};
  for (const [k, v] of Object.entries(rawReq.headers)) {
    if (k.trim()) {
      resolvedHeaders[k.trim()] = interpolateVariables(v, vars);
    }
  }
  const resolvedBodyStr = interpolateVariables(rawReq.body, vars);

  let parsedUrl: URL;
  try {
    const withProtocol = /^https?:\/\//i.test(resolvedUrlStr)
      ? resolvedUrlStr
      : `https://api.sandbox.massbim.my.id${resolvedUrlStr.startsWith('/') ? '' : '/'}${resolvedUrlStr}`;
    parsedUrl = new URL(withProtocol);
  } catch {
    return {
      response: problemResponse(
        400,
        'URL Request Tidak Valid',
        'Format URL tidak bisa diproses oleh Virtual Router.',
        rawReq.url,
        'INVALID_URL',
        undefined,
        undefined,
        'Pastikan URL diawali dengan {{base_url}} atau path seperti /v1/products.'
      ),
      nextState: state,
    };
  }

  // Anti-SSRF Guard: only allow sandbox host or relative sandbox paths
  const allowedHosts = new Set(['api.sandbox.massbim.my.id', 'api.tokoku.id', 'localhost']);
  if (!allowedHosts.has(parsedUrl.hostname)) {
    return {
      response: problemResponse(
        403,
        'Akses Host Eksternal Diblokir (Anti-SSRF Guard)',
        `Simulator hanya mengizinkan rute virtual internal, bukan host eksternal "${parsedUrl.hostname}".`,
        parsedUrl.pathname,
        'SSRF_GUARD_BLOCKED',
        undefined,
        undefined,
        'Gunakan {{base_url}} (api.sandbox.massbim.my.id) agar request dievaluasi aman di Virtual Router.'
      ),
      nextState: state,
    };
  }

  const pathname = parsedUrl.pathname.replace(/\/+$/, '') || '/';
  const query = parsedUrl.searchParams;
  const method = rawReq.method;

  // Handle CORS Preflight OPTIONS anywhere on /v1 or /v2
  if (method === 'OPTIONS') {
    const origin = getHeaderCaseInsensitive(resolvedHeaders, 'Origin');
    const reqMethod = getHeaderCaseInsensitive(resolvedHeaders, 'Access-Control-Request-Method');
    if (!origin) {
      return {
        response: problemResponse(
          400,
          'Preflight CORS Membutuhkan Header Origin',
          'Browser selalu menyertakan header Origin pada permintaan preflight OPTIONS.',
          pathname,
          'CORS_MISSING_ORIGIN',
          undefined,
          undefined,
          'Tambahkan header Origin (misal https://app.warungkita.id) dan Access-Control-Request-Method.'
        ),
        nextState: state,
      };
    }
    return {
      response: jsonResponse(
        204,
        null,
        {
          'Access-Control-Allow-Origin': origin,
          'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-API-Key, Idempotency-Key',
          'Access-Control-Max-Age': '86400',
          Vary: 'Origin',
          'X-Preflight-Requested-Method': reqMethod ?? 'GET',
        },
        'Preflight OPTIONS disetujui server dengan header Access-Control-Allow-* sebelum request utama dikirim.'
      ),
      nextState: state,
    };
  }

  // Parse JSON body for write methods
  let parsedBody: Record<string, unknown> | undefined;
  let removedPollutedKeys: string[] = [];
  if (['POST', 'PUT', 'PATCH'].includes(method)) {
    const check = sanitizeJsonPayload(resolvedBodyStr);
    if (!check.ok) {
      return {
        response: problemResponse(
          400,
          'Format JSON Body Tidak Valid',
          `Parser gagal membaca JSON: ${check.error}`,
          pathname,
          'MALFORMED_JSON',
          undefined,
          undefined,
          'Status 400 menandakan sintaks JSON rusak (cek tanda kutip ganda, koma berlebih, atau kurung kurawal).'
        ),
        nextState: state,
      };
    }
    removedPollutedKeys = check.removedKeys;
    if (check.value && typeof check.value === 'object' && !Array.isArray(check.value)) {
      parsedBody = check.value as Record<string, unknown>;
    } else if (resolvedBodyStr.trim().length > 0) {
      return {
        response: problemResponse(
          400,
          'Body Harus Berupa JSON Object',
          'Payload request wajib berbentuk objek JSON {...}.',
          pathname,
          'INVALID_BODY_TYPE'
        ),
        nextState: state,
      };
    }
  }

  // --- ROUTE: /v1/products & /v1/products/:id ---
  if (pathname === '/v1/products' && method === 'GET') {
    const ifNoneMatch = getHeaderCaseInsensitive(resolvedHeaders, 'If-None-Match');
    const collectionEtag = '"catalog-v1-889f"';
    if (ifNoneMatch && ifNoneMatch === collectionEtag) {
      return {
        response: jsonResponse(
          304,
          null,
          { ETag: collectionEtag, 'Cache-Control': 'public, max-age=60' },
          'Data katalog belum berubah! Server mengembalikan 304 Not Modified tanpa body agar hemat kuota.'
        ),
        nextState: state,
      };
    }

    let items = [...state.products];
    const category = query.get('category');
    const city = query.get('city');
    const availableParam = query.get('available');
    if (category) items = items.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    if (city) items = items.filter((p) => p.city.toLowerCase() === city.toLowerCase());
    if (availableParam === 'true') items = items.filter((p) => p.available);
    if (availableParam === 'false') items = items.filter((p) => !p.available);

    const sort = query.get('sort');
    if (sort) {
      const desc = sort.startsWith('-');
      const field = desc ? sort.slice(1) : sort;
      items.sort((a, b) => {
        if (field === 'price') return desc ? b.price - a.price : a.price - b.price;
        if (field === 'stock') return desc ? b.stock - a.stock : a.stock - b.stock;
        return desc ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name);
      });
    }

    // Cursor pagination vs Offset pagination
    const startingAfter = query.get('starting_after');
    const limitParam = Number(query.get('limit') ?? '0');
    const pageParam = Number(query.get('page') ?? '0');
    const fieldsParam = query.get('fields');
    const selectedFields = fieldsParam
      ? fieldsParam.split(',').map((f) => f.trim()).filter(Boolean)
      : null;

    const projectFields = (item: (typeof items)[number]) => {
      if (!selectedFields || selectedFields.length === 0) return item;
      const out: Record<string, unknown> = {};
      for (const f of selectedFields) {
        if (f in item) out[f] = item[f as keyof typeof item];
      }
      return out;
    };

    if (startingAfter !== null || (query.has('limit') && !query.has('page'))) {
      const limit = Math.max(1, Math.min(20, limitParam || 3));
      const startIndex = startingAfter
        ? items.findIndex((item) => item.id === startingAfter) + 1
        : 0;
      const sliced = items.slice(Math.max(0, startIndex), Math.max(0, startIndex) + limit);
      const hasMore = Math.max(0, startIndex) + limit < items.length;
      return {
        response: jsonResponse(
          200,
          {
            object: 'list',
            pagination_mode: 'cursor',
            data: sliced.map(projectFields),
            has_more: hasMore,
            next_cursor: sliced.length > 0 ? sliced[sliced.length - 1].id : null,
          },
          { ETag: collectionEtag, 'Cache-Control': 'public, max-age=60' }
        ),
        nextState: state,
      };
    }

    if (pageParam > 0) {
      const limit = Math.max(1, Math.min(20, limitParam || 3));
      const offset = (pageParam - 1) * limit;
      const sliced = items.slice(offset, offset + limit);
      return {
        response: jsonResponse(
          200,
          {
            object: 'list',
            pagination_mode: 'offset',
            data: sliced.map(projectFields),
            meta: {
              page: pageParam,
              limit,
              total_items: items.length,
              total_pages: Math.ceil(items.length / limit),
              has_next_page: offset + limit < items.length,
            },
          },
          { ETag: collectionEtag, 'Cache-Control': 'public, max-age=60' }
        ),
        nextState: state,
      };
    }

    return {
      response: jsonResponse(
        200,
        {
          object: 'list',
          data: items.map(projectFields),
          total: items.length,
        },
        { ETag: collectionEtag, 'Cache-Control': 'public, max-age=60' }
      ),
      nextState: state,
    };
  }

  const productMatch = pathname.match(/^\/v1\/products\/([^/]+)$/);
  if (productMatch) {
    const productId = productMatch[1];
    const found = state.products.find((p) => p.id === productId);
    if (!found) {
      return {
        response: problemResponse(
          404,
          'Produk Tidak Ditemukan',
          `Resource produk dengan ID "${productId}" tidak tersedia di katalog.`,
          pathname,
          'RESOURCE_NOT_FOUND',
          undefined,
          undefined,
          'Status 404 menandakan endpoint valid, tetapi ID yang diminta belum ada atau telah dihapus.'
        ),
        nextState: state,
      };
    }

    if (method === 'GET') {
      const ifNoneMatch = getHeaderCaseInsensitive(resolvedHeaders, 'If-None-Match');
      if (ifNoneMatch && ifNoneMatch === found.etag) {
        return {
          response: jsonResponse(
            304,
            null,
            { ETag: found.etag, 'Cache-Control': 'public, max-age=120' },
            'Header If-None-Match cocok dengan ETag server sehingga respons dikembalikan sebagai 304 Not Modified.'
          ),
          nextState: state,
        };
      }
      return {
        response: jsonResponse(200, { data: found }, { ETag: found.etag, 'Cache-Control': 'public, max-age=120' }),
        nextState: state,
      };
    }

    if (method === 'PATCH') {
      const nextProducts = state.products.map((p) =>
        p.id === productId
          ? {
              ...p,
              ...(typeof parsedBody?.price === 'number' ? { price: parsedBody.price } : {}),
              ...(typeof parsedBody?.stock === 'number' ? { stock: parsedBody.stock } : {}),
              ...(typeof parsedBody?.name === 'string' ? { name: parsedBody.name } : {}),
              ...(typeof parsedBody?.available === 'boolean' ? { available: parsedBody.available } : {}),
              etag: `"prod-v1-${Math.random().toString(36).slice(2, 6)}"`,
            }
          : p
      );
      const updated = nextProducts.find((p) => p.id === productId)!;
      return {
        response: jsonResponse(200, { data: updated, update_mode: 'partial_patch' }),
        nextState: { ...state, products: nextProducts },
      };
    }

    if (method === 'PUT') {
      if (!parsedBody?.name || typeof parsedBody?.price !== 'number' || !parsedBody?.category || !parsedBody?.city) {
        return {
          response: problemResponse(
            422,
            'PUT Membutuhkan Seluruh Field Resource',
            'Operasi PUT mengganti objek secara utuh sehingga wajib mengirim name, category, city, dan price.',
            pathname,
            'PUT_INCOMPLETE_RESOURCE',
            [{ field: 'body', code: 'FULL_REPLACEMENT_REQUIRED', message: 'Gunakan PATCH jika hanya ingin mengubah sebagian field.' }]
          ),
          nextState: state,
        };
      }
      const nextProducts = state.products.map((p) =>
        p.id === productId
          ? {
              id: productId,
              name: String(parsedBody.name),
              category: String(parsedBody.category),
              city: String(parsedBody.city),
              price: Number(parsedBody.price),
              stock: typeof parsedBody.stock === 'number' ? parsedBody.stock : 10,
              available: typeof parsedBody.available === 'boolean' ? parsedBody.available : true,
              etag: `"prod-v1-${Math.random().toString(36).slice(2, 6)}"`,
            }
          : p
      );
      return {
        response: jsonResponse(200, { data: nextProducts.find((p) => p.id === productId), update_mode: 'full_put' }),
        nextState: { ...state, products: nextProducts },
      };
    }

    if (method === 'DELETE') {
      return {
        response: jsonResponse(204, null, undefined, 'Resource berhasil dihapus. Status 204 berarti sukses tanpa payload body.'),
        nextState: { ...state, products: state.products.filter((p) => p.id !== productId) },
      };
    }
  }

  // --- ROUTE: /v1/shipments (POST & GET) & /v1/shipments/:awb ---
  if (pathname === '/v1/shipments' && method === 'POST') {
    const contentType = getHeaderCaseInsensitive(resolvedHeaders, 'Content-Type') ?? '';
    if (!contentType.toLowerCase().includes('application/json')) {
      return {
        response: problemResponse(
          415,
          'Content-Type Wajib application/json',
          'Server menolak payload karena header Content-Type: application/json belum dikirim.',
          pathname,
          'UNSUPPORTED_MEDIA_TYPE',
          undefined,
          undefined,
          'Tambahkan header Content-Type: application/json pada tab Headers.'
        ),
        nextState: state,
      };
    }
    const errors: Array<{ field: string; code: string; message: string }> = [];
    if (!parsedBody?.courier) errors.push({ field: 'courier', code: 'REQUIRED', message: 'Nama kurir wajib diisi.' });
    if (!parsedBody?.origin) errors.push({ field: 'origin', code: 'REQUIRED', message: 'Kota asal wajib diisi.' });
    if (!parsedBody?.destination) errors.push({ field: 'destination', code: 'REQUIRED', message: 'Kota tujuan wajib diisi.' });
    if (typeof parsedBody?.weight_gram !== 'number' || parsedBody.weight_gram <= 0) {
      errors.push({ field: 'weight_gram', code: 'MUST_BE_POSITIVE_INT', message: 'Berat paket harus angka gram > 0.' });
    }
    if (errors.length > 0) {
      return {
        response: problemResponse(
          422,
          'Validasi Pengiriman Resi Gagal',
          'Payload JSON valid, tetapi ada field bisnis yang belum memenuhi syarat.',
          pathname,
          'VALIDATION_FAILED',
          errors
        ),
        nextState: state,
      };
    }
    const awb = `MS-LOG-${Math.floor(10000 + Math.random() * 89999)}`;
    const newShipment = {
      awb,
      courier: String(parsedBody?.courier),
      origin: String(parsedBody?.origin),
      destination: String(parsedBody?.destination),
      status: 'manifested' as const,
      weightGram: Number(parsedBody?.weight_gram),
      updatedAt: '2026-12-08T10:00:00+07:00',
    };
    return {
      response: jsonResponse(
        201,
        { data: newShipment, message: 'Resi pengiriman berhasil diterbitkan.' },
        { Location: `/v1/shipments/${awb}` }
      ),
      nextState: { ...state, shipments: [newShipment, ...state.shipments] },
    };
  }

  if (pathname === '/v1/shipments' && method === 'GET') {
    return { response: jsonResponse(200, { object: 'list', data: state.shipments }), nextState: state };
  }

  const shipmentMatch = pathname.match(/^\/v1\/shipments\/([^/]+)$/);
  if (shipmentMatch) {
    const awb = shipmentMatch[1];
    const found = state.shipments.find((s) => s.awb === awb);
    if (!found) {
      return {
        response: problemResponse(404, 'Nomor Resi Tidak Ditemukan', `Resi "${awb}" belum terdaftar.`, pathname, 'AWB_NOT_FOUND'),
        nextState: state,
      };
    }
    if (method === 'GET') {
      return { response: jsonResponse(200, { data: found }), nextState: state };
    }
    if (method === 'DELETE') {
      return {
        response: jsonResponse(204, null, undefined, 'Resi dibatalkan dan dihapus. Coba GET ke URL ini lagi untuk membuktikan 404.'),
        nextState: { ...state, shipments: state.shipments.filter((s) => s.awb !== awb) },
      };
    }
  }

  // --- ROUTE: /v1/appointments (422 RFC 9457 validation + ISO 8601) ---
  if (pathname === '/v1/appointments' && method === 'POST') {
    const errors: Array<{ field: string; code: string; message: string }> = [];
    if (!parsedBody?.patient_name || String(parsedBody.patient_name).trim().length < 2) {
      errors.push({ field: 'patient_name', code: 'TOO_SHORT', message: 'Nama pasien minimal 2 karakter.' });
    }
    if (!parsedBody?.clinic) {
      errors.push({ field: 'clinic', code: 'REQUIRED', message: 'Poli tujuan wajib diisi.' });
    }
    if (!isValidIso8601(parsedBody?.scheduled_at)) {
      errors.push({
        field: 'scheduled_at',
        code: 'INVALID_ISO_8601',
        message: 'Tanggal kunjungan wajib format ISO 8601 lengkap dengan zona waktu, misal 2026-12-12T09:00:00+07:00.',
      });
    }
    if (errors.length > 0) {
      return {
        response: problemResponse(
          422,
          'Validasi Jadwal Klinik Gagal',
          'Sintaks JSON valid, tetapi data belum sesuai aturan jadwal.',
          pathname,
          'APPOINTMENT_VALIDATION_ERROR',
          errors,
          undefined,
          'Status 422 berarti server mengerti JSON kamu, tetapi aturan field (seperti format ISO 8601) gagal.'
        ),
        nextState: state,
      };
    }
    const created = {
      id: `apt_${Math.floor(300 + Math.random() * 699)}`,
      patientName: String(parsedBody?.patient_name),
      clinic: String(parsedBody?.clinic),
      scheduledAt: String(parsedBody?.scheduled_at),
      status: 'booked' as const,
    };
    return {
      response: jsonResponse(201, { data: created }),
      nextState: { ...state, appointments: [...state.appointments, created] },
    };
  }

  // --- ROUTE: /v1/orders/export (202 Accepted) & /v1/exports/:jobId ---
  if (pathname === '/v1/orders/export' && method === 'POST') {
    const jobId = `job_exp_${Math.floor(100 + Math.random() * 899)}`;
    const nextJobs = {
      ...state.exportJobs,
      [jobId]: { id: jobId, status: 'processing' as const, progress: 25, pollCount: 0 },
    };
    return {
      response: jsonResponse(
        202,
        {
          job_id: jobId,
          status: 'processing',
          message: 'Ekspor rekap transaksi tahunan sedang diproses di latar belakang.',
          status_url: `/v1/exports/${jobId}`,
          retry_after_seconds: 2,
        },
        { Location: `/v1/exports/${jobId}` },
        'Status 202 Accepted: server menerima tugas berat secara asinkron. Lakukan GET ke status_url untuk memantau progres.'
      ),
      nextState: { ...state, exportJobs: nextJobs },
      newVariables: { job_id: jobId },
    };
  }

  const exportMatch = pathname.match(/^\/v1\/exports\/([^/]+)$/);
  if (exportMatch && method === 'GET') {
    const jobId = exportMatch[1];
    const job = state.exportJobs[jobId];
    if (!job) {
      return {
        response: problemResponse(404, 'Job Ekspor Tidak Ditemukan', `Job "${jobId}" tidak ada.`, pathname, 'JOB_NOT_FOUND'),
        nextState: state,
      };
    }
    const nextCount = job.pollCount + 1;
    const isReady = nextCount >= 1;
    const updatedJob = isReady
      ? { ...job, status: 'ready' as const, progress: 100, pollCount: nextCount, downloadUrl: `https://api.sandbox.massbim.my.id/files/${jobId}.csv` }
      : { ...job, status: 'processing' as const, progress: 65, pollCount: nextCount };
    return {
      response: jsonResponse(200, { data: updatedJob }),
      nextState: { ...state, exportJobs: { ...state.exportJobs, [jobId]: updatedJob } },
    };
  }

  // --- ROUTE: /v1/shipping/rates (X-API-Key) ---
  if (pathname === '/v1/shipping/rates' && method === 'GET') {
    const apiKey = getHeaderCaseInsensitive(resolvedHeaders, 'X-API-Key');
    if (!apiKey || apiKey !== 'ms_pub_ongkir_2026') {
      return {
        response: problemResponse(
          401,
          'API Key Tidak Valid atau Hilang',
          'Endpoint tarif ongkir mewajibkan header X-API-Key yang valid.',
          pathname,
          'INVALID_API_KEY',
          undefined,
          { 'WWW-Authenticate': 'ApiKey header="X-API-Key"' },
          'Masukkan X-API-Key: {{api_key}} (ms_pub_ongkir_2026) pada tab Headers.'
        ),
        nextState: state,
      };
    }
    const origin = query.get('origin') ?? 'Bandung';
    const destination = query.get('destination') ?? 'Jakarta';
    return {
      response: jsonResponse(200, {
        origin,
        destination,
        weight_gram: Number(query.get('weight_gram') ?? 1000),
        services: [
          { code: 'REG', name: 'Reguler 2-3 Hari', tariff_idr: 14000 },
          { code: 'YES', name: 'Yakin Esok Sampai', tariff_idr: 26000 },
        ],
      }),
      nextState: state,
    };
  }

  // --- ROUTE: Auth Login & Refresh ---
  if (pathname === '/v1/auth/login' && method === 'POST') {
    const email = parsedBody?.email;
    const password = parsedBody?.password;
    if (email === 'kasir@warung.id' && password === 'kopi2026') {
      const token = 'ms_tok_kasir_active';
      return {
        response: jsonResponse(200, {
          access_token: token,
          refresh_token: 'ms_ref_kasir_2026',
          token_type: 'Bearer',
          expires_in: 900,
          user: { id: 'usr_bimo', role: 'cashier', name: 'Bimo (Kasir)' },
        }),
        nextState: state,
        newVariables: { token, refresh_token: 'ms_ref_kasir_2026' },
      };
    }
    return {
      response: problemResponse(
        401,
        'Kredensial Login Salah',
        'Kombinasi email atau password tidak cocok.',
        pathname,
        'INVALID_CREDENTIALS',
        undefined,
        undefined,
        'Gunakan email "kasir@warung.id" dan password "kopi2026".'
      ),
      nextState: state,
    };
  }

  if (pathname === '/v1/auth/refresh' && method === 'POST') {
    const refToken = String(parsedBody?.refresh_token ?? '');
    if (!refToken || !state.refreshTokens[refToken]) {
      return {
        response: problemResponse(401, 'Refresh Token Tidak Valid', 'Silakan login ulang.', pathname, 'INVALID_REFRESH_TOKEN'),
        nextState: state,
      };
    }
    const freshToken = 'ms_tok_kasir_refreshed';
    return {
      response: jsonResponse(200, {
        access_token: freshToken,
        token_type: 'Bearer',
        expires_in: 900,
      }),
      nextState: {
        ...state,
        activeTokens: {
          ...state.activeTokens,
          [freshToken]: { userId: 'usr_bimo', role: 'cashier', expired: false },
        },
        capstoneFixed: { ...state.capstoneFixed, authRefreshed: true },
      },
      newVariables: { token: freshToken },
    };
  }

  // --- ROUTE: /v1/orders & /v1/admin/audit-logs (Bearer Auth + 401 vs 403) ---
  if (pathname === '/v1/orders' && method === 'GET') {
    const authHeader = getHeaderCaseInsensitive(resolvedHeaders, 'Authorization') ?? '';
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    const token = match?.[1]?.trim();
    if (!token || !state.activeTokens[token]) {
      return {
        response: problemResponse(
          401,
          'Autentikasi Bearer Diperlukan',
          'Header Authorization: Bearer <token> tidak ditemukan atau tidak dikenali.',
          pathname,
          'UNAUTHORIZED',
          undefined,
          { 'WWW-Authenticate': 'Bearer realm="massbim-pos"' },
          'Login via POST /v1/auth/login lalu kirim Authorization: Bearer {{token}}.'
        ),
        nextState: state,
      };
    }
    if (state.activeTokens[token].expired) {
      return {
        response: problemResponse(
          401,
          'Access Token Kedaluwarsa',
          'Token kamu sudah melewati masa berlaku. Tukar refresh_token di POST /v1/auth/refresh.',
          pathname,
          'TOKEN_EXPIRED',
          undefined,
          { 'WWW-Authenticate': 'Bearer error="invalid_token", error_description="expired"' }
        ),
        nextState: state,
      };
    }
    const tokenInfo = state.activeTokens[token];
    const visibleOrders =
      tokenInfo.role === 'admin'
        ? state.orders
        : state.orders.filter((o) => o.ownerId === tokenInfo.userId);
    return {
      response: jsonResponse(200, { object: 'list', data: visibleOrders }),
      nextState: state,
    };
  }

  if (pathname === '/v1/orders' && method === 'POST') {
    const created = {
      id: `ord_${Math.floor(200 + Math.random() * 799)}`,
      ownerId: 'usr_bimo',
      customerName: String(parsedBody?.customer_name ?? 'Pelanggan Tunai'),
      items: [{ productId: String(parsedBody?.product_id ?? 'prod_01'), qty: Number(parsedBody?.qty ?? 1) }],
      totalIdr: Number(parsedBody?.total_idr ?? 78000),
      status: 'pending' as const,
      createdAt: '2026-12-08T10:30:00+07:00',
    };
    return {
      response: jsonResponse(201, { data: created }),
      nextState: { ...state, orders: [created, ...state.orders] },
    };
  }

  const orderCancelMatch = pathname.match(/^\/v1\/orders\/([^/]+)\/cancel$/);
  if (orderCancelMatch && method === 'POST') {
    const orderId = orderCancelMatch[1];
    const found = state.orders.find((o) => o.id === orderId);
    if (!found) {
      return {
        response: problemResponse(
          404,
          'Pesanan Tidak Ditemukan',
          `Resource pesanan dengan ID "${orderId}" tidak terdaftar.`,
          pathname,
          'ORDER_NOT_FOUND',
          undefined,
          undefined,
          'Periksa kembali ID pesanan (misal ord_101 atau ord_102).'
        ),
        nextState: state,
      };
    }

    if (found.status !== 'pending') {
      const conflictDetails: Record<
        'paid' | 'cancelled' | 'shipped',
        { code: string; title: string; detail: string }
      > = {
        paid: {
          code: 'ORDER_ALREADY_PAID',
          title: 'Konflik State: Pesanan Sudah Dibayar (409 Conflict)',
          detail: `Pesanan "${orderId}" sudah berstatus "paid" sehingga tidak dapat dibatalkan lewat endpoint cancel.`,
        },
        cancelled: {
          code: 'ORDER_ALREADY_CANCELLED',
          title: 'Konflik State: Pesanan Sudah Dibatalkan (409 Conflict)',
          detail: `Pesanan "${orderId}" sudah berstatus "cancelled" sebelumnya.`,
        },
        shipped: {
          code: 'ORDER_ALREADY_SHIPPED',
          title: 'Konflik State: Pesanan Sudah Dikirim (409 Conflict)',
          detail: `Pesanan "${orderId}" sudah berstatus "shipped" dan tidak dapat dibatalkan.`,
        },
      };
      const info = conflictDetails[found.status];
      return {
        response: problemResponse(
          409,
          info.title,
          info.detail,
          pathname,
          info.code,
          undefined,
          undefined,
          'Status 409 Conflict (RFC 9110) berarti format request valid (bukan 400/422), tetapi bertentangan dengan state resource di server saat ini.'
        ),
        nextState: state,
      };
    }

    const nextOrders = state.orders.map((o) =>
      o.id === orderId ? { ...o, status: 'cancelled' as const } : o
    );
    const updatedOrder = nextOrders.find((o) => o.id === orderId)!;
    return {
      response: jsonResponse(
        200,
        {
          data: updatedOrder,
          message: 'Pesanan berhasil dibatalkan.',
        },
        undefined,
        'Pesanan berstatus pending berhasil dibatalkan sehingga statusnya berubah menjadi cancelled.'
      ),
      nextState: { ...state, orders: nextOrders },
    };
  }

  if (pathname === '/v1/admin/audit-logs' && method === 'GET') {
    const authHeader = getHeaderCaseInsensitive(resolvedHeaders, 'Authorization') ?? '';
    const token = authHeader.match(/^Bearer\s+(.+)$/i)?.[1]?.trim();
    if (!token || !state.activeTokens[token]) {
      return {
        response: problemResponse(401, 'Belum Terautentikasi (401)', 'Kirim token Bearer yang valid terlebih dahulu.', pathname, 'UNAUTHORIZED'),
        nextState: state,
      };
    }
    const info = state.activeTokens[token];
    if (info.role !== 'admin') {
      return {
        response: problemResponse(
          403,
          'Akses Ditolak — Role Tidak Mencukupi (403)',
          `Token kamu sah sebagai "${info.role}", tetapi endpoint ini khusus role "admin".`,
          pathname,
          'FORBIDDEN_INSUFFICIENT_ROLE',
          undefined,
          undefined,
          'Perbedaan kunci: 401 = server tidak tahu siapa kamu; 403 = server tahu kamu, tetapi izin ditolak.'
        ),
        nextState: state,
      };
    }
    return {
      response: jsonResponse(200, {
        data: [
          { id: 'log_01', actor: 'usr_admin', action: 'REVOKE_OLD_KEY', timestamp: '2026-12-08T08:00:00+07:00' },
        ],
      }),
      nextState: state,
    };
  }

  // --- ROUTE: /v2/products (Content Negotiation 415/406) & /v1/legacy/menus (410 Gone) ---
  if (pathname === '/v2/products' && method === 'POST') {
    const contentType = getHeaderCaseInsensitive(resolvedHeaders, 'Content-Type') ?? '';
    const accept = getHeaderCaseInsensitive(resolvedHeaders, 'Accept') ?? '*/*';
    if (!contentType.toLowerCase().includes('application/json')) {
      return {
        response: problemResponse(
          415,
          'Unsupported Media Type (415)',
          `Server hanya menerima Content-Type: application/json, bukan "${contentType || 'kosong'}".`,
          pathname,
          'UNSUPPORTED_MEDIA_TYPE'
        ),
        nextState: state,
      };
    }
    if (accept !== '*/*' && !accept.toLowerCase().includes('application/json')) {
      return {
        response: problemResponse(
          406,
          'Not Acceptable (406)',
          `Endpoint hanya mendukung format respons application/json (Accept: ${accept}).`,
          pathname,
          'NOT_ACCEPTABLE'
        ),
        nextState: state,
      };
    }
    return {
      response: jsonResponse(201, {
        api_version: 'v2',
        data: {
          id: `prod_${Math.floor(10 + Math.random() * 89)}`,
          name: String(parsedBody?.name ?? 'Produk Baru v2'),
          price_idr: Number(parsedBody?.price_idr ?? 50000),
        },
      }),
      nextState: state,
    };
  }

  if (pathname === '/v1/legacy/menus' && method === 'GET') {
    return {
      response: problemResponse(
        410,
        'Endpoint Sudah Pensiun Permanen (410 Gone)',
        'Endpoint /v1/legacy/menus telah dinonaktifkan per 1 November 2026. Migrasikan ke GET /v1/products.',
        pathname,
        'ENDPOINT_GONE',
        undefined,
        { Deprecation: 'true', Sunset: 'Sun, 01 Nov 2026 00:00:00 GMT', Link: '</v1/products>; rel="successor-version"' },
        'Berbeda dari 404 (tidak pernah ada/hilang), 410 Gone memberi sinyal jelas bahwa endpoint sengaja dipensiunkan.'
      ),
      nextState: state,
    };
  }

  // --- ROUTE: OWASP Security Audit Scenarios ---
  const bolaVuln = pathname.match(/^\/v1\/audit\/bola-vulnerable\/orders\/([^/]+)$/);
  if (bolaVuln && method === 'GET') {
    const found = state.orders.find((o) => o.id === bolaVuln[1]);
    if (!found) {
      return { response: problemResponse(404, 'Order Tidak Ditemukan', 'ID order tidak ada.', pathname, 'NOT_FOUND'), nextState: state };
    }
    return {
      response: jsonResponse(
        200,
        {
          warning: 'VULNERABILITY_DETECTED: BOLA/IDOR! Endpoint ini tidak mengecek kepemilikan ownerId.',
          data: found,
        },
        { 'X-Security-Finding': 'OWASP-API1-BOLA' },
        'Temuan OWASP API1 (BOLA): akun usr_bimo berhasil membaca pesanan milik usr_sari hanya karena mengganti ID URL.'
      ),
      nextState: state,
    };
  }

  const bolaSecure = pathname.match(/^\/v1\/audit\/bola-secure\/orders\/([^/]+)$/);
  if (bolaSecure && method === 'GET') {
    const found = state.orders.find((o) => o.id === bolaSecure[1]);
    if (!found) {
      return { response: problemResponse(404, 'Order Tidak Ditemukan', 'ID order tidak ada.', pathname, 'NOT_FOUND'), nextState: state };
    }
    if (found.ownerId !== 'usr_bimo') {
      return {
        response: problemResponse(
          403,
          'Akses Resource Orang Lain Diblokir (BOLA Mitigated)',
          'Server memverifikasi bahwa order ini bukan milik pengguna yang sedang login.',
          pathname,
          'BOLA_BLOCKED'
        ),
        nextState: state,
      };
    }
    return { response: jsonResponse(200, { data: found }), nextState: state };
  }

  if (pathname === '/v1/audit/checkout-vulnerable' && method === 'POST') {
    return {
      response: jsonResponse(
        201,
        {
          finding: 'VULNERABILITY_DETECTED: Mass Assignment!',
          accepted_fields: Object.keys(parsedBody ?? {}),
          order: {
            id: 'ord_hacked_99',
            product_id: parsedBody?.product_id ?? 'prod_01',
            total_idr: parsedBody?.price ?? 78000,
            role_assigned: parsedBody?.role ?? 'customer',
          },
          removed_proto_keys: removedPollutedKeys,
        },
        { 'X-Security-Finding': 'OWASP-API3-MASS-ASSIGNMENT' },
        'Temuan OWASP API3: server menerima field terlarang (seperti price atau role) langsung dari klien!'
      ),
      nextState: state,
    };
  }

  if (pathname === '/v1/audit/checkout-secure' && method === 'POST') {
    const prod = state.products.find((p) => p.id === (parsedBody?.product_id ?? 'prod_01')) ?? state.products[0];
    const qty = Math.max(1, Number(parsedBody?.qty ?? 1));
    return {
      response: jsonResponse(201, {
        security: 'DTO Whitelist Applied (price & role dihitung di server, input klien diabaikan)',
        order: {
          id: 'ord_safe_205',
          product: prod.name,
          qty,
          total_idr: prod.price * qty,
          role_assigned: 'customer',
        },
      }),
      nextState: state,
    };
  }

  if (pathname === '/v1/audit/users' && method === 'GET') {
    return {
      response: jsonResponse(
        200,
        {
          finding: 'OWASP-API3-EXCESSIVE-DATA-EXPOSURE',
          data: [
            {
              id: 'usr_bimo',
              name: 'Bimo',
              email: 'bimo@warung.id',
              password_hash: '$2b$12$FAKE_EXPOSED_HASH_DO_NOT_RETURN',
              nik: '3273010000000001',
            },
          ],
        },
        { 'X-Security-Finding': 'OWASP-API3-EXCESSIVE-DATA' }
      ),
      nextState: state,
    };
  }

  // --- ROUTE: /v1/payments (Rate Limiting 429 & Idempotency-Key + 422 mismatch) ---
  if (pathname === '/v1/payments' && method === 'GET') {
    const nextCount = state.rateLimitCounter + 1;
    const limit = 3;
    const remaining = Math.max(0, limit - nextCount);
    if (nextCount > limit) {
      return {
        response: problemResponse(
          429,
          'Terlalu Banyak Permintaan (429 Too Many Requests)',
          'Kuota 3 request per jendela waktu terlampaui. Tunggu sesuai header Retry-After.',
          pathname,
          'RATE_LIMIT_EXCEEDED',
          undefined,
          {
            'X-RateLimit-Limit': String(limit),
            'X-RateLimit-Remaining': '0',
            'Retry-After': '15',
          },
          'Klien yang baik harus membaca header Retry-After sebelum melakukan retry.'
        ),
        nextState: { ...state, rateLimitCounter: nextCount },
      };
    }
    return {
      response: jsonResponse(
        200,
        { object: 'list', data: state.payments },
        {
          'X-RateLimit-Limit': String(limit),
          'X-RateLimit-Remaining': String(remaining),
        }
      ),
      nextState: { ...state, rateLimitCounter: nextCount },
    };
  }

  if (pathname === '/v1/payments' && method === 'POST') {
    const idempotencyKey = getHeaderCaseInsensitive(resolvedHeaders, 'Idempotency-Key');
    if (!idempotencyKey) {
      return {
        response: problemResponse(
          400,
          'Header Idempotency-Key Wajib Disertakan',
          'Transaksi QRIS/VA wajib mengirim Idempotency-Key agar retry jaringan tidak memotong saldo dua kali.',
          pathname,
          'MISSING_IDEMPOTENCY_KEY'
        ),
        nextState: state,
      };
    }
    const canonicalBody = JSON.stringify(parsedBody ?? {});
    const bodyHash = simpleHash(canonicalBody);
    const existing = state.idempotencyCache[idempotencyKey];
    if (existing) {
      if (existing.bodyHash !== bodyHash) {
        return {
          response: problemResponse(
            422,
            'Idempotency-Key Bentrok dengan Payload Berbeda',
            'Idempotency-Key yang sama tidak boleh dipakai ulang untuk nominal atau data berbeda.',
            pathname,
            'IDEMPOTENCY_PARAMETER_MISMATCH',
            [{ field: 'Idempotency-Key', code: 'PARAMETER_MISMATCH', message: 'Buat UUID baru untuk transaksi baru.' }]
          ),
          nextState: state,
        };
      }
      return {
        response: {
          ...existing.response,
          headers: { ...existing.response.headers, 'X-Idempotency-Replayed': 'true' },
          replayedIdempotency: true,
          humanHint: 'Transaksi tidak dibuat ulang! Server memutar ulang respons tersimpan karena Idempotency-Key & payload identik.',
        },
        nextState: state,
      };
    }

    const amountIdr = Number(parsedBody?.amount_idr ?? 0);
    if (amountIdr <= 0) {
      return {
        response: problemResponse(
          422,
          'Nominal Pembayaran Tidak Valid',
          'amount_idr harus bernilai bilangan bulat positif dalam Rupiah.',
          pathname,
          'INVALID_AMOUNT',
          [{ field: 'amount_idr', code: 'MUST_BE_POSITIVE', message: 'Isi angka nominal > 0.' }]
        ),
        nextState: state,
      };
    }

    const newPayment = {
      id: `pay_qris_${Math.floor(1000 + Math.random() * 8999)}`,
      method: (String(parsedBody?.method ?? 'QRIS') as 'QRIS' | 'VA_BCA' | 'VA_MANDIRI'),
      amountIdr,
      status: 'waiting' as const,
      createdAt: '2026-12-08T11:00:00+07:00',
    };
    const res = jsonResponse(
      201,
      { data: newPayment, qris_string: `00020101021226580016ID.MASSBIM.QRIS.${newPayment.id}` },
      { 'X-Idempotency-Replayed': 'false' }
    );
    return {
      response: res,
      nextState: {
        ...state,
        payments: [newPayment, ...state.payments],
        idempotencyCache: {
          ...state.idempotencyCache,
          [idempotencyKey]: { bodyHash, response: res },
        },
      },
    };
  }

  // --- ROUTE: Capstone Incident Debugging ---
  if (pathname === '/v1/capstone/checkout' && method === 'POST') {
    return {
      response: problemResponse(
        410,
        'Endpoint Checkout v1 Sudah Pensiun',
        'Layanan checkout bermigrasi ke POST /v2/capstone/checkout.',
        pathname,
        'CAPSTONE_V1_GONE',
        undefined,
        { Link: '</v2/capstone/checkout>; rel="successor-version"' }
      ),
      nextState: state,
    };
  }

  if (pathname === '/v2/capstone/checkout' && method === 'POST') {
    const authHeader = getHeaderCaseInsensitive(resolvedHeaders, 'Authorization') ?? '';
    const token = authHeader.match(/^Bearer\s+(.+)$/i)?.[1]?.trim();
    if (!token || !state.activeTokens[token] || state.activeTokens[token].expired) {
      return {
        response: problemResponse(
          401,
          'Token Kedaluwarsa atau Tidak Valid',
          'Selesaikan refresh token terlebih dahulu atau kirim Bearer token yang masih aktif.',
          pathname,
          'CAPSTONE_UNAUTHORIZED'
        ),
        nextState: state,
      };
    }
    const idemp = getHeaderCaseInsensitive(resolvedHeaders, 'Idempotency-Key');
    if (!idemp) {
      return {
        response: problemResponse(
          400,
          'Idempotency-Key Diperlukan',
          'Checkout pembayaran wajib mengirim header Idempotency-Key.',
          pathname,
          'CAPSTONE_MISSING_IDEMPOTENCY'
        ),
        nextState: state,
      };
    }
    if (!isValidIso8601(parsedBody?.checkout_at) || typeof parsedBody?.amount_idr !== 'number' || parsedBody.amount_idr <= 0) {
      return {
        response: problemResponse(
          422,
          'Payload Checkout Tidak Memenuhi Kontrak',
          'Pastikan amount_idr > 0 dan checkout_at memakai format ISO 8601 (misal 2026-12-08T14:00:00+07:00).',
          pathname,
          'CAPSTONE_VALIDATION_FAILED'
        ),
        nextState: state,
      };
    }
    return {
      response: jsonResponse(201, {
        status: 'checkout_confirmed',
        transaction_id: 'trx_cap_2026_ok',
        amount_idr: parsedBody.amount_idr,
        checkout_at: parsedBody.checkout_at,
        idempotency_key: idemp,
      }),
      nextState: {
        ...state,
        capstoneFixed: {
          ...state.capstoneFixed,
          endpointMigrated: true,
          payloadFixed: true,
        },
      },
    };
  }

  if (pathname === '/v2/capstone/webhooks/verify' && method === 'POST') {
    const sig = getHeaderCaseInsensitive(resolvedHeaders, 'X-Signature-256') ?? '';
    const ts = Number(getHeaderCaseInsensitive(resolvedHeaders, 'X-Webhook-Timestamp') ?? '0');
    if (!sig.startsWith('sha256=') || sig.length < 20 || ts <= 0) {
      return {
        response: problemResponse(
          401,
          'Verifikasi Signature Webhook Gagal',
          'Wajib menyertakan header X-Signature-256: sha256=<hex> dan X-Webhook-Timestamp yang valid.',
          pathname,
          'WEBHOOK_SIGNATURE_INVALID'
        ),
        nextState: state,
      };
    }
    return {
      response: jsonResponse(200, {
        verified: true,
        event_id: parsedBody?.id ?? 'evt_cap_01',
        anti_replay_checked: true,
        message: 'Webhook valid dan telah diproses secara idempoten.',
      }),
      nextState: {
        ...state,
        capstoneFixed: { ...state.capstoneFixed, webhookVerified: true },
      },
    };
  }

  // --- ROUTE: /v1/webhooks/qris (Webhook Signature, Anti-Replay & Idempotent Delivery) ---
  if (pathname === '/v1/webhooks/qris' && method === 'POST') {
    const contentType = getHeaderCaseInsensitive(resolvedHeaders, 'Content-Type') ?? '';
    if (!contentType.toLowerCase().includes('application/json')) {
      return {
        response: problemResponse(
          415,
          'Content-Type Wajib application/json',
          'Endpoint penerima webhook QRIS hanya menerima payload dengan Content-Type: application/json.',
          pathname,
          'UNSUPPORTED_MEDIA_TYPE',
          undefined,
          undefined,
          'Tambahkan header Content-Type: application/json pada tab Headers.'
        ),
        nextState: state,
      };
    }

    const rawEventId = parsedBody?.id;
    const eventId = typeof rawEventId === 'string' ? rawEventId.trim() : '';
    if (!eventId) {
      return {
        response: problemResponse(
          422,
          'Field id Event Webhook Wajib Diisi',
          'Payload webhook wajib menyertakan string "id" yang tidak kosong untuk pelacakan idempotensi.',
          pathname,
          'MISSING_EVENT_ID',
          [{ field: 'id', code: 'REQUIRED', message: 'Sertakan ID event webhook yang valid (misal "evt_qris_701").' }],
          undefined,
          'Setiap event webhook memiliki id unik agar server dapat mengenali pengiriman ulang (at-least-once delivery).'
        ),
        nextState: state,
      };
    }

    const sig = getHeaderCaseInsensitive(resolvedHeaders, 'X-Signature-256') ?? '';
    if (!sig.startsWith('sha256=') || sig.length < 20) {
      return {
        response: problemResponse(
          401,
          'Signature Webhook Tidak Valid (401)',
          'Header X-Signature-256 wajib diawali "sha256=" dengan panjang minimal 20 karakter.',
          pathname,
          'WEBHOOK_SIGNATURE_INVALID',
          undefined,
          undefined,
          'Sertakan header X-Signature-256: sha256=<hex> yang sesuai dengan kontrak OpenAPI.'
        ),
        nextState: state,
      };
    }

    const rawTs = (getHeaderCaseInsensitive(resolvedHeaders, 'X-Webhook-Timestamp') ?? '').trim();
    const ts = /^\d+$/.test(rawTs) ? Number(rawTs) : Number.NaN;
    if (
      !Number.isSafeInteger(ts) ||
      Math.abs(ts - SIMULATED_WEBHOOK_NOW_SEC) > WEBHOOK_TOLERANCE_SEC
    ) {
      return {
        response: problemResponse(
          401,
          'Timestamp Webhook Kedaluwarsa atau Tidak Valid (401)',
          `Header X-Webhook-Timestamp harus berupa Unix epoch dalam rentang ±${WEBHOOK_TOLERANCE_SEC} detik dari waktu server simulator (${SIMULATED_WEBHOOK_NOW_SEC}).`,
          pathname,
          'WEBHOOK_TIMESTAMP_EXPIRED',
          undefined,
          undefined,
          `Perbarui X-Webhook-Timestamp ke rentang ${SIMULATED_WEBHOOK_NOW_SEC - WEBHOOK_TOLERANCE_SEC}..${SIMULATED_WEBHOOK_NOW_SEC + WEBHOOK_TOLERANCE_SEC} (misal ${SIMULATED_WEBHOOK_NOW_SEC}) untuk mencegah replay attack.`
        ),
        nextState: state,
      };
    }

    const eventType =
      typeof parsedBody?.type === 'string' && parsedBody.type.trim()
        ? parsedBody.type
        : 'qris.settlement';

    if (state.processedWebhookIds.includes(eventId)) {
      return {
        response: jsonResponse(
          200,
          {
            verified: true,
            event_id: eventId,
            type: eventType,
            processed: true,
            duplicate: true,
            message: 'Event duplikat dikenali — diabaikan secara idempoten tanpa eksekusi ganda.',
          },
          undefined,
          'Event yang sama dikirim ulang dan ditandai duplicate: true tanpa memproses transaksi dua kali.'
        ),
        nextState: state,
      };
    }

    return {
      response: jsonResponse(
        200,
        {
          verified: true,
          event_id: eventId,
          type: eventType,
          processed: true,
          duplicate: false,
          message: 'Event webhook diterima dan diproses untuk pertama kali.',
        },
        undefined,
        'Signature dan timestamp valid! Coba kirim ulang event id yang sama untuk membuktikan penanganan idempoten.'
      ),
      nextState: {
        ...state,
        processedWebhookIds: [...state.processedWebhookIds, eventId],
      },
    };
  }

  return {
    response: problemResponse(
      404,
      'Endpoint Tidak Terdaftar di Virtual Router',
      `Rute ${method} ${pathname} tidak ditemukan pada simulator Lab.`,
      pathname,
      'ROUTE_NOT_FOUND',
      undefined,
      undefined,
      'Periksa kembali metode HTTP atau path URL pada panel instruksi / kontrak OpenAPI.'
    ),
    nextState: state,
  };
}
