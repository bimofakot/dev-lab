import { z } from 'zod';
import type { BadgeId } from '../data/badges';
import type {
  CompletedProgressRecord,
  DailyGoalState,
  DailyGoalTarget,
  DailyStreakState,
  EarnedBadgeRecord,
  ProgressStoreV3,
  RequestHistoryEntry,
  ThemeMode,
  TrackRankInfo,
} from '../types/lab';

export const STORAGE_KEY = 'massbim_lab_v3';
export const CURRICULUM_VERSION = '2.0.0';
export const MAX_STREAK_FREEZES = 2;
const MAX_HISTORY_ENTRIES = 25;
const MAX_BODY_PREVIEW_BYTES = 25 * 1024;
const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export const DEPRECATED_ITEM_ALIASES: Record<string, string> = {
  'rest-api:foundation-01': 'rest-api:bab1-01',
  'rest-api:foundation-02': 'rest-api:bab1-03',
  'rest-api:foundation-03': 'rest-api:bab1-05',
  'rest-api:mission-1.1': 'rest-api:misi-2.1',
  'rest-api:mission-1.2': 'rest-api:misi-2.2',
  'rest-api:mission-6.3': 'rest-api:misi-8.1',
};

const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const CompletedProgressRecordSchema = z.object({
  xp: z.number().int().min(0).max(1000),
  completedAt: z.string(),
  usedQuickFill: z.boolean().optional(),
  firstTryBonus: z.boolean().optional(),
  baseXpAwarded: z.number().int().min(0).max(1000).optional(),
});

const DailyStreakSchema = z.object({
  currentStreak: z.number().int().min(0),
  longestStreak: z.number().int().min(0),
  lastActiveDate: z.string().regex(DATE_KEY_REGEX).nullable(),
  freezesRemaining: z.number().int().min(0).max(MAX_STREAK_FREEZES),
  freezeUsedDates: z.array(z.string().regex(DATE_KEY_REGEX)).max(14).optional(),
});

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

const OnboardingSchema = z.object({
  experience: z.enum(['beginner', 'experienced']).optional(),
  introCompletedAt: z.string().optional(),
});

const DailyGoalSchema = z.object({
  targetSteps: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  dateKey: z.string().regex(DATE_KEY_REGEX).nullable(),
  completedToday: z.number().int().min(0),
});

const EarnedBadgeSchema = z.object({
  earnedAt: z.string(),
});

export const ProgressStoreV3Schema = z.object({
  schemaVersion: z.literal(3),
  curriculumVersion: z.string(),
  theme: z.enum(['light', 'dark']),
  themeMode: z.enum(['system', 'light', 'dark']).optional(),
  completedItems: z.record(z.string(), CompletedProgressRecordSchema),
  placementResult: z
    .object({
      score: z.number().int().min(0),
      total: z.number().int().min(1),
      recommendedChapter: z.number().int().min(1).max(8),
      completedAt: z.string(),
    })
    .optional(),
  onboarding: OnboardingSchema.optional(),
  dailyGoal: DailyGoalSchema.optional(),
  earnedBadges: z.record(z.string(), EarnedBadgeSchema).optional(),
  requestHistory: z.array(RequestHistoryEntrySchema).max(MAX_HISTORY_ENTRIES),
  variables: z.record(z.string(), z.string()),
  trackRanks: z.record(z.string(), z.number().int().min(0).max(10)).optional(),
  streak: DailyStreakSchema.optional(),
});

export const DEFAULT_VARIABLES: Record<string, string> = {
  base_url: 'https://api.sandbox.massbim.my.id',
  api_key: 'ms_pub_ongkir_2026',
  token: '',
  refresh_token: '',
  job_id: '',
};

export function createDefaultStreakState(): DailyStreakState {
  return {
    currentStreak: 0,
    longestStreak: 0,
    lastActiveDate: null,
    freezesRemaining: MAX_STREAK_FREEZES,
    freezeUsedDates: [],
  };
}

export function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function resolveTheme(mode: ThemeMode, prefersDark: boolean): 'light' | 'dark' {
  if (mode === 'dark') return 'dark';
  if (mode === 'light') return 'light';
  return prefersDark ? 'dark' : 'light';
}

export function createDefaultDailyGoalState(): DailyGoalState {
  return {
    targetSteps: 1,
    dateKey: null,
    completedToday: 0,
  };
}

