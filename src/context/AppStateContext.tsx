import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { EngageUserLocalState, UnitPlan } from '../types/schema';
import { DEFAULT_STATE, loadLocalState, saveLocalState } from '../lib/storage';

interface AppStateContextValue {
  state: EngageUserLocalState;
  toggleDlc: () => void;
  toggleRoster: (charId: string) => void;
  updateUnitPlan: (charId: string, patch: Partial<UnitPlan>) => void;
  setBagCount: (giftId: string, count: number) => void;
  adjustBagCount: (giftId: string, delta: number) => void;
  toggleBondRing: (ringId: string) => void;
  toggleCompletedChapter: (chapterId: string) => void;
  applyRosterPreset: (
    entries: { characterId: string; plan: UnitPlan }[],
    replaceRoster?: boolean,
  ) => void;
  importJson: (raw: string) => { ok: boolean; error?: string };
  exportJson: () => string;
  resetAll: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<EngageUserLocalState>(() => loadLocalState());

  useEffect(() => {
    saveLocalState(state);
  }, [state]);

  const toggleDlc = useCallback(() => {
    setState((prev) => ({ ...prev, includeDlc: !prev.includeDlc }));
  }, []);

  const toggleRoster = useCallback((charId: string) => {
    setState((prev) => {
      const exists = prev.rosterCharacterIds.includes(charId);
      return {
        ...prev,
        rosterCharacterIds: exists
          ? prev.rosterCharacterIds.filter((id) => id !== charId)
          : [...prev.rosterCharacterIds, charId],
      };
    });
  }, []);

  const updateUnitPlan = useCallback((charId: string, patch: Partial<UnitPlan>) => {
    setState((prev) => ({
      ...prev,
      unitPlans: {
        ...prev.unitPlans,
        [charId]: {
          ...(prev.unitPlans[charId] || {}),
          ...patch,
        },
      },
    }));
  }, []);

  const setBagCount = useCallback((giftId: string, count: number) => {
    const next = Math.max(0, Math.floor(count));
    setState((prev) => {
      const bag = { ...prev.bagCounts };
      if (next <= 0) delete bag[giftId];
      else bag[giftId] = next;
      return { ...prev, bagCounts: bag };
    });
  }, []);

  const adjustBagCount = useCallback((giftId: string, delta: number) => {
    setState((prev) => {
      const cur = prev.bagCounts[giftId] || 0;
      const next = Math.max(0, cur + delta);
      const bag = { ...prev.bagCounts };
      if (next <= 0) delete bag[giftId];
      else bag[giftId] = next;
      return { ...prev, bagCounts: bag };
    });
  }, []);

  const toggleBondRing = useCallback((ringId: string) => {
    setState((prev) => {
      const exists = prev.collectedBondRingIds.includes(ringId);
      return {
        ...prev,
        collectedBondRingIds: exists
          ? prev.collectedBondRingIds.filter((id) => id !== ringId)
          : [...prev.collectedBondRingIds, ringId],
      };
    });
  }, []);

  const toggleCompletedChapter = useCallback((chapterId: string) => {
    setState((prev) => {
      const cur = prev.completedChapterIds || [];
      const exists = cur.includes(chapterId);
      return {
        ...prev,
        completedChapterIds: exists
          ? cur.filter((id) => id !== chapterId)
          : [...cur, chapterId],
      };
    });
  }, []);

  const applyRosterPreset = useCallback(
    (entries: { characterId: string; plan: UnitPlan }[], replaceRoster = true) => {
      setState((prev) => {
        const nextPlans = { ...prev.unitPlans };
        const presetIds: string[] = [];
        for (const item of entries) {
          presetIds.push(item.characterId);
          nextPlans[item.characterId] = {
            ...(nextPlans[item.characterId] || {}),
            ...item.plan,
          };
        }
        const nextRoster = replaceRoster
          ? presetIds
          : Array.from(new Set([...prev.rosterCharacterIds, ...presetIds]));
        return {
          ...prev,
          rosterCharacterIds: nextRoster,
          unitPlans: nextPlans,
        };
      });
    },
    [],
  );

  const exportJson = useCallback(() => JSON.stringify(state, null, 2), [state]);

  const importJson = useCallback((raw: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(raw) as Partial<EngageUserLocalState>;
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'JSON 格式无效' };
      }
      setState({
        version: 1,
        includeDlc: typeof parsed.includeDlc === 'boolean' ? parsed.includeDlc : true,
        rosterCharacterIds: Array.isArray(parsed.rosterCharacterIds)
          ? parsed.rosterCharacterIds
          : [],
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
      });
      return { ok: true };
    } catch {
      return { ok: false, error: '无法解析 JSON 文件' };
    }
  }, []);

  const resetAll = useCallback(() => {
    setState({ ...DEFAULT_STATE });
  }, []);

  const value = useMemo(
    () => ({
      state,
      toggleDlc,
      toggleRoster,
      updateUnitPlan,
      setBagCount,
      adjustBagCount,
      toggleBondRing,
      toggleCompletedChapter,
      applyRosterPreset,
      importJson,
      exportJson,
      resetAll,
    }),
    [
      state,
      toggleDlc,
      toggleRoster,
      updateUnitPlan,
      setBagCount,
      adjustBagCount,
      toggleBondRing,
      toggleCompletedChapter,
      applyRosterPreset,
      importJson,
      exportJson,
      resetAll,
    ],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
