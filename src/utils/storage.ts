import { z } from 'zod';
import type { ProgressStoreV3, RequestHistoryEntry } from '../types/lab';

export const STORAGE_KEY = 'massbim_lab_v3';
export const CURRICULUM_VERSION = '2.0.0';
const MAX_HISTORY_ENTRIES = 25;
const MAX_BODY_PREVIEW_BYTES = 25 * 1024;

export const DEPRECATED_ITEM_ALIASES: Record<string, string> = {
  'rest-api:foundation-01': 'rest-api:bab1-01',
  'rest-api:foundation-02': 'rest-api:bab1-03',
  'rest-api:foundation-03': 'rest-api:bab1-05',
  'rest-api:mission-1.1': 'rest-api:misi-2.1',
  'rest-api:mission-1.2': 'rest-api:misi-2.2',
  'rest-api:mission-6.3': 'rest-api:misi-8.1',
};

const RequestHistoryEntrySchema = z.object({
  id: z.string(),
  timestamp: z.string(),
  method: z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']),
  url: z.string(),
  status: z.number(),
  latencyMs: z.number(),
  request: z.object({
    method: z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']),
    url: z.string(),
    headers: z.record(z.string(), z.string()),
    body: z.string(),
  }),
  responsePreview: z.string(),
});

export const ProgressStoreV3Schema = z.object({
  schemaVersion: z.literal(3),
  curriculumVersion: z.string(),
  theme: z.enum(['light', 'dark']),
  completedItems: z.record(
    z.string(),
    z.object({
      xp: z.number().int().min(0).max(1000),
      completedAt: z.string(),
    })
  ),
  placementResult: z
    .object({
      score: z.number().int().min(0),
      total: z.number().int().min(1),
      recommendedChapter: z.number().int().min(1).max(8),
      completedAt: z.string(),
    })
    .optional(),
  requestHistory: z.array(RequestHistoryEntrySchema).max(MAX_HISTORY_ENTRIES),
  variables: z.record(z.string(), z.string()),
});

export const DEFAULT_VARIABLES: Record<string, string> = {
  base_url: 'https://api.sandbox.massbim.my.id',
  api_key: 'ms_pub_ongkir_2026',
  token: '',
  refresh_token: '',
  job_id: '',
};

export function createDefaultProgressStore(): ProgressStoreV3 {
  return {
    schemaVersion: 3,
    curriculumVersion: CURRICULUM_VERSION,
    theme: 'light',
    completedItems: {},
    requestHistory: [],
    variables: { ...DEFAULT_VARIABLES },
  };
}

export function resolveItemKey(rawKey: string): string {
  return DEPRECATED_ITEM_ALIASES[rawKey] ?? rawKey;
}

export function loadProgressStore(): ProgressStoreV3 {
  if (typeof window === 'undefined') {
    return createDefaultProgressStore();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = ProgressStoreV3Schema.safeParse(JSON.parse(raw));
      if (parsed.success) {
        return {
          ...parsed.data,
          variables: { ...DEFAULT_VARIABLES, ...parsed.data.variables },
        };
      }
    }

    const legacyRaw =
      window.localStorage.getItem('massbim_lab_v2') ??
      window.localStorage.getItem('massbim_lab_v1');
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as {
        completedItems?: Record<string, { xp?: number; completedAt?: string }>;
        theme?: 'light' | 'dark';
      };
      const migrated = createDefaultProgressStore();
      if (legacy.theme === 'dark') migrated.theme = 'dark';
      if (legacy.completedItems && typeof legacy.completedItems === 'object') {
        for (const [k, v] of Object.entries(legacy.completedItems)) {
          const normalizedKey = resolveItemKey(k.includes(':') ? k : `rest-api:${k}`);
          migrated.completedItems[normalizedKey] = {
            xp: typeof v?.xp === 'number' ? v.xp : 50,
            completedAt: typeof v?.completedAt === 'string' ? v.completedAt : new Date().toISOString(),
          };
        }
      }
      saveProgressStore(migrated);
      return migrated;
    }
  } catch {
    return createDefaultProgressStore();
  }

  return createDefaultProgressStore();
}

export function saveProgressStore(store: ProgressStoreV3): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    const trimmed: ProgressStoreV3 = {
      ...store,
      requestHistory: store.requestHistory.slice(0, 10),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  }
}

export function truncateHistoryBody(text: string): string {
  if (text.length <= MAX_BODY_PREVIEW_BYTES) return text;
  return `${text.slice(0, MAX_BODY_PREVIEW_BYTES)}\n... [dipotong > 25 KB demi efisiensi penyimpanan lokal]`;
}

export function appendRequestHistory(
  current: RequestHistoryEntry[],
  entry: RequestHistoryEntry
): RequestHistoryEntry[] {
  const sanitized: RequestHistoryEntry = {
    ...entry,
    request: {
      ...entry.request,
      body: truncateHistoryBody(entry.request.body),
    },
    responsePreview: truncateHistoryBody(entry.responsePreview),
  };
  return [sanitized, ...current].slice(0, MAX_HISTORY_ENTRIES);
}

export function exportProgressJson(store: ProgressStoreV3): string {
  return JSON.stringify(store, null, 2);
}

export function importProgressJson(raw: string):
  | { ok: true; store: ProgressStoreV3 }
  | { ok: false; error: string } {
  try {
    const parsedJson = JSON.parse(raw) as unknown;
    const result = ProgressStoreV3Schema.safeParse(parsedJson);
    if (!result.success) {
      return {
        ok: false,
        error: 'Struktur file cadangan tidak sesuai skema massbim_lab_v3.',
      };
    }
    const normalizedItems: Record<string, { xp: number; completedAt: string }> = {};
    for (const [k, v] of Object.entries(result.data.completedItems)) {
      normalizedItems[resolveItemKey(k)] = v;
    }
    return {
      ok: true,
      store: {
        ...result.data,
        completedItems: normalizedItems,
        variables: { ...DEFAULT_VARIABLES, ...result.data.variables },
      },
    };
  } catch {
    return { ok: false, error: 'File JSON tidak dapat dibaca atau rusak.' };
  }
}

export function getLearnerRank(totalXp: number): { title: string; nextThreshold: number | null } {
  if (totalXp >= 1600) return { title: 'Principal Architect', nextThreshold: null };
  if (totalXp >= 1100) return { title: 'Reliability Engineer', nextThreshold: 1600 };
  if (totalXp >= 700) return { title: 'Security Specialist', nextThreshold: 1100 };
  if (totalXp >= 350) return { title: 'API Builder', nextThreshold: 700 };
  if (totalXp >= 120) return { title: 'HTTP Navigator', nextThreshold: 350 };
  return { title: 'Novice Explorer', nextThreshold: 120 };
}
