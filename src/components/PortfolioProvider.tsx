'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { DEFAULT_PORTFOLIO, type PortfolioData } from '@/data/defaultPortfolio';
import { loadPortfolioData, savePortfolioData, resetPortfolioData } from '@/lib/portfolioStore';

interface PortfolioContextValue {
  data: PortfolioData;
  isHydrated: boolean;
  updateData: (updater: PortfolioData | ((prev: PortfolioData) => PortfolioData)) => void;
  resetAll: () => void;
}

const PortfolioContext = createContext<PortfolioContextValue>({
  data: DEFAULT_PORTFOLIO,
  isHydrated: false,
  updateData: () => {},
  resetAll: () => {},
});

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PortfolioData>(DEFAULT_PORTFOLIO);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setData(loadPortfolioData());
    setIsHydrated(true);
  }, []);

  const updateData = useCallback(
    (updater: PortfolioData | ((prev: PortfolioData) => PortfolioData)) => {
      setData((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        savePortfolioData(next);
        return next;
      });
    },
    []
  );

  const resetAll = useCallback(() => {
    const fresh = resetPortfolioData();
    setData(fresh);
  }, []);

  return (
    <PortfolioContext.Provider value={{ data, isHydrated, updateData, resetAll }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  return useContext(PortfolioContext);
}
