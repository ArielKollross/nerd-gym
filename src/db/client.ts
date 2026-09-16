import * as SQLite from 'expo-sqlite';

const DB_NAME = 'nerdgym.db';
const INITIAL_MIGRATION = 1;
const WORKOUT_MIGRATION = 2;

const SCHEMA_MIGRATIONS_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS schema_migrations (
  version INTEGER PRIMARY KEY NOT NULL,
  applied_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`;

const INITIAL_SQL = `
${SCHEMA_MIGRATIONS_TABLE_SQL}

CREATE TABLE IF NOT EXISTS workout_sheets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS exercises (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sheet_exercises (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sheet_id INTEGER NOT NULL,
  exercise_id INTEGER NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  repetitions INTEGER NOT NULL DEFAULT 10,
  rest_seconds INTEGER NOT NULL DEFAULT 60,
  current_weight REAL NOT NULL DEFAULT 0,
  FOREIGN KEY (sheet_id) REFERENCES workout_sheets(id) ON DELETE CASCADE,
  FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE RESTRICT,
  UNIQUE(sheet_id, exercise_id)
);

CREATE INDEX IF NOT EXISTS idx_exercises_name ON exercises(name);
CREATE INDEX IF NOT EXISTS idx_sheet_exercises_sheet_order ON sheet_exercises(sheet_id, sort_order);
`;

const WORKOUT_SQL = `
CREATE TABLE IF NOT EXISTS workout_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sheet_id INTEGER NOT NULL,
  started_at TEXT NOT NULL DEFAULT (datetime('now')),
  completed_at TEXT,
  total_volume REAL NOT NULL DEFAULT 0,
  FOREIGN KEY (sheet_id) REFERENCES workout_sheets(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS workout_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER NOT NULL,
  sheet_exercise_id INTEGER NOT NULL,
  exercise_id INTEGER NOT NULL,
  weight REAL NOT NULL DEFAULT 0,
  repetitions INTEGER NOT NULL DEFAULT 0,
  volume REAL NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'completed' CHECK(status IN ('completed', 'skipped')),
  completed_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (session_id) REFERENCES workout_sessions(id) ON DELETE CASCADE,
  FOREIGN KEY (sheet_exercise_id) REFERENCES sheet_exercises(id) ON DELETE RESTRICT,
  FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_workout_sessions_sheet ON workout_sessions(sheet_id);
CREATE INDEX IF NOT EXISTS idx_workout_logs_session ON workout_logs(session_id);
CREATE INDEX IF NOT EXISTS idx_workout_logs_completed_at ON workout_logs(completed_at);
CREATE INDEX IF NOT EXISTS idx_workout_logs_sheet_exercise ON workout_logs(sheet_exercise_id);
`;

let dbInstance: SQLite.SQLiteDatabase | null = null;
let initPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function getAppliedVersion(database: SQLite.SQLiteDatabase): Promise<number> {
  const row = await database.getFirstAsync<{ version: number }>(
    'SELECT MAX(version) AS version FROM schema_migrations',
  );
  return row?.version ?? 0;
}

async function runMigrations(database: SQLite.SQLiteDatabase): Promise<void> {
  await database.execAsync(SCHEMA_MIGRATIONS_TABLE_SQL);
  const currentVersion = await getAppliedVersion(database);

  if (currentVersion < INITIAL_MIGRATION) {
    await database.withTransactionAsync(async () => {
      await database.execAsync(INITIAL_SQL);
      await database.runAsync(
        'INSERT INTO schema_migrations (version) VALUES (?)',
        INITIAL_MIGRATION,
      );
    });
  }

  if (currentVersion < WORKOUT_MIGRATION) {
    await database.withTransactionAsync(async () => {
      await database.execAsync(WORKOUT_SQL);
      await database.runAsync(
        'INSERT INTO schema_migrations (version) VALUES (?)',
        WORKOUT_MIGRATION,
      );
    });
  }
}

export async function initDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) {
    return dbInstance;
  }

  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    const database = await SQLite.openDatabaseAsync(DB_NAME);
    await database.execAsync('PRAGMA foreign_keys = ON;');
    await runMigrations(database);
    dbInstance = database;
    return database;
  })();

  return initPromise;
}

export function getDatabase(): SQLite.SQLiteDatabase {
  if (!dbInstance) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return dbInstance;
}
