import { getDatabase } from '@/db/client';
import type {
  CreateWorkoutSheetInput,
  UpdateWorkoutSheetInput,
  WorkoutSheet,
  WorkoutSheetWithCount,
} from '@/db/schema';

export async function findAllWorkoutSheets(): Promise<WorkoutSheetWithCount[]> {
  const db = getDatabase();
  return db.getAllAsync<WorkoutSheetWithCount>(
    `SELECT ws.*, COUNT(se.id) AS exercise_count
     FROM workout_sheets ws
     LEFT JOIN sheet_exercises se ON se.sheet_id = ws.id
     GROUP BY ws.id
     ORDER BY ws.updated_at DESC`,
  );
}

export async function findWorkoutSheetById(id: number): Promise<WorkoutSheet | null> {
  const db = getDatabase();
  return db.getFirstAsync<WorkoutSheet>(
    'SELECT * FROM workout_sheets WHERE id = ?',
    id,
  );
}

export async function createWorkoutSheet(
  input: CreateWorkoutSheetInput,
): Promise<WorkoutSheet> {
  const db = getDatabase();
  const result = await db.runAsync(
    'INSERT INTO workout_sheets (name) VALUES (?)',
    input.name.trim(),
  );
  const sheet = await findWorkoutSheetById(result.lastInsertRowId);
  if (!sheet) {
    throw new Error('Failed to create workout sheet');
  }
  return sheet;
}

export async function updateWorkoutSheet(
  id: number,
  input: UpdateWorkoutSheetInput,
): Promise<WorkoutSheet> {
  const db = getDatabase();
  await db.runAsync(
    `UPDATE workout_sheets
     SET name = ?, updated_at = datetime('now')
     WHERE id = ?`,
    input.name.trim(),
    id,
  );
  const sheet = await findWorkoutSheetById(id);
  if (!sheet) {
    throw new Error('Workout sheet not found');
  }
  return sheet;
}

export async function deleteWorkoutSheet(id: number): Promise<void> {
  const db = getDatabase();
  await db.runAsync('DELETE FROM workout_sheets WHERE id = ?', id);
}

export async function touchWorkoutSheet(id: number): Promise<void> {
  const db = getDatabase();
  await db.runAsync(
    `UPDATE workout_sheets SET updated_at = datetime('now') WHERE id = ?`,
    id,
  );
}
