import { describe, expect, it } from 'vitest';
import { TRACK_REST_API_ITEMS } from '../src/data/curriculum';
import { createInitialVirtualState, executeVirtualRequest } from '../src/engine/virtualRouter';
import { DEFAULT_VARIABLES } from '../src/utils/storage';

const missions = TRACK_REST_API_ITEMS.filter((item) => item.type === 'mission');
const missionsWithQuickFill = missions.filter((item) => item.quickFillRequest !== undefined);

describe('Penilaian misi: kondisi awal tidak lulus', () => {
  it.each(missions.map((mission) => [mission.itemCode, mission] as const))(
    '%s: initialRequest tidak meluluskan semua assertions',
    (_itemCode, mission) => {
      expect(mission.assertions.length).toBeGreaterThan(0);

      const { response, nextState } = executeVirtualRequest(
        mission.initialRequest,
        DEFAULT_VARIABLES,
        createInitialVirtualState()
      );

      const results = mission.assertions.map((assertion) => ({
        id: assertion.id,
        label: assertion.label,
        ...assertion.evaluate(mission.initialRequest, response, nextState),
      }));

      const allPass = results.every((result) => result.pass);
      expect(allPass).toBe(false);
    }
  );
});

describe('Penilaian misi: kunci quickFillRequest lulus', () => {
  it.each(missionsWithQuickFill.map((mission) => [mission.itemCode, mission] as const))(
    '%s: quickFillRequest meluluskan semua assertions',
    (_itemCode, mission) => {
      const quickFill = mission.quickFillRequest!;
      const { response, nextState } = executeVirtualRequest(
        quickFill,
        DEFAULT_VARIABLES,
        createInitialVirtualState()
      );

      const results = mission.assertions.map((assertion) => ({
        id: assertion.id,
        label: assertion.label,
        ...assertion.evaluate(quickFill, response, nextState),
      }));

      const failed = results.filter((result) => !result.pass);
      expect(failed, `Assertions gagal untuk ${mission.itemCode}: ${failed.map((f) => f.label).join('; ')}`).toEqual([]);
    }
  );
});
