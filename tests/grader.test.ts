import { describe, expect, it } from 'vitest';
import {
  evaluateOperator,
  extractTargetValue,
  gradeMission,
  nextKeyStep,
  readSafePath,
} from '../src/engine/grader';
import { executeStep, runSteps } from '../src/engine/trail';
import { createInitialVirtualState } from '../src/engine/virtualRouter';
import { validateMissionDefinition } from '../src/data/missionSchema';
import type {
  AssertionResult,
  CurriculumItem,
  LabRequest,
  LabResponse,
  TrailEntry,
} from '../src/types/lab';
import { DEFAULT_VARIABLES } from '../src/utils/storage';

function makeDummyResponse(overrides: Partial<LabResponse> = {}): LabResponse {
  return {
    status: 200,
    statusText: 'OK',
    latencyMs: 20,
    sizeBytes: 64,
    headers: { 'Content-Type': 'application/json', ETag: '"etag-123"' },
    body: { ok: true, items: ['kopi', 'teh'], nested: { count: 3 } },
    timing: { dnsMs: 2, tlsMs: 4, ttfbMs: 10, transferMs: 4 },
    replayedIdempotency: false,
    ...overrides,
  };
}

function makeDummyEntry(
  rawOverrides: Partial<LabRequest> = {},
  reqOverrides: Partial<LabRequest> = {},
  resOverrides: Partial<LabResponse> = {}
): TrailEntry {
  const baseReq: LabRequest = {
    method: 'POST',
    url: 'https://api.sandbox.massbim.my.id/v1/orders?page=2&tag=kopi',
    headers: {
      Authorization: 'Bearer tok_abc',
      'X-API-Key': 'ms_pub_ongkir_2026',
    },
    body: '{"amount": 50000, "items": ["a", "b"]}',
  };

  return {
    rawRequest: {
      ...baseReq,
      headers: { ...baseReq.headers, 'X-API-Key': '{{api_key}}' },
      ...rawOverrides,
    },
    request: {
      ...baseReq,
      ...reqOverrides,
    },
    response: makeDummyResponse(resOverrides),
    stateAfter: createInitialVirtualState(),
  };
}

function makeMissionStub(overrides: Partial<CurriculumItem> = {}): CurriculumItem {
  return {
    trackSlug: 'rest-api',
    itemCode: 'misi-uji',
    slug: 'misi-uji',
    chapterNumber: 2,
    chapterTitle: 'Bab Uji',
    orderInChapter: 1,
    type: 'mission',
    helpTier: 'quick-fill',
    title: 'Misi Uji',
    subtitle: 'Subjudul uji',
    durationMinutes: 5,
    xp: 50,
    domainTag: 'Warung Uji',
    scenario: 'Skenario uji.',
    learningObjectives: ['Menguji penilai'],
    initialRequest: {
      method: 'GET',
      url: '{{base_url}}/v1/products',
      headers: {},
      body: '',
    },
    checks: [],
    key: [
      {
        method: 'GET',
        url: '{{base_url}}/v1/products',
        headers: {},
        body: '',
      },
    ],
    shortcuts: [
      {
        name: 'Shortcut uji',
        steps: [
          {
            method: 'GET',
            url: '{{base_url}}/v1/orders',
            headers: {},
            body: '',
          },
        ],
      },
    ],
    productionTakeaway: 'Takeaway',
    relatedBlogSlug: 'panduan-bab-2-get-dan-pagination',
    glossaryTerms: ['endpoint'],
    ...overrides,
  };
}

describe('grader: target katalog (12 target)', () => {
  it('membaca seluruh 12 GraderTarget secara akurat termasuk header case-insensitive dan rawHeader', () => {
    const entry = makeDummyEntry();

    expect(extractTargetValue(entry, 'request.method')).toBe('POST');
    expect(extractTargetValue(entry, 'request.host')).toBe('api.sandbox.massbim.my.id');
    expect(extractTargetValue(entry, 'request.path')).toBe('/v1/orders');
    expect(extractTargetValue(entry, 'request.query', 'page')).toBe('2');
    expect(extractTargetValue(entry, 'request.query', 'missing')).toBeUndefined();
    expect(extractTargetValue(entry, 'request.header', 'authorization')).toBe('Bearer tok_abc');
    expect(extractTargetValue(entry, 'request.rawHeader', 'x-api-key')).toBe('{{api_key}}');
    expect(extractTargetValue(entry, 'request.body', undefined, 'amount')).toBe(50000);
    expect(extractTargetValue(entry, 'request.body', undefined, 'items.1')).toBe('b');
    expect(extractTargetValue(entry, 'response.status')).toBe(200);
    expect(extractTargetValue(entry, 'response.header', 'etag')).toBe('"etag-123"');
    expect(extractTargetValue(entry, 'response.body', undefined, 'nested.count')).toBe(3);
    expect(extractTargetValue(entry, 'response.flag', 'replayedIdempotency')).toBe(false);
    expect(extractTargetValue(entry, 'state', undefined, 'products.0.id')).toBe('prod_01');
  });

  it('menolak path target yang diselipkan ke query string atau fragmen URL', () => {
    const querySmuggle = makeDummyEntry(
      {},
      { url: 'https://api.sandbox.massbim.my.id/v1/orders?x=/v1/products/prod_01' }
    );
    const fragmentSmuggle = makeDummyEntry(
      {},
      { url: 'https://api.sandbox.massbim.my.id/v1/orders#/v1/products/prod_01' }
    );

    expect(extractTargetValue(querySmuggle, 'request.path')).toBe('/v1/orders');
    expect(extractTargetValue(fragmentSmuggle, 'request.path')).toBe('/v1/orders');
  });
});

