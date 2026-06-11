import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { initDatabase } from '@/db/client';

type DbContextValue = {
  isReady: boolean;
  error: string | null;
};

const DbContext = createContext<DbContextValue>({
  isReady: false,
  error: null,
});

export function DbProvider({ children }: { children: ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    initDatabase()
      .then(() => {
        if (!cancelled) {
          setIsReady(true);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to initialize database');
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <DbContext.Provider value={{ isReady, error }}>{children}</DbContext.Provider>
  );
}

export function useDbReady() {
  return useContext(DbContext);
}
