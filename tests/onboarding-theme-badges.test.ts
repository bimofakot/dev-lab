import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { BADGE_CATALOG } from '../src/data/badges';
import { CHAPTER_SUMMARIES, TRACK_REST_API_ITEMS, getItemsByChapter } from '../src/data/curriculum';
import { KODEPOLIS_CHAPTERS, getKodepolisChapter } from '../src/data/kodepolis';
import { createInitialVirtualState, executeVirtualRequest } from '../src/engine/virtualRouter';
import type { CompletedProgressRecord } from '../src/types/lab';
import {
  DEFAULT_VARIABLES,
  evaluateUnlockedBadges,
  importProgressJson,
  reconcileDailyGoalForToday,
  recordDailyGoalStep,
  resolveTheme,
  setDailyGoalTarget,
} from '../src/utils/storage';

const CHAPTER_ITEM_CODES = CHAPTER_SUMMARIES.map((ch) =>
  getItemsByChapter(ch.chapterNumber).map((item) => item.itemCode)
);

function makeRecord(overrides?: Partial<CompletedProgressRecord>): CompletedProgressRecord {
  return {
    xp: 20,
    completedAt: '2026-12-11T10:00:00.000Z',
    usedQuickFill: false,
    firstTryBonus: false,
    ...overrides,
  };
}

function collectFiles(dir: string, exts: string[]): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

describe('Resolusi tema mengikuti perangkat, CSP-safe init, & kompatibilitas backup', () => {
  it('meresolusi mode system/light/dark secara akurat', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });

  it('menghormati field theme lama pada backup pra-005 tanpa themeMode/dailyGoal/earnedBadges', () => {
    const legacyBackup = JSON.stringify({
      schemaVersion: 3,
      curriculumVersion: '2.0.0',
      theme: 'dark',
      completedItems: {
        'rest-api:bab1-01': { xp: 15, completedAt: '2026-12-10T08:00:00.000Z' },
      },
      requestHistory: [],
      variables: { base_url: 'https://api.sandbox.massbim.my.id' },
    });

    const parsed = importProgressJson(legacyBackup);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.store.theme).toBe('dark');
      expect(parsed.store.themeMode).toBe('dark');
      expect(parsed.store.dailyGoal).toMatchObject({ targetSteps: 1, completedToday: 0 });
      expect(parsed.store.earnedBadges).toEqual({});
    }
  });

  it('menerima backup v3 penuh dengan onboarding, dailyGoal, themeMode, dan earnedBadges', () => {
    const backup = JSON.stringify({
      schemaVersion: 3,
      curriculumVersion: '2.0.0',
      theme: 'dark',
      themeMode: 'system',
      completedItems: {},
      onboarding: { experience: 'beginner', introCompletedAt: '2026-12-11T09:00:00.000Z' },
      dailyGoal: { targetSteps: 3, dateKey: '2026-12-11', completedToday: 2 },
      earnedBadges: { 'first-step': { earnedAt: '2026-12-11T09:05:00.000Z' } },
      requestHistory: [],
      variables: {},
    });

    const parsed = importProgressJson(backup);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.store.themeMode).toBe('system');
      expect(parsed.store.onboarding?.experience).toBe('beginner');
      expect(parsed.store.dailyGoal).toMatchObject({
        targetSteps: 3,
        dateKey: '2026-12-11',
        completedToday: 2,
      });
      expect(parsed.store.earnedBadges?.['first-step']).toBeDefined();
    }
  });

  it('memuat skrip anti-FOUC eksternal /theme-init.js tanpa inline JavaScript di index.html', () => {
    const rootDir = path.resolve(__dirname, '..');
    const themeInitJs = fs.readFileSync(path.join(rootDir, 'public/theme-init.js'), 'utf-8');
    const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf-8');

    expect(themeInitJs).toContain('massbim_lab_v3');
    expect(themeInitJs).toContain('prefers-color-scheme: dark');
    expect(indexHtml).toContain('<script src="/theme-init.js"></script>');

    // Pastikan tidak ada tag <script> inline yang mengeksekusi JS (kecuali JSON-LD terstruktur)
    const scriptTags = [...indexHtml.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
    for (const [, attrs, inner] of scriptTags) {
      const hasSrc = /\bsrc\s*=/.test(attrs);
      const isJsonLd = /application\/ld\+json/i.test(attrs);
      expect(hasSrc || isJsonLd || inner.trim() === '').toBe(true);
    }
  });
});

