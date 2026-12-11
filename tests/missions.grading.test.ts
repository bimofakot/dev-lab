import { describe, expect, it } from 'vitest';
import { TRACK_REST_API_ITEMS } from '../src/data/curriculum';
import { gradeMission } from '../src/engine/grader';
import { runSteps } from '../src/engine/trail';

const missions = TRACK_REST_API_ITEMS.filter((item) => item.type === 'mission');

describe('Penilaian seluruh 27 misi berbasis data (runSteps + gradeMission)', () => {
  it('memiliki tepat 27 misi berbasis checks, key, dan shortcuts', () => {
    expect(missions).toHaveLength(27);
    for (const mission of missions) {
      expect(mission.checks?.length ?? 0, `${mission.itemCode} harus punya checks`).toBeGreaterThanOrEqual(1);
      expect(mission.key?.length ?? 0, `${mission.itemCode} harus punya key`).toBeGreaterThanOrEqual(1);
      expect(mission.shortcuts?.length ?? 0, `${mission.itemCode} harus punya shortcuts`).toBeGreaterThanOrEqual(1);
    }
  });

  for (const mission of missions) {
    it(`${mission.itemCode}: kunci lulus semua check`, () => {
      const trail = runSteps(mission.key ?? []);
      const results = gradeMission(mission, trail);
      const failed = results.filter((r) => !r.pass);
      expect(
        failed,
        `Check gagal untuk kunci ${mission.itemCode}: ${failed.map((f) => `${f.id} (${f.actual})`).join('; ')}`
      ).toEqual([]);
    });

    it(`${mission.itemCode}: initialRequest tidak meluluskan semua check`, () => {
      const trail = runSteps([mission.initialRequest]);
      const results = gradeMission(mission, trail);
      expect(results.every((r) => r.pass)).toBe(false);
    });

    for (const shortcut of mission.shortcuts ?? []) {
      it(`${mission.itemCode} — jalan pintas "${shortcut.name}" tidak meluluskan semua check`, () => {
        const trail = runSteps(shortcut.steps);
        const results = gradeMission(mission, trail);
        expect(results.every((r) => r.pass)).toBe(false);
      });
    }
  }
});
