import { useCallback, useEffect, useState } from 'react';

import type { SheetExerciseInput, SheetExerciseWithName } from '@/db/schema';
import {
  createWorkoutSheet,
  findWorkoutSheetById,
  updateWorkoutSheet,
} from '@/repositories/workout-sheet.repository';
import {
  findSheetExercisesBySheetId,
  replaceSheetExercises,
} from '@/repositories/sheet-exercise.repository';
import { invalidateWorkoutSheets } from '@/hooks/use-workout-sheets';
import { validateSheetForm } from '@/lib/workout-validation';

export type SheetFormExercise = SheetExerciseInput & {
  tempId: string;
  exercise_name: string;
};

function toFormExercise(item: SheetExerciseWithName): SheetFormExercise {
  return {
    tempId: `existing-${item.id}`,
    exercise_id: item.exercise_id,
    exercise_name: item.exercise_name,
    repetitions: item.repetitions,
    rest_seconds: item.rest_seconds,
    current_weight: item.current_weight,
  };
}

function toSheetExerciseInput(item: SheetFormExercise): SheetExerciseInput {
  return {
    exercise_id: item.exercise_id,
    repetitions: item.repetitions,
    rest_seconds: item.rest_seconds,
    current_weight: item.current_weight,
  };
}

export function useSheetForm(sheetId?: number) {
  const [name, setName] = useState('');
  const [exercises, setExercises] = useState<SheetFormExercise[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(sheetId));
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; exercises?: string }>({});

  useEffect(() => {
    if (!sheetId) {
      return;
    }

    const id = sheetId;
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      try {
        const [sheet, sheetExercises] = await Promise.all([
          findWorkoutSheetById(id),
          findSheetExercisesBySheetId(id),
        ]);

        if (cancelled || !sheet) {
          return;
        }

        setName(sheet.name);
        setExercises(sheetExercises.map(toFormExercise));
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [sheetId]);

  const addExercise = useCallback((exercise: Omit<SheetFormExercise, 'tempId'>) => {
    setExercises((prev) => {
      const isDuplicate = prev.some((item) => item.exercise_id === exercise.exercise_id);
      if (isDuplicate) {
        setErrors((current) => ({
          ...current,
          exercises: 'This exercise is already in the sheet',
        }));
        return prev;
      }

      setErrors((current) => ({ ...current, exercises: undefined }));
      return [
        ...prev,
        {
          ...exercise,
          tempId: `new-${exercise.exercise_id}-${Date.now()}`,
        },
      ];
    });
  }, []);

  const removeExercise = useCallback((tempId: string) => {
    setExercises((prev) => prev.filter((item) => item.tempId !== tempId));
    setErrors((current) => ({ ...current, exercises: undefined }));
  }, []);

  const updateExerciseParams = useCallback(
    (tempId: string, patch: Partial<SheetExerciseInput>) => {
      setExercises((prev) =>
        prev.map((item) => (item.tempId === tempId ? { ...item, ...patch } : item)),
      );
    },
    [],
  );

  const moveExercise = useCallback((tempId: string, direction: 'up' | 'down') => {
    setExercises((prev) => {
      const index = prev.findIndex((item) => item.tempId === tempId);
      if (index === -1) {
        return prev;
      }

      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.length) {
        return prev;
      }

      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
  }, []);

  const save = useCallback(async () => {
    const validationErrors = validateSheetForm(
      name,
      exercises.map(toSheetExerciseInput),
    );
    setErrors(validationErrors);

    if (validationErrors.name || validationErrors.exercises) {
      return null;
    }

    setIsSaving(true);
    try {
      if (sheetId) {
        await updateWorkoutSheet(sheetId, { name });
        await replaceSheetExercises(sheetId, exercises.map(toSheetExerciseInput));
        invalidateWorkoutSheets({ silent: true });
        return sheetId;
      }

      const sheet = await createWorkoutSheet({ name });
      await replaceSheetExercises(sheet.id, exercises.map(toSheetExerciseInput));
      invalidateWorkoutSheets({ silent: true });
      return sheet.id;
    } finally {
      setIsSaving(false);
    }
  }, [exercises, name, sheetId]);

  return {
    name,
    setName,
    exercises,
    isLoading,
    isSaving,
    errors,
    setErrors,
    addExercise,
    removeExercise,
    updateExerciseParams,
    moveExercise,
    save,
  };
}