describe('Target harian opsional 3 tingkat (1 / 2 / 3 langkah)', () => {
  it('menyimpan target pilihan 1/2/3, menambah hitungan hari ini, dan reset saat berganti hari lokal', () => {
    const g1 = setDailyGoalTarget(undefined, 2, '2026-12-11');
    expect(g1).toEqual({ targetSteps: 2, dateKey: '2026-12-11', completedToday: 0 });

    const step1 = recordDailyGoalStep(g1, '2026-12-11');
    const step2 = recordDailyGoalStep(step1, '2026-12-11');
    expect(step2).toEqual({ targetSteps: 2, dateKey: '2026-12-11', completedToday: 2 });

    // Ubah target di hari yang sama tetap menjaga completedToday
    const switched = setDailyGoalTarget(step2, 3, '2026-12-11');
    expect(switched).toEqual({ targetSteps: 3, dateKey: '2026-12-11', completedToday: 2 });

    // Pergantian hari lokal mengembalikan completedToday ke 0 dengan target tetap 3
    const nextDay = reconcileDailyGoalForToday(switched, '2026-12-12');
    expect(nextDay).toEqual({ targetSteps: 3, dateKey: '2026-12-12', completedToday: 0 });
  });
});

describe('Katalog 10 lencana kemahiran/temuan & evaluasi monotonik', () => {
  it('memiliki tepat 10 lencana unik mencakup tema kemahiran dan temuan', () => {
    expect(BADGE_CATALOG).toHaveLength(10);
    const ids = new Set(BADGE_CATALOG.map((b) => b.id));
    expect(ids.size).toBe(10);
    expect(BADGE_CATALOG.filter((b) => b.category === 'kemahiran').length).toBeGreaterThan(0);
    expect(BADGE_CATALOG.filter((b) => b.category === 'temuan').length).toBeGreaterThan(0);
  });

  it('membuka seluruh 10 lencana secara deterministik sesuai syarat masing-masing', () => {
    // 1. Langkah pertama + presisi + mandiri
    const partialCompleted: Record<string, CompletedProgressRecord> = {};
    const firstTenItems = TRACK_REST_API_ITEMS.slice(0, 10);
    firstTenItems.forEach((item, idx) => {
      partialCompleted[`rest-api:${item.itemCode}`] = makeRecord({
        firstTryBonus: idx < 5,
        usedQuickFill: false,
      });
    });

    const firstEval = evaluateUnlockedBadges({
      completedItems: partialCompleted,
      streak: { currentStreak: 3, longestStreak: 3, lastActiveDate: '2026-12-11', freezesRemaining: 2 },
      chapterItemCodes: CHAPTER_ITEM_CODES,
      nowIso: '2026-12-11T10:00:00.000Z',
    });

    expect(firstEval.newlyUnlockedIds).toContain('first-step');
    expect(firstEval.newlyUnlockedIds).toContain('gatekeeper');
    expect(firstEval.newlyUnlockedIds).toContain('precision-shot');
    expect(firstEval.newlyUnlockedIds).toContain('steady-flame');
    expect(firstEval.newlyUnlockedIds).toContain('independent-builder');
    expect(firstEval.newlyUnlockedIds).not.toContain('incident-conqueror');

    // 2. Selesaikan seluruh 33 langkah -> seluruh lencana kemahiran & temuan terbuka (10/10)
    const fullCompleted: Record<string, CompletedProgressRecord> = {};
    TRACK_REST_API_ITEMS.forEach((item, idx) => {
      fullCompleted[`rest-api:${item.itemCode}`] = makeRecord({
        firstTryBonus: idx < 6,
        usedQuickFill: false,
      });
    });

    const fullEval = evaluateUnlockedBadges({
      completedItems: fullCompleted,
      streak: { currentStreak: 4, longestStreak: 4, lastActiveDate: '2026-12-11', freezesRemaining: 2 },
      chapterItemCodes: CHAPTER_ITEM_CODES,
      existingEarnedBadges: firstEval.earnedBadges,
      nowIso: '2026-12-11T11:00:00.000Z',
    });

    expect(Object.keys(fullEval.earnedBadges)).toHaveLength(10);
    for (const badge of BADGE_CATALOG) {
      expect(fullEval.earnedBadges[badge.id]).toBeDefined();
    }
    // Waktu earnedAt sebelumnya tetap terjaga (monotonik)
    expect(fullEval.earnedBadges['first-step'].earnedAt).toBe('2026-12-11T10:00:00.000Z');
    expect(fullEval.newlyUnlockedIds).toContain('crud-crafter');
    expect(fullEval.newlyUnlockedIds).toContain('auth-knight');
    expect(fullEval.newlyUnlockedIds).toContain('owasp-hunter');
    expect(fullEval.newlyUnlockedIds).toContain('reliability-guard');
    expect(fullEval.newlyUnlockedIds).toContain('incident-conqueror');

    // 3. Monotonik: tidak pernah menghapus lencana yang sudah pernah terbuka
    const retainedEval = evaluateUnlockedBadges({
      completedItems: {},
      streak: { currentStreak: 0, longestStreak: 0, lastActiveDate: null, freezesRemaining: 2 },
      chapterItemCodes: CHAPTER_ITEM_CODES,
      existingEarnedBadges: fullEval.earnedBadges,
      nowIso: '2026-12-12T00:00:00.000Z',
    });
    expect(Object.keys(retainedEval.earnedBadges)).toHaveLength(10);
    expect(retainedEval.newlyUnlockedIds).toHaveLength(0);
  });

  it('tidak menghitung langkah ber-Isi Contoh untuk lencana Mandiri Tanpa Contekan', () => {
    const quickFillOnly: Record<string, CompletedProgressRecord> = {};
    TRACK_REST_API_ITEMS.slice(0, 12).forEach((item) => {
      quickFillOnly[`rest-api:${item.itemCode}`] = makeRecord({ usedQuickFill: true });
    });

    const evalRes = evaluateUnlockedBadges({
      completedItems: quickFillOnly,
      chapterItemCodes: CHAPTER_ITEM_CODES,
    });
    expect(evalRes.earnedBadges['independent-builder']).toBeUndefined();
  });
});

