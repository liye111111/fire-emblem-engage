import type { EngageUserLocalState } from '../types/schema';

const STORAGE_KEY = 'fe_engage_state_v1';

export const DEFAULT_STATE: EngageUserLocalState = {
  version: 1,
  includeDlc: true,
  rosterCharacterIds: ['PID_リュール', 'PID_カゲツ', 'PID_アイビー', 'PID_パネトネ'],
  unitPlans: {},
  bagCounts: {},
  collectedBondRingIds: [],
  completedChapterIds: [],
};

export function loadLocalState(): EngageUserLocalState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as Partial<EngageUserLocalState>;
    return {
      version: 1,
      includeDlc: typeof parsed.includeDlc === 'boolean' ? parsed.includeDlc : true,
      rosterCharacterIds: Array.isArray(parsed.rosterCharacterIds)
        ? parsed.rosterCharacterIds
        : DEFAULT_STATE.rosterCharacterIds,
      unitPlans:
        parsed.unitPlans && typeof parsed.unitPlans === 'object' ? parsed.unitPlans : {},
      bagCounts:
        parsed.bagCounts && typeof parsed.bagCounts === 'object' ? parsed.bagCounts : {},
      collectedBondRingIds: Array.isArray(parsed.collectedBondRingIds)
        ? parsed.collectedBondRingIds
        : [],
      completedChapterIds: Array.isArray(parsed.completedChapterIds)
        ? parsed.completedChapterIds
        : [],
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveLocalState(state: EngageUserLocalState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}
