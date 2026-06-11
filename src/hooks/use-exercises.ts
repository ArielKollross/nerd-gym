import { useCallback, useEffect, useState } from 'react';

import type { Exercise } from '@/db/schema';
import {
  createExercise,
  findAllExercises,
  searchExercises,
  updateExercise,
} from '@/repositories/exercise.repository';

export function useExercises(searchQuery = '') {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = searchQuery.trim()
        ? await searchExercises(searchQuery)
        : await findAllExercises();
      setExercises(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load exercises');
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const create = useCallback(
    async (name: string) => {
      const exercise = await createExercise({ name });
      await refresh();
      return exercise;
    },
    [refresh],
  );

  const update = useCallback(
    async (id: number, name: string) => {
      const exercise = await updateExercise(id, { name });
      await refresh();
      return exercise;
    },
    [refresh],
  );

  return {
    exercises,
    isLoading,
    error,
    refresh,
    create,
    update,
  };
}