describe('Dunia Kodepolis, HeroFlowSimulator VirtualRouter, & zero-"Anda"', () => {
  it('menyediakan tepat 8 kawasan Kodepolis dengan penjaga suasana & pengantar Ping', () => {
    expect(KODEPOLIS_CHAPTERS).toHaveLength(8);
    expect(getKodepolisChapter(1)?.regionName).toBe('Gerbang Kodepolis');
    expect(getKodepolisChapter(8)?.guardianName).toBe('Raja Insiden');
    for (let ch = 1; ch <= 8; ch += 1) {
      const entry = getKodepolisChapter(ch);
      expect(entry).toBeDefined();
      expect(entry?.regionName.length).toBeGreaterThan(3);
      expect(entry?.guardianName.length).toBeGreaterThan(3);
      expect(entry?.pingIntro.length).toBeGreaterThan(10);
    }
  });

  it('menjalankan seluruh skenario HeroFlowSimulator secara lokal lewat executeVirtualRequest', () => {
    const state = createInitialVirtualState();

    const ok200 = executeVirtualRequest(
      { method: 'GET', url: '{{base_url}}/v1/products?city=jakarta', headers: {}, body: '' },
      DEFAULT_VARIABLES,
      state
    );
    expect(ok200.response.status).toBe(200);

    const err401 = executeVirtualRequest(
      { method: 'GET', url: '{{base_url}}/v1/orders', headers: {}, body: '' },
      DEFAULT_VARIABLES,
      state
    );
    expect(err401.response.status).toBe(401);

    const okAuth = executeVirtualRequest(
      {
        method: 'GET',
        url: '{{base_url}}/v1/orders',
        headers: { Authorization: 'Bearer ms_tok_kasir_active' },
        body: '',
      },
      DEFAULT_VARIABLES,
      state
    );
    expect(okAuth.response.status).toBe(200);

    const err422 = executeVirtualRequest(
      {
        method: 'POST',
        url: '{{base_url}}/v1/appointments',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient_name: 'Raka Pratama',
          clinic: 'Poli Umum',
          scheduled_at: '12-12-2026',
        }),
      },
      DEFAULT_VARIABLES,
      state
    );
    expect(err422.response.status).toBe(422);

    const limit429 = executeVirtualRequest(
      { method: 'GET', url: '{{base_url}}/v1/payments', headers: {}, body: '' },
      DEFAULT_VARIABLES,
      { ...state, rateLimitCounter: 3 }
    );
    expect(limit429.response.status).toBe(429);
    expect(limit429.response.headers['Retry-After']).toBe('15');
  });

  it('bebas kata sapaan formal "Anda" di seluruh file UI, kurikulum, blog, router, dan 27 misi JSON', () => {
    const rootDir = path.resolve(__dirname, '..');
    const srcFiles = collectFiles(path.join(rootDir, 'src'), ['.ts', '.tsx']);
    const missionFiles = collectFiles(path.join(rootDir, 'content/rest-api/missions'), ['.json']);

    const violations: string[] = [];
    for (const filePath of [...srcFiles, ...missionFiles]) {
      const content = fs.readFileSync(filePath, 'utf-8');
      if (/\bAnda\b/.test(content)) {
        violations.push(path.relative(rootDir, filePath));
      }
    }

    expect(violations).toEqual([]);
  });
});
