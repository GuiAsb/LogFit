import type { SQLiteDatabase } from 'expo-sqlite';
import { seedDatabase } from './seed';

// Versão atual do schema. Para mudar o banco no futuro: incremente este
// número e adicione um novo bloco `if (version < N)` abaixo.
const DATABASE_VERSION = 1;

export async function migrateDbIfNeeded(db: SQLiteDatabase) {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;
  if (version >= DATABASE_VERSION) return;

  if (version < 1) {
    await db.execAsync(`
      CREATE TABLE exercises (
        id            INTEGER PRIMARY KEY AUTOINCREMENT,
        name          TEXT NOT NULL UNIQUE,
        muscle_group  TEXT
      );

      -- Uma "divisão" do treino (ex: Upper, Lower, Push...)
      CREATE TABLE routines (
        id        INTEGER PRIMARY KEY AUTOINCREMENT,
        name      TEXT NOT NULL,
        focus     TEXT,
        position  INTEGER NOT NULL DEFAULT 0
      );

      -- Exercício dentro de uma divisão, com as metas (séries, reps, descanso...)
      CREATE TABLE routine_exercises (
        id            INTEGER PRIMARY KEY AUTOINCREMENT,
        routine_id    INTEGER NOT NULL REFERENCES routines(id) ON DELETE CASCADE,
        exercise_id   INTEGER NOT NULL REFERENCES exercises(id),
        position      INTEGER NOT NULL DEFAULT 0,
        technique     TEXT,
        warmup_sets   TEXT,
        working_sets  INTEGER NOT NULL,
        reps_min      INTEGER,
        reps_max      INTEGER,
        early_rpe     TEXT,
        last_rpe      TEXT,
        rest_min      REAL,
        rest_max      REAL,
        substitution1 TEXT,
        substitution2 TEXT,
        notes         TEXT
      );

      -- Um treino realizado
      CREATE TABLE workouts (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        routine_id  INTEGER REFERENCES routines(id) ON DELETE SET NULL,
        started_at  TEXT NOT NULL,
        finished_at TEXT,
        notes       TEXT
      );

      -- Cada série registrada (peso x reps)
      CREATE TABLE set_logs (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        workout_id  INTEGER NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
        exercise_id INTEGER NOT NULL REFERENCES exercises(id),
        set_index   INTEGER NOT NULL,
        weight      REAL,
        reps        INTEGER NOT NULL,
        note        TEXT
      );

      CREATE INDEX idx_set_logs_exercise ON set_logs(exercise_id, workout_id);
    `);
    await seedDatabase(db);
    version = 1;
  }

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}
