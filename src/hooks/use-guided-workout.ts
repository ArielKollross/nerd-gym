import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  createPendingSetStatuses,
  getExerciseSetCount,
} from '@/constants/workout';
import type { SheetExerciseWithName, WorkoutLogWithExercise, WorkoutSession } from '@/db/schema';
import {
  calculateSetVolume,
  validateWorkoutWeight,
} from '@/lib/workout-validation';
import { findSheetExercisesBySheetId } from '@/repositories/sheet-exercise.repository';
import { findWorkoutSheetById } from '@/repositories/workout-sheet.repository';
import {
  completeWorkoutSession,
  createWorkoutLog,
  createWorkoutSession,
  findLastWeightForSheetExercise,
  findWorkoutLogsBySessionId,
  updateSheetExerciseWeight,
} from '@/repositories/workout.repository';

export type ExerciseProgressStatus = 'pending' | 'completed' | 'skipped';

export type SetStatus = 'pending' | 'completed' | 'skipped';

export type GuidedWorkoutPhase = 'loading' | 'active' | 'resting' | 'summary' | 'error';

type GuidedWorkoutState = {
  phase: GuidedWorkoutPhase;
  sheetName: string;
  exercises: SheetExerciseWithName[];
  session: WorkoutSession | null;
  currentIndex: number;
  progress: ExerciseProgressStatus[];
  setStatuses: SetStatus[];
  totalVolume: number;
  logs: WorkoutLogWithExercise[];
  weightInput: string;
  weightError: string | null;
  isSubmitting: boolean;
  error: string | null;
};

const initialState: GuidedWorkoutState = {
  phase: 'loading',
  sheetName: '',
  exercises: [],
  session: null,
  currentIndex: 0,
  progress: [],
  setStatuses: [],
  totalVolume: 0,
  logs: [],
  weightInput: '',
  weightError: null,
  isSubmitting: false,
  error: null,
};

function findNextPendingIndex(
  progress: ExerciseProgressStatus[],
  fromIndex: number,
): number {
  for (let index = fromIndex + 1; index < progress.length; index += 1) {
    if (progress[index] === 'pending') {
      return index;
    }
  }

  return -1;
}

function findNextPendingSetIndex(setStatuses: SetStatus[]): number {
  return setStatuses.findIndex((status) => status === 'pending');
}

function markRemainingSetsSkipped(setStatuses: SetStatus[]): SetStatus[] {
  return setStatuses.map((status) => (status === 'pending' ? 'skipped' : status));
}

async function resolveSuggestedWeight(exercise: SheetExerciseWithName): Promise<number> {
  const lastWeight = await findLastWeightForSheetExercise(exercise.id);
  if (lastWeight && lastWeight > 0) {
    return lastWeight;
  }

  return exercise.current_weight > 0 ? exercise.current_weight : 0;
}

function buildSetStatuses(exercise: SheetExerciseWithName): SetStatus[] {
  return createPendingSetStatuses(getExerciseSetCount(exercise));
}

