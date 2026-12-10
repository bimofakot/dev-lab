import { validateMissionDefinition, type MissionDefinition } from './missionSchema';

const rawMissionModules = import.meta.glob<unknown>(
  '/content/rest-api/missions/*.json',
  { eager: true, import: 'default' }
);

function loadMissionsFromJson(): MissionDefinition[] {
  const loaded: MissionDefinition[] = [];

  for (const [filePath, rawModule] of Object.entries(rawMissionModules)) {
    const result = validateMissionDefinition(rawModule);
    if (!result.ok) {
      const rawRecord =
        rawModule !== null && typeof rawModule === 'object'
          ? (rawModule as Record<string, unknown>)
          : null;
      const itemCode =
        typeof rawRecord?.itemCode === 'string' && rawRecord.itemCode.trim()
          ? rawRecord.itemCode
          : filePath;
      console.error(`[missions] Definisi misi tidak valid (${itemCode}): ${result.error}`);
      continue;
    }

    loaded.push(result.data);
  }

  return loaded.sort(
    (a, b) => a.chapterNumber - b.chapterNumber || a.orderInChapter - b.orderInChapter
  );
}

export const MISSIONS_FROM_JSON: MissionDefinition[] = loadMissionsFromJson();
