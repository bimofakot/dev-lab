import { describe, expect, it, vi } from 'vitest';
import {
  executeStep,
  loadMissionTrail,
  saveMissionTrail,
} from '../src/engine/trail';
import {
  createInitialVirtualState,
  executeVirtualRequest,
} from '../src/engine/virtualRouter';
import { DEFAULT_VARIABLES } from '../src/utils/storage';

function makeWebhookHeaders(overrides: Record<string, string> = {}): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    'X-Signature-256': 'sha256=9a4f7c2e1b80d3a55f6e2c1b9d8a7f04',
    'X-Webhook-Timestamp': '1765180800',
    ...overrides,
  };
}

describe('VirtualRouter fitur 003: POST /v1/orders/:id/cancel', () => {
  it('mengembalikan 404 RFC 9457 saat ID pesanan tidak ditemukan', () => {
    const state = createInitialVirtualState();
    const res = executeVirtualRequest(
      {
        method: 'POST',
        url: '{{base_url}}/v1/orders/ord_999/cancel',
        headers: {},
        body: '',
      },
      DEFAULT_VARIABLES,
      state
    );

    expect(res.response.status).toBe(404);
    expect(res.response.headers['Content-Type']).toBe('application/problem+json');
    expect((res.response.body as { code: string }).code).toBe('ORDER_NOT_FOUND');
    expect(res.nextState).toBe(state);
  });

  it('mengembalikan 409 Conflict (ORDER_ALREADY_PAID) untuk pesanan berstatus paid', () => {
    const state = createInitialVirtualState();
    const res = executeVirtualRequest(
      {
        method: 'POST',
        url: '{{base_url}}/v1/orders/ord_101/cancel',
        headers: {},
        body: '',
      },
      DEFAULT_VARIABLES,
      state
    );

    expect(res.response.status).toBe(409);
    expect(res.response.statusText).toBe('Conflict');
    expect(res.response.headers['Content-Type']).toBe('application/problem+json');
    expect((res.response.body as { code: string }).code).toBe('ORDER_ALREADY_PAID');
    expect(res.nextState.orders.find((o) => o.id === 'ord_101')?.status).toBe('paid');
  });

  it('mengembalikan 409 Conflict (ORDER_ALREADY_SHIPPED) untuk pesanan berstatus shipped', () => {
    const initial = createInitialVirtualState();
    const state = {
      ...initial,
      orders: initial.orders.map((o) =>
        o.id === 'ord_102' ? { ...o, status: 'shipped' as const } : o
      ),
    };

    const res = executeVirtualRequest(
      {
        method: 'POST',
        url: '{{base_url}}/v1/orders/ord_102/cancel',
        headers: {},
        body: '',
      },
      DEFAULT_VARIABLES,
      state
    );

    expect(res.response.status).toBe(409);
    expect((res.response.body as { code: string }).code).toBe('ORDER_ALREADY_SHIPPED');
  });

  it('mengembalikan 200 OK saat membatalkan pesanan pending lalu 409 ORDER_ALREADY_CANCELLED pada double-cancel', () => {
    const state = createInitialVirtualState();
    const first = executeVirtualRequest(
      {
        method: 'POST',
        url: '{{base_url}}/v1/orders/ord_102/cancel',
        headers: {},
        body: '',
      },
      DEFAULT_VARIABLES,
      state
    );

    expect(first.response.status).toBe(200);
    const body1 = first.response.body as { data: { id: string; status: string } };
    expect(body1.data.id).toBe('ord_102');
    expect(body1.data.status).toBe('cancelled');
    expect(first.nextState.orders.find((o) => o.id === 'ord_102')?.status).toBe('cancelled');

    const second = executeVirtualRequest(
      {
        method: 'POST',
        url: '{{base_url}}/v1/orders/ord_102/cancel',
        headers: {},
        body: '',
      },
      DEFAULT_VARIABLES,
      first.nextState
    );

    expect(second.response.status).toBe(409);
    expect((second.response.body as { code: string }).code).toBe('ORDER_ALREADY_CANCELLED');
  });
});