describe('grader: operator katalog (12 operator)', () => {
  it('mengevaluasi semua operator dengan benar', () => {
    expect(evaluateOperator('GET', 'equals', 'GET')).toBe(true);
    expect(evaluateOperator('GET', 'notEquals', 'POST')).toBe(true);
    expect(evaluateOperator('Bearer abc', 'contains', 'abc')).toBe(true);
    expect(evaluateOperator(['kopi', 'teh'], 'contains', 'teh')).toBe(true);
    expect(evaluateOperator('Bearer abc', 'notContains', 'xyz')).toBe(true);
    expect(evaluateOperator(['kopi', 'teh'], 'notContains', 'susu')).toBe(true);
    expect(evaluateOperator(422, 'oneOf', [400, 422])).toBe(true);
    expect(evaluateOperator('ada', 'exists')).toBe(true);
    expect(evaluateOperator(undefined, 'exists')).toBe(false);
    expect(evaluateOperator(undefined, 'absent')).toBe(true);
    expect(evaluateOperator('ada', 'absent')).toBe(false);
    expect(evaluateOperator(10, 'gt', 5)).toBe(true);
    expect(evaluateOperator(10, 'gte', 10)).toBe(true);
    expect(evaluateOperator(4, 'lt', 5)).toBe(true);
    expect(evaluateOperator(5, 'lte', 5)).toBe(true);
    expect(evaluateOperator([1, 2, 3], 'lengthEquals', 3)).toBe(true);
    expect(evaluateOperator('abcd', 'lengthEquals', 4)).toBe(true);
    expect(evaluateOperator({ a: 1, b: 2 }, 'lengthEquals', 2)).toBe(true);
  });

  it('membuat nilai undefined hanya lulus untuk operator absent', () => {
    expect(evaluateOperator(undefined, 'absent')).toBe(true);
    expect(evaluateOperator(undefined, 'equals', undefined)).toBe(false);
    expect(evaluateOperator(undefined, 'notEquals', 'x')).toBe(false);
    expect(evaluateOperator(undefined, 'notContains', 'x')).toBe(false);
    expect(evaluateOperator(undefined, 'gt', 0)).toBe(false);
    expect(evaluateOperator(undefined, 'lengthEquals', 0)).toBe(false);
  });
});

describe('grader: keamanan prototype pollution & validasi skema', () => {
  it('readSafePath memblokir segmen __proto__, constructor, dan prototype', () => {
    const sample = { normal: { ok: 1 } };
    expect(readSafePath(sample, '__proto__.polluted')).toBeUndefined();
    expect(readSafePath(sample, 'normal.constructor.name')).toBeUndefined();
    expect(readSafePath(sample, 'normal.prototype')).toBeUndefined();
    expect(readSafePath(sample, 'normal.ok')).toBe(1);
  });

  it('MissionDefinitionSchema menolak path berbahaya dan menyebut itemCode + id check', () => {
    const invalidMission = makeMissionStub({
      itemCode: 'misi-sec-1',
      checks: [
        {
          id: 'cek-proto',
          label: 'Cek berbahaya',
          expected: 'Ditolak',
          all: [{ target: 'response.body', path: 'data.__proto__.evil', op: 'exists' }],
        },
      ],
    });

    const validation = validateMissionDefinition(invalidMission);
    expect(validation.ok).toBe(false);
    if (!validation.ok) {
      expect(validation.error).toContain('misi-sec-1');
      expect(validation.error).toContain('cek-proto');
    }
  });
});