export function useGuidedWorkout(sheetId: number) {
  const [state, setState] = useState<GuidedWorkoutState>(initialState);

  const currentExercise = state.exercises[state.currentIndex] ?? null;

  const completedCount = useMemo(
    () => state.progress.filter((status) => status === 'completed').length,
    [state.progress],
  );

  const skippedCount = useMemo(
    () => state.progress.filter((status) => status === 'skipped').length,
    [state.progress],
  );

  const loadWorkout = useCallback(async () => {
    if (Number.isNaN(sheetId)) {
      setState((prev) => ({ ...prev, phase: 'error', error: 'Ficha inválida' }));
      return;
    }

    setState((prev) => ({ ...prev, phase: 'loading', error: null }));

    try {
      const [sheet, exercises] = await Promise.all([
        findWorkoutSheetById(sheetId),
        findSheetExercisesBySheetId(sheetId),
      ]);

      if (!sheet) {
        setState((prev) => ({ ...prev, phase: 'error', error: 'Ficha não encontrada' }));
        return;
      }

      if (exercises.length === 0) {
        setState((prev) => ({
          ...prev,
          phase: 'error',
          error: 'Esta ficha não possui exercícios',
        }));
        return;
      }

      const session = await createWorkoutSession(sheetId);
      const firstExercise = exercises[0];
      const suggestedWeight = await resolveSuggestedWeight(firstExercise);

      setState({
        phase: 'active',
        sheetName: sheet.name,
        exercises,
        session,
        currentIndex: 0,
        progress: exercises.map(() => 'pending'),
        setStatuses: buildSetStatuses(firstExercise),
        totalVolume: 0,
        logs: [],
        weightInput: suggestedWeight > 0 ? String(suggestedWeight) : '',
        weightError: null,
        isSubmitting: false,
        error: null,
      });
    } catch (err) {
      setState((prev) => ({
        ...prev,
        phase: 'error',
        error: err instanceof Error ? err.message : 'Falha ao iniciar treino',
      }));
    }
  }, [sheetId]);

  useEffect(() => {
    void loadWorkout();
  }, [loadWorkout]);

  const setWeightInput = useCallback((value: string) => {
    setState((prev) => ({
      ...prev,
      weightInput: value,
      weightError: null,
    }));
  }, []);

  const prepareNextExercise = useCallback(
    async (nextIndex: number, exercises: SheetExerciseWithName[]) => {
      const nextExercise = exercises[nextIndex];
      if (!nextExercise) {
        return;
      }

      const suggestedWeight = await resolveSuggestedWeight(nextExercise);
      setState((prev) => ({
        ...prev,
        currentIndex: nextIndex,
        phase: 'active',
        setStatuses: buildSetStatuses(nextExercise),
        weightInput: suggestedWeight > 0 ? String(suggestedWeight) : '',
        weightError: null,
        isSubmitting: false,
      }));
    },
    [],
  );

  const finishWorkout = useCallback(async (sessionId: number, totalVolume: number) => {
    await completeWorkoutSession(sessionId, totalVolume);
    const logs = await findWorkoutLogsBySessionId(sessionId);

    setState((prev) => ({
      ...prev,
      phase: 'summary',
      logs,
      totalVolume,
      isSubmitting: false,
    }));
  }, []);

  const advanceAfterRest = useCallback(() => {
    setState((prev) => ({
      ...prev,
      phase: 'active',
      isSubmitting: false,
    }));
  }, []);

  const completeExerciseAndAdvance = useCallback(
    async (
      nextProgress: ExerciseProgressStatus[],
      nextVolume: number,
      sessionId: number,
    ) => {
      const nextIndex = findNextPendingIndex(nextProgress, state.currentIndex);
      if (nextIndex === -1) {
        await finishWorkout(sessionId, nextVolume);
        return;
      }

      setState((prev) => ({
        ...prev,
        progress: nextProgress,
        totalVolume: nextVolume,
      }));

      await prepareNextExercise(nextIndex, state.exercises);
    },
    [finishWorkout, prepareNextExercise, state.currentIndex, state.exercises],
  );

  const completeSet = useCallback(async () => {
    if (!state.session || !currentExercise || state.isSubmitting || state.phase === 'resting') {
      return;
    }

    const setIndex = findNextPendingSetIndex(state.setStatuses);
    if (setIndex === -1) {
      return;
    }

    const weightError = validateWorkoutWeight(state.weightInput);
    if (weightError) {
      setState((prev) => ({ ...prev, weightError }));
      return;
    }

    const weight = Number.parseFloat(state.weightInput.replace(',', '.'));
    const volume = calculateSetVolume(weight, currentExercise.repetitions);

    setState((prev) => ({ ...prev, isSubmitting: true, weightError: null }));

    try {
      await createWorkoutLog({
        session_id: state.session.id,
        sheet_exercise_id: currentExercise.id,
        exercise_id: currentExercise.exercise_id,
        weight,
        repetitions: currentExercise.repetitions,
        volume,
        status: 'completed',
      });
      await updateSheetExerciseWeight(currentExercise.id, weight);

      const nextSetStatuses = [...state.setStatuses];
      nextSetStatuses[setIndex] = 'completed';
      const nextVolume = state.totalVolume + volume;
      const hasPendingSets = nextSetStatuses.some((status) => status === 'pending');

      if (!hasPendingSets) {
        const nextProgress = [...state.progress];
        nextProgress[state.currentIndex] = 'completed';

        setState((prev) => ({
          ...prev,
          setStatuses: nextSetStatuses,
          isSubmitting: false,
        }));

        await completeExerciseAndAdvance(nextProgress, nextVolume, state.session.id);
        return;
      }

      setState((prev) => ({
        ...prev,
        setStatuses: nextSetStatuses,
        totalVolume: nextVolume,
        phase: 'resting',
        isSubmitting: false,
      }));
    } catch (err) {
      setState((prev) => ({
        ...prev,
        isSubmitting: false,
        weightError: err instanceof Error ? err.message : 'Falha ao registrar série',
      }));
    }
  }, [
    completeExerciseAndAdvance,
    currentExercise,
    state.currentIndex,
    state.isSubmitting,
    state.phase,
    state.progress,
    state.session,
    state.setStatuses,
    state.totalVolume,
    state.weightInput,
  ]);

  const skipExercise = useCallback(async () => {
    if (!state.session || !currentExercise || state.isSubmitting) {
      return;
    }

    setState((prev) => ({ ...prev, isSubmitting: true }));

    try {
      await createWorkoutLog({
        session_id: state.session.id,
        sheet_exercise_id: currentExercise.id,
        exercise_id: currentExercise.exercise_id,
        weight: 0,
        repetitions: 0,
        volume: 0,
        status: 'skipped',
      });

      const nextSetStatuses = markRemainingSetsSkipped(state.setStatuses);
      const nextProgress = [...state.progress];
      nextProgress[state.currentIndex] = 'skipped';
      const nextIndex = findNextPendingIndex(nextProgress, state.currentIndex);

      setState((prev) => ({
        ...prev,
        progress: nextProgress,
        setStatuses: nextSetStatuses,
      }));

      if (nextIndex === -1) {
        await finishWorkout(state.session.id, state.totalVolume);
        return;
      }

      await prepareNextExercise(nextIndex, state.exercises);
    } catch (err) {
      setState((prev) => ({
        ...prev,
        isSubmitting: false,
        error: err instanceof Error ? err.message : 'Falha ao pular exercício',
      }));
    }
  }, [
    currentExercise,
    finishWorkout,
    prepareNextExercise,
    state.currentIndex,
    state.exercises,
    state.isSubmitting,
    state.progress,
    state.session,
    state.setStatuses,
    state.totalVolume,
  ]);

  return {
    ...state,
    currentExercise,
    completedCount,
    skippedCount,
    setWeightInput,
    completeSet,
    skipExercise,
    advanceAfterRest,
  };
}
