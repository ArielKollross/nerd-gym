export type WorkoutSheet = {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
};

export type Exercise = {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
};

export type SheetExercise = {
  id: number;
  sheet_id: number;
  exercise_id: number;
  sort_order: number;
  repetitions: number;
  rest_seconds: number;
  current_weight: number;
};

export type SheetExerciseWithName = SheetExercise & {
  exercise_name: string;
};

export type WorkoutSheetWithCount = WorkoutSheet & {
  exercise_count: number;
};

export type CreateWorkoutSheetInput = {
  name: string;
};

export type UpdateWorkoutSheetInput = {
  name: string;
};

export type CreateExerciseInput = {
  name: string;
};

export type UpdateExerciseInput = {
  name: string;
};

export type SheetExerciseInput = {
  exercise_id: number;
  repetitions: number;
  rest_seconds: number;
  current_weight: number;
};

export const SHEET_NAME_MIN_LENGTH = 3;
export const SHEET_EXERCISE_MIN = 1;
export const SHEET_EXERCISE_MAX = 20;