describe('grader: after, valueFrom, dan batas 30 langkah', () => {
  it('mengisi waitingFor saat prasyarat after belum dipenuhi dan gagal jika urutan terbalik', () => {
    const mission = makeMissionStub({
      itemCode: 'misi-4.4',
      checks: [
        {
          id: 'refresh-ok',
          label: 'Tukar refresh_token di POST /v1/auth/refresh',
          expected: 'POST /v1/auth/refresh -> 200',
          all: [
            { target: 'request.method', op: 'equals', value: 'POST' },
            { target: 'request.path', op: 'equals', value: '/v1/auth/refresh' },
            { target: 'response.status', op: 'equals', value: 200 },
          ],
        },
        {
          id: 'orders-200',
          label: 'Panggil GET /v1/orders dengan token hasil refresh',
          expected: 'GET /v1/orders -> 200',
          after: 'refresh-ok',
          all: [
            { target: 'request.method', op: 'equals', value: 'GET' },
            { target: 'request.path', op: 'equals', value: '/v1/orders' },
            {
              target: 'request.header',
              name: 'Authorization',
              op: 'equals',
              valueFrom: {
                check: 'refresh-ok',
                target: 'response.body',
                path: 'access_token',
                prefix: 'Bearer ',
              },
            },
            { target: 'response.status', op: 'equals', value: 200 },
          ],
        },
      ],
    });

    // Jalan pintas langsung GET /v1/orders dengan token yang diketik manual
    const shortcutTrail = runSteps([
      {
        method: 'GET',
        url: '{{base_url}}/v1/orders',
        headers: { Authorization: 'Bearer ms_tok_kasir_refreshed' },
        body: '',
      },
    ]);
    const shortcutRes = gradeMission(mission, shortcutTrail);
    expect(shortcutRes[0].pass).toBe(false);
    expect(shortcutRes[1].pass).toBe(false);
    expect(shortcutRes[1].waitingFor).toBe('Tukar refresh_token di POST /v1/auth/refresh');

    // Urutan benar: POST refresh -> GET /v1/orders pakai {{token}}
    const validTrail = runSteps([
      {
        method: 'POST',
        url: '{{base_url}}/v1/auth/refresh',
        headers: { 'Content-Type': 'application/json' },
        body: '{"refresh_token": "ms_ref_kasir_2026"}',
      },
      {
        method: 'GET',
        url: '{{base_url}}/v1/orders',
        headers: { Authorization: 'Bearer {{token}}' },
        body: '',
      },
    ]);
    const validRes = gradeMission(mission, validTrail);
    expect(validRes.every((r) => r.pass)).toBe(true);
    expect(validRes[1].waitingFor).toBeUndefined();
  });

  it('mendukung valueFrom dari response.header (ETag -> If-None-Match) dan multi-match R1.2', () => {
    const mission = makeMissionStub({
      itemCode: 'misi-7.1',
      checks: [
        {
          id: 'get-etag',
          label: 'Ambil ETag dari GET /v1/products/prod_01',
          expected: '200 + ETag',
          all: [
            { target: 'request.method', op: 'equals', value: 'GET' },
            { target: 'request.path', op: 'equals', value: '/v1/products/prod_01' },
            { target: 'response.status', op: 'equals', value: 200 },
            { target: 'response.header', name: 'ETag', op: 'exists' },
          ],
        },
        {
          id: 'revalidate-304',
          label: 'Kirim ulang dengan If-None-Match cocok (304)',
          expected: '304 Not Modified',
          after: 'get-etag',
          all: [
            {
              target: 'request.header',
              name: 'If-None-Match',
              op: 'equals',
              valueFrom: {
                check: 'get-etag',
                target: 'response.header',
                name: 'ETag',
              },
            },
            { target: 'response.status', op: 'equals', value: 304 },
          ],
        },
      ],
    });

    // Multi-match: step 1 mengambil ETag, step 2 memodifikasi produk (ETag berubah),
    // step 3 GET lagi ambil ETag baru, step 4 revalidasi dengan ETag pertama atau terbaru.
    const step1 = makeDummyEntry(
      { method: 'GET', url: '{{base_url}}/v1/products/prod_01', headers: {} },
      { method: 'GET', url: 'https://api.sandbox.massbim.my.id/v1/products/prod_01', headers: {} },
      { status: 200, headers: { ETag: '"etag-v1"' } }
    );
    const step2 = makeDummyEntry(
      { method: 'GET', url: '{{base_url}}/v1/products/prod_01', headers: {} },
      { method: 'GET', url: 'https://api.sandbox.massbim.my.id/v1/products/prod_01', headers: {} },
      { status: 200, headers: { ETag: '"etag-v2"' } }
    );
    const step3 = makeDummyEntry(
      { method: 'GET', url: '{{base_url}}/v1/products/prod_01', headers: { 'If-None-Match': '"etag-v2"' } },
      { method: 'GET', url: 'https://api.sandbox.massbim.my.id/v1/products/prod_01', headers: { 'If-None-Match': '"etag-v2"' } },
      { status: 304, headers: { ETag: '"etag-v2"' }, body: null }
    );

    const results = gradeMission(mission, [step1, step2, step3]);
    expect(results.every((r) => r.pass)).toBe(true);
  });

  it('mempertahankan kelulusan check via OR-retention saat jejak terpotong batas 30 langkah', () => {
    const mission = makeMissionStub({
      itemCode: 'misi-3.5',
      checks: [
        {
          id: 'create-export',
          label: 'Buat job ekspor',
          expected: '202',
          all: [
            { target: 'request.method', op: 'equals', value: 'POST' },
            { target: 'request.path', op: 'equals', value: '/v1/orders/export' },
            { target: 'response.status', op: 'equals', value: 202 },
          ],
        },
        {
          id: 'poll-export',
          label: 'Poll job ekspor',
          expected: '200 ready',
          after: 'create-export',
          all: [
            { target: 'request.method', op: 'equals', value: 'GET' },
            { target: 'request.path', op: 'contains', value: '/v1/exports/' },
            { target: 'response.status', op: 'equals', value: 200 },
          ],
        },
      ],
    });

    const firstStep = executeStep(
      { method: 'POST', url: '{{base_url}}/v1/orders/export', headers: {}, body: '' },
      DEFAULT_VARIABLES,
      createInitialVirtualState()
    );
    const prevResults: AssertionResult[] = gradeMission(mission, [firstStep.entry]);
    expect(prevResults[0].pass).toBe(true);
    expect(prevResults[1].pass).toBe(false);

    // Simulasikan step 1 terpotong dari array 30 langkah terbaru, diganti 30 request GET /v1/products
    const fillerEntries: TrailEntry[] = Array.from({ length: 30 }, () =>
      executeStep(
        { method: 'GET', url: '{{base_url}}/v1/products', headers: {}, body: '' },
        DEFAULT_VARIABLES,
        firstStep.nextState
      ).entry
    );

    const afterRetention = gradeMission(mission, fillerEntries, prevResults);
    expect(afterRetention[0].pass).toBe(true);
    expect(afterRetention[1].pass).toBe(false);
    expect(afterRetention[1].waitingFor).toBeUndefined();
  });
});

