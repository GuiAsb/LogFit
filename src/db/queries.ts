import type { SQLiteDatabase } from 'expo-sqlite';

export type RoutineSummary = {
  id: number;
  name: string;
  focus: string | null;
  exercise_count: number;
  last_done: string | null;
};

export type RoutineExercise = {
  id: number;
  exercise_id: number;
  name: string;
  technique: string | null;
  warmup_sets: string | null;
  working_sets: number;
  reps_min: number | null;
  reps_max: number | null;
  early_rpe: string | null;
  last_rpe: string | null;
  rest_min: number | null;
  rest_max: number | null;
  substitution1: string | null;
  substitution2: string | null;
  notes: string | null;
};

export type SetLog = { set_index: number; weight: number | null; reps: number };

export type WorkoutSummary = {
  id: number;
  routine_name: string | null;
  started_at: string;
  set_count: number;
};

export function getRoutines(db: SQLiteDatabase) {
  return db.getAllAsync<RoutineSummary>(`
    SELECT r.id, r.name, r.focus,
           (SELECT COUNT(*) FROM routine_exercises re WHERE re.routine_id = r.id) AS exercise_count,
           (SELECT MAX(w.started_at) FROM workouts w WHERE w.routine_id = r.id) AS last_done
    FROM routines r
    ORDER BY r.position
  `);
}

export function getRoutine(db: SQLiteDatabase, id: number) {
  return db.getFirstAsync<{ id: number; name: string; focus: string | null }>(
    'SELECT id, name, focus FROM routines WHERE id = ?',
    id,
  );
}

export function getRoutineExercises(db: SQLiteDatabase, routineId: number) {
  return db.getAllAsync<RoutineExercise>(
    `SELECT re.*, e.name
     FROM routine_exercises re
     JOIN exercises e ON e.id = re.exercise_id
     WHERE re.routine_id = ?
     ORDER BY re.position`,
    routineId,
  );
}

/** Séries da última vez que o exercício foi feito (em qualquer divisão). */
export async function getLastSets(db: SQLiteDatabase, exerciseId: number): Promise<SetLog[]> {
  const last = await db.getFirstAsync<{ workout_id: number }>(
    `SELECT s.workout_id
     FROM set_logs s JOIN workouts w ON w.id = s.workout_id
     WHERE s.exercise_id = ?
     ORDER BY w.started_at DESC LIMIT 1`,
    exerciseId,
  );
  if (!last) return [];
  return db.getAllAsync<SetLog>(
    `SELECT set_index, weight, reps FROM set_logs
     WHERE workout_id = ? AND exercise_id = ? ORDER BY set_index`,
    last.workout_id,
    exerciseId,
  );
}

export function getRecentWorkouts(db: SQLiteDatabase, limit = 10) {
  return db.getAllAsync<WorkoutSummary>(
    `SELECT w.id, r.name AS routine_name, w.started_at,
            (SELECT COUNT(*) FROM set_logs s WHERE s.workout_id = w.id) AS set_count
     FROM workouts w LEFT JOIN routines r ON r.id = w.routine_id
     ORDER BY w.started_at DESC LIMIT ?`,
    limit,
  );
}

export type NewSet = { exerciseId: number; setIndex: number; weight: number | null; reps: number };

export async function saveWorkout(
  db: SQLiteDatabase,
  routineId: number,
  startedAt: string,
  sets: NewSet[],
): Promise<number> {
  let workoutId = 0;
  await db.withTransactionAsync(async () => {
    const result = await db.runAsync(
      'INSERT INTO workouts (routine_id, started_at, finished_at) VALUES (?, ?, ?)',
      routineId,
      startedAt,
      new Date().toISOString(),
    );
    workoutId = result.lastInsertRowId;
    for (const s of sets) {
      await db.runAsync(
        'INSERT INTO set_logs (workout_id, exercise_id, set_index, weight, reps) VALUES (?, ?, ?, ?, ?)',
        workoutId,
        s.exerciseId,
        s.setIndex,
        s.weight,
        s.reps,
      );
    }
  });
  return workoutId;
}
