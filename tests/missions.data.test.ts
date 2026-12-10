import { describe, expect, it } from 'vitest';
import { CHAPTER_SUMMARIES, TRACK_REST_API_ITEMS } from '../src/data/curriculum';
import { DEPRECATED_ITEM_ALIASES } from '../src/utils/storage';
import expectedItemCodes from './fixtures/item-codes.json';

describe('Validasi data misi dan kurikulum', () => {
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
