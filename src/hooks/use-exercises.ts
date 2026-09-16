import { useCallback, useEffect, useState } from 'react';

import type { Exercise } from '@/db/schema';
import {
  createExercise,
  findAllExercises,
  searchExercises,
  updateExercise,
} from '@/repositories/exercise.repository';

// verificar se é necessário realmente ter esta opção
type RefreshOptions = {
  silent?: boolean;
};

type InvalidationListener = (options?: RefreshOptions) => void;

const invalidationListeners = new Set<InvalidationListener>();

function invalidateExercises(options?: RefreshOptions) {
  invalidationListeners.forEach((listener) => listener(options));
}

export function useExercises(searchQuery = '') {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async (options?: RefreshOptions) => {
    if (!options?.silent) {
      setIsLoading(true);
    }
    setError(null);
    try {
      const data = searchQuery.trim()
        ? await searchExercises(searchQuery)
        : await findAllExercises();
      setExercises(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load exercises');
    } finally {
      if (!options?.silent) {
        setIsLoading(false);
      }
    }
  }, [searchQuery]);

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
    const exercise = await createExercise({ name });
    invalidateExercises({ silent: true });
    return exercise;
  }, []);

  const update = useCallback(async (id: number, name: string) => {
    const exercise = await updateExercise(id, { name });
    invalidateExercises({ silent: true });
    return exercise;
  }, []);

  return {
    exercises,
    isLoading,
    error,
    refresh,
    create,
    update,
  };
}
