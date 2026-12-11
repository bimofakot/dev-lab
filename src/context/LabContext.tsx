import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  DailyGoalState,
  DailyGoalTarget,
  DailyStreakState,
  EarnedBadgeRecord,
  OnboardingExperience,
  OnboardingState,
  ProgressStoreV3,
  RequestHistoryEntry,
  ThemeMode,
  TrackRankInfo,
  VirtualState,
} from '../types/lab';
import { getBadgeById, type BadgeId } from '../data/badges';
import { CHAPTER_SUMMARIES, getItemsByChapter } from '../data/curriculum';
import { createInitialVirtualState } from '../engine/virtualRouter';
import {
  appendRequestHistory,
  applyItemCompletion,
  countCompletedChapters,
  createDefaultDailyGoalState,
  createDefaultProgressStore,
  createDefaultStreakState,
  evaluateUnlockedBadges,
  getLocalDateKey,
  getSystemPrefersDark,
  getTrackRank,
  importProgressJson,
  loadProgressStore,
  reconcileDailyGoalForToday,
  reconcileStreakForToday,
  recordDailyGoalStep,
  recordDailyStreakActivity,
  resolveItemKey,
  resolveTheme,
  saveProgressStore,
  setDailyGoalTarget,
  type CompletionAwardResult,
} from '../utils/storage';

const REST_API_CHAPTER_ITEM_CODES: string[][] = CHAPTER_SUMMARIES.map((ch) =>
  getItemsByChapter(ch.chapterNumber).map((item) => item.itemCode)
);

function reconcileStoreProgress(rawStore: ProgressStoreV3): ProgressStoreV3 {
  const todayKey = getLocalDateKey();
  const reconciledStreak = reconcileStreakForToday(rawStore.streak, todayKey);
  const reconciledDailyGoal = reconcileDailyGoalForToday(rawStore.dailyGoal, todayKey);
  const completedChapters = countCompletedChapters(
    rawStore.completedItems,
    REST_API_CHAPTER_ITEM_CODES
  );
  const storedTier = rawStore.trackRanks?.['rest-api'] ?? 0;
  const rankInfo = getTrackRank(completedChapters, CHAPTER_SUMMARIES.length, storedTier);
  const badgeResult = evaluateUnlockedBadges({
    completedItems: rawStore.completedItems,
    streak: reconciledStreak,
    chapterItemCodes: REST_API_CHAPTER_ITEM_CODES,
    existingEarnedBadges: rawStore.earnedBadges,
  });
  const themeMode: ThemeMode = rawStore.themeMode ?? rawStore.theme;
  const resolvedTheme = rawStore.themeMode
    ? resolveTheme(rawStore.themeMode, getSystemPrefersDark())
    : rawStore.theme;

  return {
    ...rawStore,
    themeMode,
    theme: resolvedTheme,
    trackRanks: {
      ...rawStore.trackRanks,
      'rest-api': rankInfo.tier,
    },
    streak: reconciledStreak,
    dailyGoal: reconciledDailyGoal,
    earnedBadges: badgeResult.earnedBadges,
  };
}

interface ToastState {
  id: string;
  message: string;
  tone: 'info' | 'success' | 'error';
  undoAction?: () => void;
}

export type MarkItemCompletedResult = CompletionAwardResult & {
  newlyUnlockedBadgeIds: BadgeId[];
};

