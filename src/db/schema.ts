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

export type WorkoutLogStatus = 'completed' | 'skipped';

export type WorkoutSession = {
  id: number;
  sheet_id: number;
  started_at: string;
  completed_at: string | null;
  total_volume: number;
};

export type WorkoutLog = {
  id: number;
  session_id: number;
  sheet_exercise_id: number;
  exercise_id: number;
  weight: number;
  repetitions: number;
  volume: number;
  status: WorkoutLogStatus;
  completed_at: string;
};

export type WorkoutLogWithExercise = WorkoutLog & {
  exercise_name: string;
};

export type CreateWorkoutLogInput = {
  session_id: number;
  sheet_exercise_id: number;
  exercise_id: number;
  weight: number;
  repetitions: number;
  volume: number;
  status: WorkoutLogStatus;
};

export const SHEET_NAME_MIN_LENGTH = 3;
export const SHEET_EXERCISE_MIN = 1;
export const SHEET_EXERCISE_MAX = 20;