describe('VirtualRouter fitur 003: POST /v1/webhooks/qris', () => {
  it('mengembalikan 415 bila Content-Type bukan application/json', () => {
    const res = executeVirtualRequest(
      {
        method: 'POST',
        url: '{{base_url}}/v1/webhooks/qris',
        headers: makeWebhookHeaders({ 'Content-Type': 'text/plain' }),
        body: JSON.stringify({ id: 'evt_qris_701' }),
      },
      DEFAULT_VARIABLES,
      createInitialVirtualState()
    );

    expect(res.response.status).toBe(415);
    expect((res.response.body as { code: string }).code).toBe('UNSUPPORTED_MEDIA_TYPE');
  });

  it('mengembalikan 422 bila field id kosong atau tidak ada', () => {
    const res = executeVirtualRequest(
      {
        method: 'POST',
        url: '{{base_url}}/v1/webhooks/qris',
        headers: makeWebhookHeaders(),
        body: JSON.stringify({ type: 'qris.settlement' }),
      },
      DEFAULT_VARIABLES,
      createInitialVirtualState()
    );

    expect(res.response.status).toBe(422);
    expect((res.response.body as { code: string }).code).toBe('MISSING_EVENT_ID');
  });

  it('mengembalikan 401 WEBHOOK_SIGNATURE_INVALID bila signature hilang atau pendek', () => {
    const missingSig = executeVirtualRequest(
      {
        method: 'POST',
        url: '{{base_url}}/v1/webhooks/qris',
        headers: makeWebhookHeaders({ 'X-Signature-256': '' }),
        body: JSON.stringify({ id: 'evt_qris_701' }),
      },
      DEFAULT_VARIABLES,
      createInitialVirtualState()
    );
    expect(missingSig.response.status).toBe(401);
    expect((missingSig.response.body as { code: string }).code).toBe('WEBHOOK_SIGNATURE_INVALID');

    const shortSig = executeVirtualRequest(
      {
        method: 'POST',
        url: '{{base_url}}/v1/webhooks/qris',
        headers: makeWebhookHeaders({ 'X-Signature-256': 'sha256=abc123' }),
        body: JSON.stringify({ id: 'evt_qris_701' }),
      },
      DEFAULT_VARIABLES,
      createInitialVirtualState()
    );
    expect(shortSig.response.status).toBe(401);
    expect((shortSig.response.body as { code: string }).code).toBe('WEBHOOK_SIGNATURE_INVALID');
  });

  it('mengembalikan 401 WEBHOOK_TIMESTAMP_EXPIRED bila timestamp di luar 1765180800 ± 300 atau tidak valid', () => {
    for (const badTs of ['1765170000', '1765180499', '1765181101', 'bukan-angka', '']) {
      const res = executeVirtualRequest(
        {
          method: 'POST',
          url: '{{base_url}}/v1/webhooks/qris',
          headers: makeWebhookHeaders({ 'X-Webhook-Timestamp': badTs }),
          body: JSON.stringify({ id: 'evt_qris_701' }),
        },
        DEFAULT_VARIABLES,
        createInitialVirtualState()
      );
      expect(res.response.status).toBe(401);
      expect((res.response.body as { code: string }).code).toBe('WEBHOOK_TIMESTAMP_EXPIRED');
    }
  });

  it('menerima batas jendela ±300 detik serta membedakan event fresh vs duplikat secara idempoten', () => {
    const state0 = createInitialVirtualState();

    const first = executeVirtualRequest(
      {
        method: 'POST',
        url: '{{base_url}}/v1/webhooks/qris',
        headers: makeWebhookHeaders({ 'X-Webhook-Timestamp': '1765180500' }),
        body: JSON.stringify({ id: 'evt_qris_701', type: 'qris.settlement' }),
      },
      DEFAULT_VARIABLES,
      state0
    );

    expect(first.response.status).toBe(200);
    expect(first.response.body).toMatchObject({
      verified: true,
      event_id: 'evt_qris_701',
      type: 'qris.settlement',
      processed: true,
      duplicate: false,
    });
    expect(first.nextState.processedWebhookIds).toEqual(['evt_qris_701']);

    const duplicate = executeVirtualRequest(
      {
        method: 'POST',
        url: '{{base_url}}/v1/webhooks/qris',
        headers: makeWebhookHeaders({ 'X-Webhook-Timestamp': '1765181100' }),
        body: JSON.stringify({ id: 'evt_qris_701', type: 'qris.settlement' }),
      },
      DEFAULT_VARIABLES,
      first.nextState
    );

    expect(duplicate.response.status).toBe(200);
    expect(duplicate.response.body).toMatchObject({
      verified: true,
      event_id: 'evt_qris_701',
      processed: true,
      duplicate: true,
    });
    expect(duplicate.nextState.processedWebhookIds).toEqual(['evt_qris_701']);

    const anotherEvent = executeVirtualRequest(
      {
        method: 'POST',
        url: '{{base_url}}/v1/webhooks/qris',
        headers: makeWebhookHeaders(),
        body: JSON.stringify({ id: 'evt_qris_702' }),
      },
      DEFAULT_VARIABLES,
      duplicate.nextState
    );

    expect(anotherEvent.response.status).toBe(200);
    expect(anotherEvent.response.body).toMatchObject({
      verified: true,
      event_id: 'evt_qris_702',
      processed: true,
      duplicate: false,
    });
    expect(anotherEvent.nextState.processedWebhookIds).toEqual(['evt_qris_701', 'evt_qris_702']);
  });
});

describe('trail storage kompatibilitas VirtualState fitur 003', () => {
  it('mempertahankan processedWebhookIds dan status cancelled saat simpan/pulih sessionStorage', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('window', {
      sessionStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
        removeItem: (k: string) => {
          store.delete(k);
        },
      },
    });

    try {
      const cancelStep = executeStep(
        {
          method: 'POST',
          url: '{{base_url}}/v1/orders/ord_102/cancel',
          headers: {},
          body: '',
        },
        DEFAULT_VARIABLES,
        createInitialVirtualState()
      );
      const webhookStep = executeStep(
        {
          method: 'POST',
          url: '{{base_url}}/v1/webhooks/qris',
          headers: makeWebhookHeaders(),
          body: JSON.stringify({ id: 'evt_qris_701' }),
        },
        DEFAULT_VARIABLES,
        cancelStep.nextState
      );

      saveMissionTrail('misi-7.4', {
        trail: [cancelStep.entry, webhookStep.entry],
        results: [],
        virtualState: webhookStep.nextState,
      });

      const loaded = loadMissionTrail('misi-7.4');
      expect(loaded).not.toBeNull();
      expect(loaded?.virtualState.processedWebhookIds).toEqual(['evt_qris_701']);
      expect(
        loaded?.virtualState.orders.find((o) => o.id === 'ord_102')?.status
      ).toBe('cancelled');
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
