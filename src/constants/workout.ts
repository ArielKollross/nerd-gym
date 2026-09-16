import type { SheetExerciseWithName } from '@/db/schema';

export const DEFAULT_SETS_PER_EXERCISE = 3;

export function getExerciseSetCount(_exercise: SheetExerciseWithName): number {
  return DEFAULT_SETS_PER_EXERCISE;
}

export function createPendingSetStatuses(setCount: number): Array<'pending'> {
  return Array.from({ length: setCount }, () => 'pending');
}
