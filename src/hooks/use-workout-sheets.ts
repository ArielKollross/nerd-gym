import { useCallback, useEffect, useState } from 'react';

import type { WorkoutSheetWithCount } from '@/db/schema';
import {
  createWorkoutSheet,
  deleteWorkoutSheet,
  findAllWorkoutSheets,
} from '@/repositories/workout-sheet.repository';


// verificar se é necessário realmente ter esta opção
type RefreshOptions = {
  silent?: boolean;
};

type InvalidationListener = (options?: RefreshOptions) => void;

const invalidationListeners = new Set<InvalidationListener>();

export function invalidateWorkoutSheets(options?: RefreshOptions) {
  invalidationListeners.forEach((listener) => listener(options));
}

export function useWorkoutSheets() {
  const [sheets, setSheets] = useState<WorkoutSheetWithCount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async (options?: RefreshOptions) => {
    if (!options?.silent) {
      setIsLoading(true);
    }
    setError(null);
    try {
      const data = await findAllWorkoutSheets();
      setSheets(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load sheets');
    } finally {
      if (!options?.silent) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    const listener: InvalidationListener = (options) => {
      void refresh(options);
    };

    invalidationListeners.add(listener);
    return () => {
      invalidationListeners.delete(listener);
    };
  }, [refresh]);

  const create = useCallback(async (name: string) => {
    const sheet = await createWorkoutSheet({ name });
    invalidateWorkoutSheets({ silent: true });
    return sheet;
  }, []);

  const remove = useCallback(async (id: number) => {
    await deleteWorkoutSheet(id);
    invalidateWorkoutSheets({ silent: true });
  }, []);

  return {
    sheets,
    isLoading,
    error,
    refresh,
    create,
    remove,
  };
}
