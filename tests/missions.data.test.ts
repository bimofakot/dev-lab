import { describe, expect, it } from 'vitest';
import { CHAPTER_SUMMARIES, TRACK_REST_API_ITEMS } from '../src/data/curriculum';
import { MISSIONS_FROM_JSON } from '../src/data/missions';
import { validateMissionDefinition } from '../src/data/missionSchema';
import { DEPRECATED_ITEM_ALIASES } from '../src/utils/storage';
import expectedItemCodes from './fixtures/item-codes.json';

const rawMissionFiles = import.meta.glob<unknown>(
  '/content/rest-api/missions/*.json',
  { eager: true, import: 'default' }
);

function containsFunctionValue(value: unknown): boolean {
  if (typeof value === 'function') {
    return true;
  }
  if (Array.isArray(value)) {
    return value.some(containsFunctionValue);
  }
  if (value !== null && typeof value === 'object') {
    return Object.values(value).some(containsFunctionValue);
  }
  return false;
}

describe('Validasi data misi dan kurikulum', () => {
  it('tepat 25 file JSON misi tersedia dan seluruhnya lolos MissionDefinitionSchema', () => {
    const entries = Object.entries(rawMissionFiles);
    expect(entries).toHaveLength(25);
    expect(MISSIONS_FROM_JSON).toHaveLength(25);

    for (const [filePath, raw] of entries) {
      const result = validateMissionDefinition(raw);
      expect(result.ok, `Validasi gagal pada ${filePath}: ${result.ok ? '' : result.error}`).toBe(true);

      if (result.ok) {
        const mission = result.data;
        expect(containsFunctionValue(mission.checks)).toBe(false);
        expect(mission.key?.length ?? 0).toBeGreaterThanOrEqual(1);
        expect(mission.shortcuts?.length ?? 0).toBeGreaterThanOrEqual(1);

        const seenIds = new Set<string>();
        for (const check of mission.checks ?? []) {
          expect(seenIds.has(check.id), `Duplikat check id ${check.id} di ${mission.itemCode}`).toBe(false);
          if (check.after !== undefined) {
            expect(seenIds.has(check.after), `after ${check.after} tidak sah di ${mission.itemCode}`).toBe(true);
          }
          for (const cond of check.all) {
            if (cond.valueFrom) {
              expect(
                seenIds.has(cond.valueFrom.check),
                `valueFrom.check ${cond.valueFrom.check} tidak sah di ${mission.itemCode}`
              ).toBe(true);
            }
          }
          seenIds.add(check.id);
        }
      }
    }
  });

  it('setiap itemCode harus unik', () => {
    const codes = TRACK_REST_API_ITEMS.map((item) => item.itemCode);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it('setiap slug harus unik', () => {
    const slugs = TRACK_REST_API_ITEMS.map((item) => item.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('setiap chapterNumber pada item harus ada di CHAPTER_SUMMARIES', () => {
    const validChapters = new Set<number>(CHAPTER_SUMMARIES.map((ch) => ch.chapterNumber));
    for (const item of TRACK_REST_API_ITEMS) {
      expect(validChapters.has(item.chapterNumber), `Bab ${item.chapterNumber} tidak ditemukan untuk ${item.itemCode}`).toBe(true);
    }
  });

  it('setiap kode di fixtures/item-codes.json tetap ada atau dipetakan oleh DEPRECATED_ITEM_ALIASES ke kode yang ada', () => {
    const currentCodes = new Set(TRACK_REST_API_ITEMS.map((item) => item.itemCode));

    for (const code of expectedItemCodes) {
      if (currentCodes.has(code)) {
        continue;
      }

      const aliasTarget =
        DEPRECATED_ITEM_ALIASES[code] ??
        DEPRECATED_ITEM_ALIASES[`rest-api:${code}`];

      expect(aliasTarget, `Kode lama "${code}" hilang dan tidak punya alias di DEPRECATED_ITEM_ALIASES`).toBeDefined();

      const normalizedTarget = aliasTarget!.startsWith('rest-api:')
        ? aliasTarget!.slice('rest-api:'.length)
        : aliasTarget!;

      expect(
        currentCodes.has(normalizedTarget),
        `Alias untuk "${code}" mengarah ke "${normalizedTarget}" yang tidak ada di TRACK_REST_API_ITEMS`
      ).toBe(true);
    }
  });
});