interface LabContextValue {
  store: ProgressStoreV3;
  virtualState: VirtualState;
  setVirtualState: React.Dispatch<React.SetStateAction<VirtualState>>;
  resetVirtualState: () => void;
  totalXp: number;
  completedCount: number;
  rank: TrackRankInfo;
  streak: DailyStreakState;
  dailyGoal: DailyGoalState;
  earnedBadges: Record<string, EarnedBadgeRecord>;
  onboarding: OnboardingState;
  themeMode: ThemeMode;
  toggleTheme: () => void;
  cycleThemeMode: () => void;
  markItemCompleted: (
    itemCode: string,
    xp: number,
    options?: { isFirstTry?: boolean; usedQuickFill?: boolean }
  ) => MarkItemCompletedResult;
  isItemCompleted: (itemCode: string) => boolean;
  updateVariables: (patch: Record<string, string>) => void;
  recordHistory: (entry: RequestHistoryEntry) => void;
  savePlacement: (score: number, total: number, recommendedChapter: number) => void;
  saveOnboardingExperience: (experience: OnboardingExperience) => void;
  completeOnboardingIntro: () => void;
  updateDailyGoalTarget: (targetSteps: DailyGoalTarget) => void;
  importBackup: (raw: string) => { ok: boolean; error?: string };
  resetAllProgress: () => void;
  toast: ToastState | null;
  showToast: (message: string, tone?: ToastState['tone'], undoAction?: () => void) => void;
  dismissToast: () => void;
  isSearchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  isBackupOpen: boolean;
  setBackupOpen: (open: boolean) => void;
}

const LabContext = createContext<LabContextValue | null>(null);

