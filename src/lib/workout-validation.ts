import {
  SHEET_EXERCISE_MAX,
  SHEET_EXERCISE_MIN,
  SHEET_NAME_MIN_LENGTH,
  type SheetExerciseInput,
} from '@/db/schema';

export type SheetFormErrors = {
  name?: string;
  exercises?: string;
};

export function validateSheetName(name: string): string | undefined {
  const trimmed = name.trim();
  if (!trimmed) {
    return 'Sheet name is required';
  }
  if (trimmed.length < SHEET_NAME_MIN_LENGTH) {
    return `Sheet name must be at least ${SHEET_NAME_MIN_LENGTH} characters`;
  }
  return undefined;
}

export function validateExerciseName(name: string): string | undefined {
  const trimmed = name.trim();
  if (!trimmed) {
    return 'Exercise name is required';
  }
  if (trimmed.length < 2) {
    return 'Exercise name must be at least 2 characters';
  }
  return undefined;
}

export function validateSheetExercises(
  exercises: SheetExerciseInput[],
): string | undefined {
  if (exercises.length < SHEET_EXERCISE_MIN) {
    return `Add at least ${SHEET_EXERCISE_MIN} exercise to save`;
  }
  if (exercises.length > SHEET_EXERCISE_MAX) {
    return `Maximum ${SHEET_EXERCISE_MAX} exercises per sheet`;
  }

  const ids = exercises.map((item) => item.exercise_id);
  const uniqueIds = new Set(ids);
  if (uniqueIds.size !== ids.length) {
    return 'Duplicate exercise in the same sheet is not allowed';
  }

  return undefined;
}

export function validateSheetForm(
  name: string,
  exercises: SheetExerciseInput[],
): SheetFormErrors {
  const errors: SheetFormErrors = {};
  const nameError = validateSheetName(name);
  const exercisesError = validateSheetExercises(exercises);

  if (nameError) {
    errors.name = nameError;
  }
  if (exercisesError) {
    errors.exercises = exercisesError;
  }

  return errors;
}

export function formatSheetSubtitle(sheet: {
  id: number;
  created_at: string;
  exercise_count: number;
}): string {
  const date = new Date(sheet.created_at);
  const formatted = date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
  return `#${sheet.id} · ${formatted} · ${sheet.exercise_count} exercises`;
}

export function parsePositiveInt(value: string, fallback: number): number {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < 0) {
    return fallback;
  }
  return parsed;
}

export function parseWeight(value: string, fallback: number): number {
  const parsed = Number.parseFloat(value.replace(',', '.'));
  if (Number.isNaN(parsed) || parsed < 0) {
    return fallback;
  }
  return parsed;
}

export function validateWorkoutWeight(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Informe o peso utilizado';
  }

  const parsed = Number.parseFloat(trimmed.replace(',', '.'));
  if (Number.isNaN(parsed)) {
    return 'Peso deve ser numérico';
  }

  if (parsed <= 0) {
    return 'Peso deve ser maior que zero';
  }

  return undefined;
}

export function calculateSetVolume(weight: number, repetitions: number): number {
  return weight * repetitions;
}
