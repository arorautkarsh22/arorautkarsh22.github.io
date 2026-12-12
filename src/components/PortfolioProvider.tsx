'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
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

interface PortfolioContextValue {
  data: PortfolioData;
  isHydrated: boolean;
  syncStatus: SyncStatus;
  syncError: string | null;
  tableMissing: boolean;
  updateData: (updater: PortfolioData | ((prev: PortfolioData) => PortfolioData)) => void;
  resetAll: () => void;
  refreshFromCloud: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue>({
  data: DEFAULT_PORTFOLIO,
  isHydrated: false,
  syncStatus: 'idle',
  syncError: null,
  tableMissing: false,
  updateData: () => {},
  resetAll: () => {},
  refreshFromCloud: async () => {},
});

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PortfolioData>(DEFAULT_PORTFOLIO);
  const [isHydrated, setIsHydrated] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [tableMissing, setTableMissing] = useState(false);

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
      setData(result.data);
    }
  }, []);

  useEffect(() => {
    setData(loadLocalCache());
    setIsHydrated(true);
    void refreshFromCloud();
  }, [refreshFromCloud]);

  const persistToCloudIfAuthed = useCallback(async (next: PortfolioData) => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return;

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
  }, []);

  const updateData = useCallback(
    (updater: PortfolioData | ((prev: PortfolioData) => PortfolioData)) => {
      setData((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        saveLocalCache(next);
        void persistToCloudIfAuthed(next);
        return next;
      });
    },
    [persistToCloudIfAuthed]
  );

  const resetAll = useCallback(() => {
    clearLocalCache();
    setData(DEFAULT_PORTFOLIO);
    void persistToCloudIfAuthed(DEFAULT_PORTFOLIO);
  }, [persistToCloudIfAuthed]);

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