export function LabProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<ProgressStoreV3>(() =>
    reconcileStoreProgress(loadProgressStore())
  );
  const [virtualState, setVirtualState] = useState<VirtualState>(() => createInitialVirtualState());
  const [toast, setToast] = useState<ToastState | null>(null);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [isBackupOpen, setBackupOpen] = useState(false);

  const themeMode: ThemeMode = store.themeMode ?? store.theme;

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (store.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveProgressStore(store);
  }, [store]);

  // Listen to OS theme preference changes while themeMode === 'system'
  useEffect(() => {
    if (themeMode !== 'system' || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const syncOsTheme = (prefersDark: boolean) => {
      const nextTheme = resolveTheme('system', prefersDark);
      setStore((prev) => {
        if ((prev.themeMode ?? prev.theme) !== 'system' || prev.theme === nextTheme) {
          return prev;
        }
        return { ...prev, theme: nextTheme };
      });
    };

    syncOsTheme(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      syncOsTheme(event.matches);
    };

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
    return undefined;
  }, [themeMode]);

  // Reconcile local calendar streak & dailyGoal when tab becomes visible or window gains focus (00:00 reset)
  useEffect(() => {
    const syncCalendarOnReturn = () => {
      if (document.visibilityState === 'hidden') return;
      const todayKey = getLocalDateKey();
      setStore((prev) => {
        const nextStreak = reconcileStreakForToday(prev.streak, todayKey);
        const nextDailyGoal = reconcileDailyGoalForToday(prev.dailyGoal, todayKey);
        const curStreak = prev.streak;
        const curGoal = prev.dailyGoal;

        const streakSame =
          curStreak &&
          curStreak.currentStreak === nextStreak.currentStreak &&
          curStreak.longestStreak === nextStreak.longestStreak &&
          curStreak.lastActiveDate === nextStreak.lastActiveDate &&
          curStreak.freezesRemaining === nextStreak.freezesRemaining;
        const goalSame =
          curGoal &&
          curGoal.dateKey === nextDailyGoal.dateKey &&
          curGoal.completedToday === nextDailyGoal.completedToday &&
          curGoal.targetSteps === nextDailyGoal.targetSteps;

        if (streakSame && goalSame) {
          return prev;
        }
        return { ...prev, streak: nextStreak, dailyGoal: nextDailyGoal };
      });
    };

    document.addEventListener('visibilitychange', syncCalendarOnReturn);
    window.addEventListener('focus', syncCalendarOnReturn);
    return () => {
      document.removeEventListener('visibilitychange', syncCalendarOnReturn);
      window.removeEventListener('focus', syncCalendarOnReturn);
    };
  }, []);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Auto-dismiss toast after 5 seconds
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback(
    (message: string, tone: ToastState['tone'] = 'info', undoAction?: () => void) => {
      setToast({ id: `${Date.now()}`, message, tone, undoAction });
    },
    []
  );

  const dismissToast = useCallback(() => setToast(null), []);

  const toggleTheme = useCallback(() => {
    setStore((prev) => {
      const nextTheme = prev.theme === 'light' ? 'dark' : 'light';
      return {
        ...prev,
        theme: nextTheme,
        themeMode: nextTheme,
      };
    });
  }, []);

  const cycleThemeMode = useCallback(() => {
    setStore((prev) => {
      const currentMode: ThemeMode = prev.themeMode ?? prev.theme;
      const nextMode: ThemeMode =
        currentMode === 'system' ? 'light' : currentMode === 'light' ? 'dark' : 'system';
      return {
        ...prev,
        themeMode: nextMode,
        theme: resolveTheme(nextMode, getSystemPrefersDark()),
      };
    });
  }, []);

  const markItemCompleted = useCallback(
    (
      itemCode: string,
      xp: number,
      options?: { isFirstTry?: boolean; usedQuickFill?: boolean }
    ): MarkItemCompletedResult => {
      const todayKey = getLocalDateKey();
      const preview = applyItemCompletion(store.completedItems, itemCode, xp, options);
      const previewStreak = recordDailyStreakActivity(store.streak, todayKey);
      const previewBadges = evaluateUnlockedBadges({
        completedItems: preview.nextCompletedItems,
        streak: previewStreak,
        chapterItemCodes: REST_API_CHAPTER_ITEM_CODES,
        existingEarnedBadges: store.earnedBadges,
      });

      setStore((prev) => {
        const applied = applyItemCompletion(prev.completedItems, itemCode, xp, options);
        const completedChapters = countCompletedChapters(
          applied.nextCompletedItems,
          REST_API_CHAPTER_ITEM_CODES
        );
        const rankInfo = getTrackRank(
          completedChapters,
          CHAPTER_SUMMARIES.length,
          prev.trackRanks?.['rest-api'] ?? 0
        );
        const nextStreak = recordDailyStreakActivity(prev.streak, todayKey);
        const nextDailyGoal = recordDailyGoalStep(prev.dailyGoal, todayKey);
        const badgeResult = evaluateUnlockedBadges({
          completedItems: applied.nextCompletedItems,
          streak: nextStreak,
          chapterItemCodes: REST_API_CHAPTER_ITEM_CODES,
          existingEarnedBadges: prev.earnedBadges,
        });

        return {
          ...prev,
          completedItems: applied.nextCompletedItems,
          trackRanks: {
            ...prev.trackRanks,
            'rest-api': rankInfo.tier,
          },
          streak: nextStreak,
          dailyGoal: nextDailyGoal,
          earnedBadges: badgeResult.earnedBadges,
        };
      });

      if (previewBadges.newlyUnlockedIds.length > 0) {
        const firstTitle = getBadgeById(previewBadges.newlyUnlockedIds[0])?.title ?? 'Lencana baru';
        const suffix =
          previewBadges.newlyUnlockedIds.length > 1
            ? ` (+${previewBadges.newlyUnlockedIds.length - 1} lainnya)`
            : '';
        showToast(`Lencana terbuka: ${firstTitle}${suffix}!`, 'success');
      }

      return {
        ...preview,
        newlyUnlockedBadgeIds: previewBadges.newlyUnlockedIds,
      };
    },
    [store.completedItems, store.earnedBadges, store.streak, showToast]
  );

  const isItemCompleted = useCallback(
    (itemCode: string) => {
      const key = resolveItemKey(`rest-api:${itemCode}`);
      return Boolean(store.completedItems[key]);
    },
    [store.completedItems]
  );

  const updateVariables = useCallback((patch: Record<string, string>) => {
    setStore((prev) => ({
      ...prev,
      variables: { ...prev.variables, ...patch },
    }));
  }, []);

  const recordHistory = useCallback((entry: RequestHistoryEntry) => {
    setStore((prev) => ({
      ...prev,
      requestHistory: appendRequestHistory(prev.requestHistory, entry),
    }));
  }, []);

  const savePlacement = useCallback((score: number, total: number, recommendedChapter: number) => {
    setStore((prev) => ({
      ...prev,
      placementResult: {
        score,
        total,
        recommendedChapter,
        completedAt: new Date().toISOString(),
      },
    }));
  }, []);

  const saveOnboardingExperience = useCallback((experience: OnboardingExperience) => {
    setStore((prev) => ({
      ...prev,
      onboarding: {
        ...prev.onboarding,
        experience,
      },
    }));
  }, []);

  const completeOnboardingIntro = useCallback(() => {
    setStore((prev) => ({
      ...prev,
      onboarding: {
        ...prev.onboarding,
        introCompletedAt: prev.onboarding?.introCompletedAt ?? new Date().toISOString(),
      },
    }));
  }, []);

  const updateDailyGoalTarget = useCallback((targetSteps: DailyGoalTarget) => {
    const todayKey = getLocalDateKey();
    setStore((prev) => ({
      ...prev,
      dailyGoal: setDailyGoalTarget(prev.dailyGoal, targetSteps, todayKey),
    }));
  }, []);

  const resetVirtualState = useCallback(() => {
    setVirtualState(createInitialVirtualState());
    showToast('Data simulator dikembalikan ke kondisi awal.', 'info');
  }, [showToast]);

  const importBackup = useCallback(
    (raw: string) => {
      const prevSnapshot = store;
      const res = importProgressJson(raw);
      if (!res.ok) {
        return { ok: false, error: res.error };
      }
      setStore(reconcileStoreProgress(res.store));
      showToast('Cadangan progres berhasil dipulihkan.', 'success', () => {
        setStore(prevSnapshot);
      });
      return { ok: true };
    },
    [store, showToast]
  );

  const resetAllProgress = useCallback(() => {
    const prevSnapshot = store;
    const fresh = createDefaultProgressStore();
    const preservedMode: ThemeMode = prevSnapshot.themeMode ?? prevSnapshot.theme;
    fresh.themeMode = preservedMode;
    fresh.theme = resolveTheme(preservedMode, getSystemPrefersDark());
    setStore(fresh);
    setVirtualState(createInitialVirtualState());
    showToast('Progres lokalmu telah direset.', 'info', () => {
      setStore(prevSnapshot);
    });
  }, [store, showToast]);

  const totalXp = useMemo(
    () => Object.values(store.completedItems).reduce((sum, item) => sum + item.xp, 0),
    [store.completedItems]
  );

  const completedCount = useMemo(
    () => Object.keys(store.completedItems).length,
    [store.completedItems]
  );

  const rank = useMemo(() => {
    const completedChapters = countCompletedChapters(
      store.completedItems,
      REST_API_CHAPTER_ITEM_CODES
    );
    return getTrackRank(
      completedChapters,
      CHAPTER_SUMMARIES.length,
      store.trackRanks?.['rest-api'] ?? 0
    );
  }, [store.completedItems, store.trackRanks]);

  const streak = useMemo(
    () => store.streak ?? createDefaultStreakState(),
    [store.streak]
  );

  const dailyGoal = useMemo(
    () => store.dailyGoal ?? createDefaultDailyGoalState(),
    [store.dailyGoal]
  );

  const earnedBadges = useMemo(
    () => store.earnedBadges ?? {},
    [store.earnedBadges]
  );

  const onboarding = useMemo(
    () => store.onboarding ?? {},
    [store.onboarding]
  );

  return (
    <LabContext.Provider
      value={{
        store,
        virtualState,
        setVirtualState,
        resetVirtualState,
        totalXp,
        completedCount,
        rank,
        streak,
        dailyGoal,
        earnedBadges,
        onboarding,
        themeMode,
        toggleTheme,
        cycleThemeMode,
        markItemCompleted,
        isItemCompleted,
        updateVariables,
        recordHistory,
        savePlacement,
        saveOnboardingExperience,
        completeOnboardingIntro,
        updateDailyGoalTarget,
        importBackup,
        resetAllProgress,
        toast,
        showToast,
        dismissToast,
        isSearchOpen,
        setSearchOpen,
        isBackupOpen,
        setBackupOpen,
      }}
    >
      {children}
    </LabContext.Provider>
  );
}

export function useLab() {
  const ctx = useContext(LabContext);
  if (!ctx) {
    throw new Error('useLab harus digunakan di dalam LabProvider');
  }
  return ctx;
}

