import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ProgressStoreV3, RequestHistoryEntry, VirtualState } from '../types/lab';
import { createInitialVirtualState } from '../engine/virtualRouter';
import {
  appendRequestHistory,
  createDefaultProgressStore,
  getLearnerRank,
  importProgressJson,
  loadProgressStore,
  resolveItemKey,
  saveProgressStore,
} from '../utils/storage';

interface ToastState {
  id: string;
  message: string;
  tone: 'info' | 'success' | 'error';
  undoAction?: () => void;
}

interface LabContextValue {
  store: ProgressStoreV3;
  virtualState: VirtualState;
  setVirtualState: React.Dispatch<React.SetStateAction<VirtualState>>;
  resetVirtualState: () => void;
  totalXp: number;
  completedCount: number;
  rank: { title: string; nextThreshold: number | null };
  toggleTheme: () => void;
  markItemCompleted: (itemCode: string, xp: number) => void;
  isItemCompleted: (itemCode: string) => boolean;
  updateVariables: (patch: Record<string, string>) => void;
  recordHistory: (entry: RequestHistoryEntry) => void;
  savePlacement: (score: number, total: number, recommendedChapter: number) => void;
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
  const [store, setStore] = useState<ProgressStoreV3>(() => loadProgressStore());
  const [virtualState, setVirtualState] = useState<VirtualState>(() => createInitialVirtualState());
  const [toast, setToast] = useState<ToastState | null>(null);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [isBackupOpen, setBackupOpen] = useState(false);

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
    setStore((prev) => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light',
    }));
  }, []);

  const markItemCompleted = useCallback((itemCode: string, xp: number) => {
    const key = resolveItemKey(`rest-api:${itemCode}`);
    setStore((prev) => {
      if (prev.completedItems[key]) return prev;
      return {
        ...prev,
        completedItems: {
          ...prev.completedItems,
          [key]: { xp, completedAt: new Date().toISOString() },
        },
      };
    });
  }, []);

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
      setStore(res.store);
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
    fresh.theme = prevSnapshot.theme;
    setStore(fresh);
    setVirtualState(createInitialVirtualState());
    showToast('Progres lokal telah direset.', 'info', () => {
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

  const rank = useMemo(() => getLearnerRank(totalXp), [totalXp]);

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
        toggleTheme,
        markItemCompleted,
        isItemCompleted,
        updateVariables,
        recordHistory,
        savePlacement,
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
