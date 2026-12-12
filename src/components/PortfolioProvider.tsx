'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { DEFAULT_PORTFOLIO, type PortfolioData } from '@/data/defaultPortfolio';
import {
  clearLocalCache,
  fetchPortfolioFromSupabase,
  loadLocalCache,
  saveLocalCache,
  savePortfolioToSupabase,
} from '@/lib/portfolioStore';
import { supabase } from '@/lib/supabase';

export type SyncStatus = 'idle' | 'syncing' | 'saved' | 'error';

export interface SaveResult {
  ok: boolean;
  tableMissing: boolean;
  error: string | null;
}

interface PortfolioContextValue {
  data: PortfolioData;
  isHydrated: boolean;
  syncStatus: SyncStatus;
  syncError: string | null;
  tableMissing: boolean;
  updateData: (
    updater: PortfolioData | ((prev: PortfolioData) => PortfolioData)
  ) => Promise<SaveResult>;
  resetAll: () => Promise<SaveResult>;
  refreshFromCloud: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue>({
  data: DEFAULT_PORTFOLIO,
  isHydrated: false,
  syncStatus: 'idle',
  syncError: null,
  tableMissing: false,
  updateData: async () => ({ ok: false, tableMissing: false, error: 'Provider not ready' }),
  resetAll: async () => ({ ok: false, tableMissing: false, error: 'Provider not ready' }),
  refreshFromCloud: async () => {},
});

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PortfolioData>(DEFAULT_PORTFOLIO);
  const dataRef = useRef<PortfolioData>(DEFAULT_PORTFOLIO);
  const [isHydrated, setIsHydrated] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [tableMissing, setTableMissing] = useState(false);

  const commitLocal = useCallback((next: PortfolioData) => {
    dataRef.current = next;
    setData(next);
    saveLocalCache(next);
  }, []);

  const refreshFromCloud = useCallback(async () => {
    const result = await fetchPortfolioFromSupabase();
    setTableMissing(result.tableMissing);
    if (result.error) {
      setSyncError(result.error);
      if (!result.tableMissing) setSyncStatus('error');
      return;
    }
    setSyncError(null);
    if (result.data) {
      dataRef.current = result.data;
      setData(result.data);
      saveLocalCache(result.data);
    }
  }, []);

  useEffect(() => {
    const cached = loadLocalCache();
    dataRef.current = cached;
    setData(cached);
    setIsHydrated(true);
    void refreshFromCloud();
  }, [refreshFromCloud]);

  const persistToCloud = useCallback(async (next: PortfolioData): Promise<SaveResult> => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        const errMsg = 'Not signed in to Supabase. Please sign out and sign back in.';
        setSyncStatus('error');
        setSyncError(errMsg);
        return { ok: false, tableMissing: false, error: errMsg };
      }

      setSyncStatus('syncing');
      setSyncError(null);
      const res = await savePortfolioToSupabase(next);
      setTableMissing(res.tableMissing);

      if (res.ok) {
        setSyncStatus('saved');
        window.setTimeout(() => {
          setSyncStatus((curr) => (curr === 'saved' ? 'idle' : curr));
        }, 2500);
      } else {
        setSyncStatus('error');
        setSyncError(res.error);
      }
      return res;
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Failed to sync with Supabase.';
      setSyncStatus('error');
      setSyncError(errMsg);
      return { ok: false, tableMissing: false, error: errMsg };
    }
  }, []);

  const updateData = useCallback(
    async (
      updater: PortfolioData | ((prev: PortfolioData) => PortfolioData)
    ): Promise<SaveResult> => {
      const prev = dataRef.current;
      const next = typeof updater === 'function' ? updater(prev) : updater;
      commitLocal(next);
      return persistToCloud(next);
    },
    [commitLocal, persistToCloud]
  );

  const resetAll = useCallback(async (): Promise<SaveResult> => {
    clearLocalCache();
    commitLocal(DEFAULT_PORTFOLIO);
    return persistToCloud(DEFAULT_PORTFOLIO);
  }, [commitLocal, persistToCloud]);

  return (
    <PortfolioContext.Provider
      value={{
        data,
        isHydrated,
        syncStatus,
        syncError,
        tableMissing,
        updateData,
        resetAll,
        refreshFromCloud,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  return useContext(PortfolioContext);
}