export function createDefaultProgressStore(): ProgressStoreV3 {
  const defaultMode: ThemeMode = 'system';
  return {
    schemaVersion: 3,
    curriculumVersion: CURRICULUM_VERSION,
    theme: resolveTheme(defaultMode, getSystemPrefersDark()),
    themeMode: defaultMode,
    completedItems: {},
    onboarding: {},
    dailyGoal: createDefaultDailyGoalState(),
    earnedBadges: {},
    requestHistory: [],
    variables: { ...DEFAULT_VARIABLES },
    trackRanks: { 'rest-api': 0 },
    streak: createDefaultStreakState(),
  };
}

export function resolveItemKey(rawKey: string): string {
  return DEPRECATED_ITEM_ALIASES[rawKey] ?? rawKey;
}

function sanitizeStringRecord<T>(record: Record<string, T> | undefined): Record<string, T> {
  const safe: Record<string, T> = {};
  if (!record) return safe;
  for (const [k, v] of Object.entries(record)) {
    if (!UNSAFE_KEYS.has(k)) {
      safe[k] = v;
    }
  }
  return safe;
}

function normalizeStore(data: z.infer<typeof ProgressStoreV3Schema>): ProgressStoreV3 {
  const normalizedItems: Record<string, CompletedProgressRecord> = {};
  for (const [k, v] of Object.entries(data.completedItems)) {
    if (UNSAFE_KEYS.has(k)) continue;
    normalizedItems[resolveItemKey(k)] = v;
  }

  const safeVars = sanitizeStringRecord(data.variables);
  const safeTrackRanks = sanitizeStringRecord(data.trackRanks);
  const safeEarnedBadges = sanitizeStringRecord(data.earnedBadges);
  const resolvedThemeMode: ThemeMode = data.themeMode ?? data.theme;
  const resolvedTheme: 'light' | 'dark' = data.themeMode
    ? resolveTheme(data.themeMode, getSystemPrefersDark())
    : data.theme;

  return {
    ...data,
    theme: resolvedTheme,
    themeMode: resolvedThemeMode,
    completedItems: normalizedItems,
    onboarding: data.onboarding ?? {},
    dailyGoal: data.dailyGoal ?? createDefaultDailyGoalState(),
    earnedBadges: safeEarnedBadges,
    variables: { ...DEFAULT_VARIABLES, ...safeVars },
    trackRanks: { 'rest-api': 0, ...safeTrackRanks },
    streak: data.streak
      ? {
          ...createDefaultStreakState(),
          ...data.streak,
          longestStreak: Math.max(data.streak.longestStreak, data.streak.currentStreak),
        }
      : createDefaultStreakState(),
  };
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
        return normalizeStore(parsed.data);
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
      if (legacy.theme === 'dark' || legacy.theme === 'light') {
        migrated.theme = legacy.theme;
        migrated.themeMode = legacy.theme;
      }
      if (legacy.completedItems && typeof legacy.completedItems === 'object') {
        for (const [k, v] of Object.entries(legacy.completedItems)) {
          if (UNSAFE_KEYS.has(k)) continue;
          const normalizedKey = resolveItemKey(k.includes(':') ? k : `rest-api:${k}`);
          migrated.completedItems[normalizedKey] = {
            xp: typeof v?.xp === 'number' ? v.xp : 10,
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
    return {
      ok: true,
      store: normalizeStore(result.data),
    };
  } catch {
    return { ok: false, error: 'File JSON tidak dapat dibaca atau rusak.' };
  }
}

// ==================== XP (10/20/30, BONUS +5, ISI CONTOH) ====================

export interface AwardXpCalculation {
  xp: number;
  firstTryBonus: boolean;
  usedQuickFill: boolean;
  baseXpAwarded: number;
}

export function calculateAwardedXp({
  baseXp,
  isFirstTry,
  usedQuickFill,
}: {
  baseXp: number;
  isFirstTry: boolean;
  usedQuickFill: boolean;
}): AwardXpCalculation {
  const safeBase = Math.max(0, Math.round(baseXp));
  if (usedQuickFill) {
    return {
      xp: Math.floor(safeBase / 2),
      firstTryBonus: false,
      usedQuickFill: true,
      baseXpAwarded: safeBase,
    };
  }
  if (isFirstTry) {
    return {
      xp: safeBase + 5,
      firstTryBonus: true,
      usedQuickFill: false,
      baseXpAwarded: safeBase,
    };
  }
  return {
    xp: safeBase,
    firstTryBonus: false,
    usedQuickFill: false,
    baseXpAwarded: safeBase,
  };
}

export interface CompletionAwardResult {
  nextCompletedItems: Record<string, CompletedProgressRecord>;
  addedXp: number;
  awardedXp: number;
  upgradedFromQuickFill: boolean;
  firstTryBonus: boolean;
  usedQuickFill: boolean;
  alreadyCompleted: boolean;
}

export function applyItemCompletion(
  completedItems: Record<string, CompletedProgressRecord>,
  rawItemCode: string,
  baseXp: number,
  options?: {
    isFirstTry?: boolean;
    usedQuickFill?: boolean;
    completedAt?: string;
  }
): CompletionAwardResult {
  const prefixed = rawItemCode.includes(':') ? rawItemCode : `rest-api:${rawItemCode}`;
  const key = resolveItemKey(prefixed);
  const isFirstTry = options?.isFirstTry ?? false;
  const usedQuickFill = options?.usedQuickFill ?? false;
  const completedAt = options?.completedAt ?? new Date().toISOString();
  const existing = completedItems[key];

  if (!existing) {
    const calc = calculateAwardedXp({ baseXp, isFirstTry, usedQuickFill });
    return {
      nextCompletedItems: {
        ...completedItems,
        [key]: {
          xp: calc.xp,
          completedAt,
          usedQuickFill: calc.usedQuickFill,
          firstTryBonus: calc.firstTryBonus,
          baseXpAwarded: calc.baseXpAwarded,
        },
      },
      addedXp: calc.xp,
      awardedXp: calc.xp,
      upgradedFromQuickFill: false,
      firstTryBonus: calc.firstTryBonus,
      usedQuickFill: calc.usedQuickFill,
      alreadyCompleted: false,
    };
  }

  // Upgrade satu kali bila sebelumnya memakai Isi Contoh dan kini diulang mandiri
  if (existing.usedQuickFill === true && !usedQuickFill) {
    const targetFullBase = Math.max(existing.xp, Math.max(0, Math.round(baseXp)));
    const addedXp = Math.max(0, targetFullBase - existing.xp);
    return {
      nextCompletedItems: {
        ...completedItems,
        [key]: {
          ...existing,
          xp: targetFullBase,
          completedAt,
          usedQuickFill: false,
          firstTryBonus: existing.firstTryBonus ?? false,
          baseXpAwarded: Math.max(existing.baseXpAwarded ?? 0, Math.max(0, Math.round(baseXp))),
        },
      },
      addedXp,
      awardedXp: targetFullBase,
      upgradedFromQuickFill: true,
      firstTryBonus: false,
      usedQuickFill: false,
      alreadyCompleted: true,
    };
  }

  return {
    nextCompletedItems: completedItems,
    addedXp: 0,
    awardedXp: existing.xp,
    upgradedFromQuickFill: false,
    firstTryBonus: false,
    usedQuickFill,
    alreadyCompleted: true,
  };
}

// ==================== PANGKAT KEMAJUAN PER MATERI ====================

export const TRACK_RANK_TIERS = [
  { tier: 0, title: 'Pendatang', minCompletedChapters: 0 },
  { tier: 1, title: 'Penjelajah', minCompletedChapters: 1 },
  { tier: 2, title: 'Perakit', minCompletedChapters: 3 },
  { tier: 3, title: 'Penguji', minCompletedChapters: 5 },
  { tier: 4, title: 'Penjaga', minCompletedChapters: 7 },
  { tier: 5, title: 'Arsitek', minCompletedChapters: 8 },
] as const;

export function countCompletedChapters(
  completedItems: Record<string, CompletedProgressRecord>,
  chapterItemCodes: string[][]
): number {
  let completedChapters = 0;
  for (const itemCodes of chapterItemCodes) {
    if (itemCodes.length === 0) continue;
    const allDone = itemCodes.every((code) => {
      const key = resolveItemKey(code.includes(':') ? code : `rest-api:${code}`);
      return Boolean(completedItems[key]);
    });
    if (allDone) completedChapters += 1;
  }
  return completedChapters;
}

export function getTrackRank(
  completedChapters: number,
  totalChapters = 8,
  storedHighestTier = 0
): TrackRankInfo {
  let computedTier = 0;
  for (const rankDef of TRACK_RANK_TIERS) {
    const threshold =
      rankDef.tier === TRACK_RANK_TIERS.length - 1
        ? Math.max(rankDef.minCompletedChapters, totalChapters)
        : rankDef.minCompletedChapters;
    if (completedChapters >= threshold) {
      computedTier = rankDef.tier;
    }
  }

  const maxTier = TRACK_RANK_TIERS.length - 1;
  const effectiveTier = Math.max(0, Math.min(maxTier, Math.max(storedHighestTier, computedTier)));
  const current = TRACK_RANK_TIERS[effectiveTier];
  const next = TRACK_RANK_TIERS[effectiveTier + 1] ?? null;

  return {
    tier: current.tier,
    title: current.title,
    nextTitle: next ? next.title : null,
    completedChapters,
    totalChapters,
  };
}

// ==================== STREAK HARIAN LOKAL & STREAK FREEZE ====================

export function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseDateKeyToUtcDays(dateKey: string): number | null {
  if (!DATE_KEY_REGEX.test(dateKey)) return null;
  const [y, m, d] = dateKey.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

export function shiftLocalDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const utcDate = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const year = utcDate.getUTCFullYear();
  const month = String(utcDate.getUTCMonth() + 1).padStart(2, '0');
  const day = String(utcDate.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function diffLocalDays(fromKey: string, toKey: string): number {
  const fromDays = parseDateKeyToUtcDays(fromKey);
  const toDays = parseDateKeyToUtcDays(toKey);
  if (fromDays === null || toDays === null) return 0;
  return toDays - fromDays;
}

export function reconcileStreakForToday(
  streakInput?: Partial<DailyStreakState>,
  todayKey = getLocalDateKey()
): DailyStreakState {
  const base = createDefaultStreakState();
  const current: DailyStreakState = {
    ...base,
    ...streakInput,
    freezeUsedDates: [...(streakInput?.freezeUsedDates ?? [])],
  };
  current.longestStreak = Math.max(current.longestStreak, current.currentStreak);

  if (!current.lastActiveDate) {
    return current;
  }

  const diff = diffLocalDays(current.lastActiveDate, todayKey);
  if (diff <= 1) {
    return current;
  }

  if (current.currentStreak === 0) {
    return current;
  }

  const missedDays = diff - 1;
  if (missedDays <= current.freezesRemaining) {
    const newUsedDates: string[] = [];
    for (let offset = 1; offset <= missedDays; offset += 1) {
      newUsedDates.push(shiftLocalDateKey(current.lastActiveDate, offset));
    }
    const mergedUsedDates = [...(current.freezeUsedDates ?? []), ...newUsedDates].slice(-14);
    return {
      currentStreak: current.currentStreak,
      longestStreak: current.longestStreak,
      // Jembatani sampai kemarin agar rekonsiliasi ulang di hari ini tidak memotong freeze lagi
      lastActiveDate: shiftLocalDateKey(todayKey, -1),
      freezesRemaining: current.freezesRemaining - missedDays,
      freezeUsedDates: mergedUsedDates,
    };
  }

  return {
    currentStreak: 0,
    longestStreak: current.longestStreak,
    lastActiveDate: null,
    freezesRemaining: current.freezesRemaining,
    freezeUsedDates: current.freezeUsedDates,
  };
}

export function recordDailyStreakActivity(
  streakInput?: Partial<DailyStreakState>,
  todayKey = getLocalDateKey()
): DailyStreakState {
  const reconciled = reconcileStreakForToday(streakInput, todayKey);

  if (reconciled.lastActiveDate === todayKey) {
    return reconciled;
  }

  const isConsecutive =
    reconciled.lastActiveDate !== null &&
    diffLocalDays(reconciled.lastActiveDate, todayKey) === 1 &&
    reconciled.currentStreak > 0;

  const nextStreak = isConsecutive ? reconciled.currentStreak + 1 : 1;
  const bonusFreeze = nextStreak > 0 && nextStreak % 7 === 0 ? 1 : 0;

  return {
    currentStreak: nextStreak,
    longestStreak: Math.max(reconciled.longestStreak, nextStreak),
    lastActiveDate: todayKey,
    freezesRemaining: Math.min(MAX_STREAK_FREEZES, reconciled.freezesRemaining + bonusFreeze),
    freezeUsedDates: reconciled.freezeUsedDates ?? [],
  };
}

// ==================== TARGET HARIAN OPSIONAL 3 TINGKAT ====================

export const DAILY_GOAL_OPTIONS: ReadonlyArray<{
  targetSteps: DailyGoalTarget;
  label: string;
  description: string;
}> = [
  { targetSteps: 1, label: 'Santai', description: '1 langkah/hari' },
  { targetSteps: 2, label: 'Rutin', description: '2 langkah/hari' },
  { targetSteps: 3, label: 'Fokus', description: '3 langkah/hari' },
];

export function reconcileDailyGoalForToday(
  dailyGoalInput?: Partial<DailyGoalState>,
  todayKey = getLocalDateKey()
): DailyGoalState {
  const targetSteps: DailyGoalTarget =
    dailyGoalInput?.targetSteps === 2 || dailyGoalInput?.targetSteps === 3
      ? dailyGoalInput.targetSteps
      : 1;
  const isSameDay = dailyGoalInput?.dateKey === todayKey;
  const completedToday = isSameDay ? Math.max(0, dailyGoalInput?.completedToday ?? 0) : 0;

  return {
    targetSteps,
    dateKey: todayKey,
    completedToday,
  };
}

export function recordDailyGoalStep(
  dailyGoalInput?: Partial<DailyGoalState>,
  todayKey = getLocalDateKey()
): DailyGoalState {
  const reconciled = reconcileDailyGoalForToday(dailyGoalInput, todayKey);
  return {
    ...reconciled,
    completedToday: reconciled.completedToday + 1,
  };
}

export function setDailyGoalTarget(
  dailyGoalInput: Partial<DailyGoalState> | undefined,
  targetSteps: DailyGoalTarget,
  todayKey = getLocalDateKey()
): DailyGoalState {
  const reconciled = reconcileDailyGoalForToday(dailyGoalInput, todayKey);
  return {
    ...reconciled,
    targetSteps,
  };
}

// ==================== EVALUASI MONOTONIK 10 LENCANA ====================

function isChapterCompleted(
  completedItems: Record<string, CompletedProgressRecord>,
  chapterCodes: string[]
): boolean {
  if (chapterCodes.length === 0) return false;
  return chapterCodes.every((code) => {
    const key = resolveItemKey(code.includes(':') ? code : `rest-api:${code}`);
    return Boolean(completedItems[key]);
  });
}

export interface EvaluateBadgesInput {
  completedItems: Record<string, CompletedProgressRecord>;
  streak?: DailyStreakState;
  chapterItemCodes: string[][];
  existingEarnedBadges?: Record<string, EarnedBadgeRecord>;
  nowIso?: string;
}

export interface EvaluateBadgesResult {
  earnedBadges: Record<string, EarnedBadgeRecord>;
  newlyUnlockedIds: BadgeId[];
}

export function evaluateUnlockedBadges({
  completedItems,
  streak,
  chapterItemCodes,
  existingEarnedBadges,
  nowIso = new Date().toISOString(),
}: EvaluateBadgesInput): EvaluateBadgesResult {
  const earnedBadges: Record<string, EarnedBadgeRecord> = {
    ...sanitizeStringRecord(existingEarnedBadges),
  };
  const newlyUnlockedIds: BadgeId[] = [];
  const records = Object.values(completedItems);

  const checks: Array<[BadgeId, boolean]> = [
    ['first-step', records.length >= 1],
    ['gatekeeper', isChapterCompleted(completedItems, chapterItemCodes[0] ?? [])],
    [
      'crud-crafter',
      isChapterCompleted(completedItems, chapterItemCodes[1] ?? []) &&
        isChapterCompleted(completedItems, chapterItemCodes[2] ?? []),
    ],
    [
      'auth-knight',
      isChapterCompleted(completedItems, chapterItemCodes[3] ?? []) &&
        isChapterCompleted(completedItems, chapterItemCodes[4] ?? []),
    ],
    ['reliability-guard', isChapterCompleted(completedItems, chapterItemCodes[6] ?? [])],
    [
      'incident-conqueror',
      chapterItemCodes.length >= 8 &&
        countCompletedChapters(completedItems, chapterItemCodes) >= chapterItemCodes.length,
    ],
    ['owasp-hunter', isChapterCompleted(completedItems, chapterItemCodes[5] ?? [])],
    ['precision-shot', records.filter((rec) => rec.firstTryBonus === true).length >= 5],
    [
      'steady-flame',
      Math.max(streak?.longestStreak ?? 0, streak?.currentStreak ?? 0) >= 3,
    ],
    [
      'independent-builder',
      records.filter((rec) => rec.usedQuickFill !== true).length >= 10,
    ],
  ];

  for (const [badgeId, unlocked] of checks) {
    if (unlocked && !earnedBadges[badgeId]) {
      earnedBadges[badgeId] = { earnedAt: nowIso };
      newlyUnlockedIds.push(badgeId);
    }
  }

  return {
    earnedBadges,
    newlyUnlockedIds,
  };
}


