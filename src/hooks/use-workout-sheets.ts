import { useCallback, useEffect, useState } from 'react';

import type { WorkoutSheetWithCount } from '@/db/schema';
import {
  createWorkoutSheet,
  deleteWorkoutSheet,
  findAllWorkoutSheets,
} from '@/repositories/workout-sheet.repository';

export function useWorkoutSheets() {
  const [sheets, setSheets] = useState<WorkoutSheetWithCount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await findAllWorkoutSheets();
      setSheets(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load sheets');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const create = useCallback(
    async (name: string) => {
      const sheet = await createWorkoutSheet({ name });
      await refresh();
      return sheet;
    },
    [refresh],
  );

  const remove = useCallback(
    async (id: number) => {
      await deleteWorkoutSheet(id);
      await refresh();
    },
    [refresh],
  );

  return {
    sheets,
    isLoading,
    error,
    refresh,
    create,
    remove,
  };
}
