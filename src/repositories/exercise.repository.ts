import { getDatabase } from '@/db/client';
import type { CreateExerciseInput, Exercise, UpdateExerciseInput } from '@/db/schema';

export async function findAllExercises(): Promise<Exercise[]> {
  const db = getDatabase();
  return db.getAllAsync<Exercise>('SELECT * FROM exercises ORDER BY name COLLATE NOCASE ASC');
}

export async function searchExercises(query: string): Promise<Exercise[]> {
  const db = getDatabase();
  const term = `%${query.trim()}%`;
  return db.getAllAsync<Exercise>(
    `SELECT * FROM exercises
     WHERE name LIKE ? COLLATE NOCASE
     ORDER BY name COLLATE NOCASE ASC`,
    term,
  );
}

export async function findExerciseById(id: number): Promise<Exercise | null> {
  const db = getDatabase();
  return db.getFirstAsync<Exercise>('SELECT * FROM exercises WHERE id = ?', id);
}

export async function createExercise(input: CreateExerciseInput): Promise<Exercise> {
  const db = getDatabase();
  console.log('input', input);

  const result = await db.runAsync(
    'INSERT INTO exercises (name) VALUES (?)',
    input.name.trim(),
  );
  const exercise = await findExerciseById(result.lastInsertRowId);
  if (!exercise) {
    throw new Error('Failed to create exercise');
  }

  console.log('exercise', exercise);
  return exercise;
}

export async function updateExercise(
  id: number,
  input: UpdateExerciseInput,
): Promise<Exercise> {
  const db = getDatabase();
  await db.runAsync(
    `UPDATE exercises
     SET name = ?, updated_at = datetime('now')
     WHERE id = ?`,
    input.name.trim(),
    id,
  );
  const exercise = await findExerciseById(id);
  if (!exercise) {
    throw new Error('Exercise not found');
  }
  return exercise;
}

export async function deleteExercise(id: number): Promise<void> {
  const db = getDatabase();
  await db.runAsync('DELETE FROM exercises WHERE id = ?', id);
}