describe('grader: nextKeyStep', () => {
  it('menghitung prefix langkah key berikutnya dan mendukung placeholder path {{job_id}}', () => {
    const mission = makeMissionStub({
      itemCode: 'misi-3.5',
      key: [
        { method: 'POST', url: '{{base_url}}/v1/orders/export', headers: {}, body: '' },
        { method: 'GET', url: '{{base_url}}/v1/exports/{{job_id}}', headers: {}, body: '' },
      ],
    });

    expect(nextKeyStep(mission, [])).toMatchObject({ stepNumber: 1, totalSteps: 2 });

    // Langkah salah tidak memajukan prefix
    const wrongTrail = runSteps([
      { method: 'GET', url: '{{base_url}}/v1/products', headers: {}, body: '' },
    ]);
    expect(nextKeyStep(mission, wrongTrail)).toMatchObject({ stepNumber: 1, totalSteps: 2 });

    // Setelah POST /v1/orders/export, langkah berikutnya adalah langkah 2
    const afterPostTrail = runSteps([
      { method: 'GET', url: '{{base_url}}/v1/products', headers: {}, body: '' },
      { method: 'POST', url: '{{base_url}}/v1/orders/export', headers: {}, body: '' },
    ]);
    expect(nextKeyStep(mission, afterPostTrail)).toMatchObject({ stepNumber: 2, totalSteps: 2 });

    // Setelah kedua langkah selesai, mengembalikan langkah terakhir
    const completeTrail = runSteps(mission.key!);
    expect(nextKeyStep(mission, completeTrail)).toMatchObject({
      stepNumber: 2,
      totalSteps: 2,
      step: mission.key![1],
    });
  });

  it('mendukung key dengan langkah berulang identik (mis. 4x GET /v1/payments)', () => {
    const getPayment: LabRequest = {
      method: 'GET',
      url: '{{base_url}}/v1/payments',
      headers: {},
      body: '',
    };
    const mission = makeMissionStub({
      itemCode: 'misi-7.2',
      key: [getPayment, getPayment, getPayment, getPayment],
    });

    const twoSteps = runSteps([getPayment, getPayment]);
    expect(nextKeyStep(mission, twoSteps)).toMatchObject({ stepNumber: 3, totalSteps: 4 });
  });
});
