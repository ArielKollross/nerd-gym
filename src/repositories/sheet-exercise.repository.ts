import { getDatabase } from '@/db/client';
import type { SheetExercise, SheetExerciseInput, SheetExerciseWithName } from '@/db/schema';
import { touchWorkoutSheet } from '@/repositories/workout-sheet.repository';

export async function findSheetExercisesBySheetId(
  sheetId: number,
): Promise<SheetExerciseWithName[]> {
  const db = getDatabase();
  return db.getAllAsync<SheetExerciseWithName>(
    `SELECT se.*, e.name AS exercise_name
     FROM sheet_exercises se
     INNER JOIN exercises e ON e.id = se.exercise_id
     WHERE se.sheet_id = ?
     ORDER BY se.sort_order ASC`,
    sheetId,
  );
}

export async function replaceSheetExercises(
  sheetId: number,
  exercises: SheetExerciseInput[],
): Promise<void> {
  const db = getDatabase();

  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM sheet_exercises WHERE sheet_id = ?', sheetId);

    for (let index = 0; index < exercises.length; index++) {
      const item = exercises[index];
      await db.runAsync(
        `INSERT INTO sheet_exercises
         (sheet_id, exercise_id, sort_order, repetitions, rest_seconds, current_weight)
         VALUES (?, ?, ?, ?, ?, ?)`,
        sheetId,
        item.exercise_id,
        index,
        item.repetitions,
        item.rest_seconds,
        item.current_weight,
      );
    }

    await touchWorkoutSheet(sheetId);
  });
}

export async function removeSheetExercise(sheetId: number, sheetExerciseId: number): Promise<void> {
  const db = getDatabase();
  await db.runAsync(
    'DELETE FROM sheet_exercises WHERE id = ? AND sheet_id = ?',
    sheetExerciseId,
    sheetId,
  );
  await touchWorkoutSheet(sheetId);
}

export async function findSheetExerciseById(id: number): Promise<SheetExercise | null> {
  const db = getDatabase();
  return db.getFirstAsync<SheetExercise>('SELECT * FROM sheet_exercises WHERE id = ?', id);
}

export async function hasDuplicateExercise(
  sheetId: number,
  exerciseId: number,
  excludeSheetExerciseId?: number,
): Promise<boolean> {
  const db = getDatabase();
  const row = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) AS count FROM sheet_exercises
     WHERE sheet_id = ? AND exercise_id = ?
     ${excludeSheetExerciseId ? 'AND id != ?' : ''}`,
    excludeSheetExerciseId
      ? [sheetId, exerciseId, excludeSheetExerciseId]
      : [sheetId, exerciseId],
  );
  return (row?.count ?? 0) > 0;
}
