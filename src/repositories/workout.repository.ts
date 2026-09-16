import { getDatabase } from '@/db/client';
import type {
  CreateWorkoutLogInput,
  WorkoutLog,
  WorkoutLogWithExercise,
  WorkoutSession,
} from '@/db/schema';
import { touchWorkoutSheet } from '@/repositories/workout-sheet.repository';

export async function createWorkoutSession(sheetId: number): Promise<WorkoutSession> {
  const db = getDatabase();
  const result = await db.runAsync(
    'INSERT INTO workout_sessions (sheet_id) VALUES (?)',
    sheetId,
  );

  const session = await findWorkoutSessionById(result.lastInsertRowId);
  if (!session) {
    throw new Error('Failed to create workout session');
  }

  return session;
}

export async function findWorkoutSessionById(id: number): Promise<WorkoutSession | null> {
  const db = getDatabase();
  return db.getFirstAsync<WorkoutSession>('SELECT * FROM workout_sessions WHERE id = ?', id);
}

export async function completeWorkoutSession(
  sessionId: number,
  totalVolume: number,
): Promise<void> {
  const db = getDatabase();
  await db.runAsync(
    `UPDATE workout_sessions
     SET completed_at = datetime('now'), total_volume = ?
     WHERE id = ?`,
    totalVolume,
    sessionId,
  );
}

export async function createWorkoutLog(input: CreateWorkoutLogInput): Promise<WorkoutLog> {
  const db = getDatabase();

  const result = await db.runAsync(
    `INSERT INTO workout_logs
     (session_id, sheet_exercise_id, exercise_id, weight, repetitions, volume, status)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    input.session_id,
    input.sheet_exercise_id,
    input.exercise_id,
    input.weight,
    input.repetitions,
    input.volume,
    input.status,
  );

  const log = await db.getFirstAsync<WorkoutLog>(
    'SELECT * FROM workout_logs WHERE id = ?',
    result.lastInsertRowId,
  );

  if (!log) {
    throw new Error('Failed to create workout log');
  }

  return log;
}

export async function findWorkoutLogsBySessionId(
  sessionId: number,
): Promise<WorkoutLogWithExercise[]> {
  const db = getDatabase();
  return db.getAllAsync<WorkoutLogWithExercise>(
    `SELECT wl.*, e.name AS exercise_name
     FROM workout_logs wl
     INNER JOIN exercises e ON e.id = wl.exercise_id
     WHERE wl.session_id = ?
     ORDER BY wl.completed_at ASC`,
    sessionId,
  );
}

export async function findLastWeightForSheetExercise(
  sheetExerciseId: number,
): Promise<number | null> {
  const db = getDatabase();
  const row = await db.getFirstAsync<{ weight: number }>(
    `SELECT weight FROM workout_logs
     WHERE sheet_exercise_id = ? AND status = 'completed' AND weight > 0
     ORDER BY completed_at DESC
     LIMIT 1`,
    sheetExerciseId,
  );

  return row?.weight ?? null;
}

export async function updateSheetExerciseWeight(
  sheetExerciseId: number,
  weight: number,
): Promise<void> {
  const db = getDatabase();
  const row = await db.getFirstAsync<{ sheet_id: number }>(
    'SELECT sheet_id FROM sheet_exercises WHERE id = ?',
    sheetExerciseId,
  );

  if (!row) {
    throw new Error('Sheet exercise not found');
  }

  await db.runAsync(
    'UPDATE sheet_exercises SET current_weight = ? WHERE id = ?',
    weight,
    sheetExerciseId,
  );
  await touchWorkoutSheet(row.sheet_id);
}
