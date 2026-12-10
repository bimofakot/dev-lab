import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearMissionTrail,
  executeStep,
  loadMissionTrail,
  MAX_TRAIL_LENGTH,
  saveMissionTrail,
} from '../src/engine/trail';
import { createInitialVirtualState } from '../src/engine/virtualRouter';
import { DEFAULT_VARIABLES } from '../src/utils/storage';

function createMemorySessionStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe('trail storage (sessionStorage)', () => {
  let mockStorage: Storage;

  beforeEach(() => {
    mockStorage = createMemorySessionStorage();
    vi.stubGlobal('window', { sessionStorage: mockStorage });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('menyimpan, memulihkan, dan menghapus jejak langkah per itemCode', () => {
    const step = executeStep(
      { method: 'GET', url: '{{base_url}}/v1/products', headers: {}, body: '' },
      DEFAULT_VARIABLES,
      createInitialVirtualState()
    );

    saveMissionTrail('misi-2.1', {
      trail: [step.entry],
      results: [{ id: 'status-200', label: '200 OK', pass: true }],
      virtualState: step.nextState,
    });

    const loaded = loadMissionTrail('misi-2.1');
    expect(loaded).not.toBeNull();
    expect(loaded?.trail).toHaveLength(1);
    expect(loaded?.results[0].pass).toBe(true);
    expect(loaded?.virtualState.products.length).toBeGreaterThan(0);

    // Misi lain tidak ikut terisi
    expect(loadMissionTrail('misi-2.2')).toBeNull();

    clearMissionTrail('misi-2.1');
    expect(loadMissionTrail('misi-2.1')).toBeNull();
  });

  it('memotong jejak ke MAX_TRAIL_LENGTH (30) saat menyimpan', () => {
    const baseStep = executeStep(
      { method: 'GET', url: '{{base_url}}/v1/products', headers: {}, body: '' },
      DEFAULT_VARIABLES,
      createInitialVirtualState()
    );

    const manyEntries = Array.from({ length: 35 }, () => baseStep.entry);
    saveMissionTrail('misi-7.2', {
      trail: manyEntries,
      results: [],
      virtualState: baseStep.nextState,
    });

    const loaded = loadMissionTrail('misi-7.2');
    expect(loaded?.trail).toHaveLength(MAX_TRAIL_LENGTH);
  });

  it('mengabaikan JSON rusak atau bentuk payload yang tidak valid', () => {
    mockStorage.setItem('massbim_lab_trail_v1:misi-rusak', '{bukan json');
    expect(loadMissionTrail('misi-rusak')).toBeNull();

    mockStorage.setItem(
      'massbim_lab_trail_v1:misi-salah-bentuk',
      JSON.stringify({ trail: 'bukan-array', results: [], virtualState: {} })
    );
    expect(loadMissionTrail('misi-salah-bentuk')).toBeNull();
  });

  it('membersihkan kunci berbahaya (__proto__, constructor, prototype) dari payload tersimpan', () => {
    const step = executeStep(
      { method: 'GET', url: '{{base_url}}/v1/products', headers: {}, body: '' },
      DEFAULT_VARIABLES,
      createInitialVirtualState()
    );

    const payloadJson = JSON.stringify({
      trail: [step.entry],
      results: [{ id: 'c1', label: 'ok', pass: true }],
      virtualState: step.nextState,
    });
    // Sisipkan kunci constructor & prototype di dalam body respons tersimpan
    const pollutedJson = payloadJson.replace(
      '"object":"list"',
      '"object":"list","constructor":{"hack":true},"prototype":{"evil":1}'
    );

    mockStorage.setItem('massbim_lab_trail_v1:misi-proto', pollutedJson);
    const loaded = loadMissionTrail('misi-proto');
    expect(loaded).not.toBeNull();

    const restoredBody = loaded?.trail[0].response.body as Record<string, unknown>;
    expect(Object.prototype.hasOwnProperty.call(restoredBody, 'constructor')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(restoredBody, 'prototype')).toBe(false);
  });

  it('tetap aman tanpa crash ketika sessionStorage melempar error', () => {
    vi.stubGlobal('window', {
      sessionStorage: {
        getItem() {
          throw new Error('SecurityError');
        },
        setItem() {
          throw new Error('QuotaExceededError');
        },
        removeItem() {
          throw new Error('SecurityError');
        },
      },
    });

    const step = executeStep(
      { method: 'GET', url: '{{base_url}}/v1/products', headers: {}, body: '' },
      DEFAULT_VARIABLES,
      createInitialVirtualState()
    );

    expect(() =>
      saveMissionTrail('misi-2.1', {
        trail: [step.entry],
        results: [],
        virtualState: step.nextState,
      })
    ).not.toThrow();
    expect(loadMissionTrail('misi-2.1')).toBeNull();
    expect(() => clearMissionTrail('misi-2.1')).not.toThrow();
  });
});
