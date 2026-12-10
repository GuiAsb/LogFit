import type { SQLiteDatabase } from 'expo-sqlite';

// Programa inicial (baseado na planilha do Excel).
// Formato de cada exercício:
// [nome, técnica, aquecimento, séries, repsMin, repsMax, descansoMin, descansoMax, substituição 1, substituição 2]
type SeedExercise = [string, string, string, number, number, number, number, number, string, string];

type SeedRoutine = { name: string; focus: string; exercises: SeedExercise[] };

export const SEED_PROGRAM: SeedRoutine[] = [
  {
    name: 'Upper',
    focus: 'Força',
    exercises: [
      ['45° Incline Barbell Press', 'Failure', '2-3', 3, 6, 8, 3, 5, '45° Incline DB Press', '45° Incline Machine Press'],
      ['Pec Deck', 'Failure', '1-2', 2, 8, 10, 1, 2, 'Pec Deck', 'Bottom-Half DB Flye'],
      ['Wide-Grip Pull-Up', 'Failure', '1-2', 3, 8, 10, 2, 3, 'Wide-Grip Lat Pulldown', 'Dual-Handle Lat Pulldown'],
      ['High-Cable Lateral Raise', 'Failure', '1-2', 2, 8, 10, 1, 2, 'High-Cable Cuffed Lateral', 'Lean-In DB Lateral Raise'],
      ['Single-Arm DB Row', 'Failure + LLPs', '1-2', 3, 6, 8, 2, 3, 'Smith Machine Row', 'Single-Arm Machine Row'],
      ['Overhead Cable Triceps Extension', 'Failure', '1', 2, 8, 10, 1, 2, 'Overhead Cable Triceps', 'DB Skull Crusher'],
      ['Bayesian Cable Curl', 'Failure', '1', 2, 8, 10, 1, 2, 'Seated Super-Bayesian High', 'Incline DB Stretch Curl'],
    ],
  },
  {
    name: 'Lower',
    focus: 'Força',
    exercises: [
      ['Lying Leg Curl', 'Failure + LLPs', '2', 2, 8, 10, 1, 2, 'Seated Leg Curl', 'Nordic Ham Curl'],
      ['Smith Machine Squat', 'Failure', '2-4', 3, 6, 8, 3, 5, 'DB Bulgarian Split Squat', 'High-Bar Back Squat'],
      ['Barbell RDL', 'Failure', '2-4', 3, 6, 8, 2, 3, 'DB RDL', 'Snatch-Grip RDL'],
      ['Leg Extension', 'Failure', '1-2', 2, 8, 10, 1, 2, 'Reverse Nordic', 'Sissy Squat'],
      ['Standing Calf Raise', 'Static Stretch (30s)', '1-2', 3, 10, 12, 1, 2, 'Seated Calf Raise', 'Leg Press Calf Press'],
      ['Cable Crunch', 'Failure', '1', 3, 10, 12, 1, 2, 'Decline Weighted Crunch', 'Machine Crunch'],
    ],
  },
  {
    name: 'Pull',
    focus: 'Hipertrofia',
    exercises: [
      ['Neutral-Grip Lat Pulldown', 'Failure', '2-3', 2, 10, 12, 2, 3, 'Neutral-Grip Pull-Up', 'Dual-Handle Lat Pulldown'],
      ['Chest-Supported Machine Row', 'Failure', '2-3', 3, 8, 10, 2, 3, 'Chest-Supported T-Bar Row', 'Incline Chest-Supported DB Row'],
      ['Neutral-Grip Seated Cable Row', 'Failure + LLPs', '1-2', 2, 10, 12, 2, 3, 'Helms Row', 'Meadows Row'],
      ['Rope Face Pull', 'Myo-reps', '1-2', 3, 10, 12, 1, 2, 'Rope Face Pull', 'Reverse Pec Deck'],
      ['DB Shrug', 'Failure', '1-2', 2, 10, 12, 1, 2, 'Cable Paused Shrug-In', 'DB Shrug'],
      ['EZ-Bar Cable Curl', 'Failure', '1', 3, 8, 10, 1, 2, 'EZ-Bar Curl', 'DB Curl'],
      ['EZ-Bar Preacher Curl', 'Myo-reps', '1', 2, 8, 10, 1, 2, 'DB Preacher Curl', 'DB Preacher Curl'],
    ],
  },
  {
    name: 'Push',
    focus: 'Hipertrofia',
    exercises: [
      ['Barbell Bench Press', 'Failure', '2-4', 3, 6, 8, 3, 5, 'Machine Chest Press', 'DB Bench Press'],
      ['Machine Shoulder Press', 'Failure', '2-3', 3, 8, 10, 2, 3, 'Cable Shoulder Press', 'Seated DB Shoulder Press'],
      ['Bottom-Half DB Flye', 'Failure', '1-2', 2, 10, 12, 1, 2, 'Bottom-Half Seated Cable Flye', 'Low-to-High Cable Crossover'],
      ['Lateral Raise', 'Myo-reps', '1-2', 3, 8, 10, 1, 2, 'High-Cable Cuffed Lateral', 'Lean-In DB Lateral Raise'],
      ['EZ-Bar Skull Crusher', 'Failure', '1', 3, 8, 10, 1, 2, 'Overhead Cable Triceps', 'DB Skull Crusher'],
      ['Cable Triceps Kickback', 'Myo-reps', '1', 2, 10, 12, 1, 2, 'DB Triceps Kickback', 'Bench Dip'],
      ['Roman Chair Leg Raise', 'Failure', '1-2', 3, 10, 15, 1, 2, 'Hanging Leg Raise', 'Modified Candlestick'],
    ],
  },
  {
    name: 'Legs',
    focus: 'Hipertrofia',
    exercises: [
      ['Leg Press', 'Failure', '2-4', 3, 8, 10, 2, 3, 'Smith Machine Static Lunge', 'DB Walking Lunge'],
      ['Seated Leg Curl', 'Failure + LLPs', '1-2', 3, 8, 10, 1, 2, 'Lying Leg Curl', 'Nordic Ham Curl'],
      ['Goblet Squat', 'Failure', '2-3', 2, 10, 12, 2, 3, 'DB Step-Up', 'Goblet Squat'],
      ['Leg Extension', 'Myo-reps', '1-2', 2, 10, 12, 1, 2, 'Reverse Nordic', 'Sissy Squat'],
      ['Machine Hip Adduction', 'Failure', '1-2', 3, 8, 10, 1, 2, 'Cable Hip Adduction', 'Copenhagen Hip Adduction'],
      ['Machine Hip Abduction', 'Failure', '1-2', 3, 8, 10, 1, 2, 'Cable Hip Abduction', 'Lateral Band Walk'],
      ['Standing Calf Raise', 'Static Stretch (30s)', '1-2', 3, 10, 12, 1, 2, 'Seated Calf Raise', 'Leg Press Calf Press'],
    ],
  },
];

async function getOrCreateExercise(db: SQLiteDatabase, name: string): Promise<number> {
  await db.runAsync('INSERT OR IGNORE INTO exercises (name) VALUES (?)', name);
  const row = await db.getFirstAsync<{ id: number }>('SELECT id FROM exercises WHERE name = ?', name);
  return row!.id;
}

export async function seedDatabase(db: SQLiteDatabase) {
  for (const [routineIndex, routine] of SEED_PROGRAM.entries()) {
    const { lastInsertRowId: routineId } = await db.runAsync(
      'INSERT INTO routines (name, focus, position) VALUES (?, ?, ?)',
      routine.name,
      routine.focus,
      routineIndex,
    );

    for (const [position, ex] of routine.exercises.entries()) {
      const [name, technique, warmup, sets, repsMin, repsMax, restMin, restMax, sub1, sub2] = ex;
      const exerciseId = await getOrCreateExercise(db, name);
      await db.runAsync(
        `INSERT INTO routine_exercises
           (routine_id, exercise_id, position, technique, warmup_sets, working_sets,
            reps_min, reps_max, early_rpe, last_rpe, rest_min, rest_max, substitution1, substitution2)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, '~8-9', '10', ?, ?, ?, ?)`,
        routineId, exerciseId, position, technique, warmup, sets,
        repsMin, repsMax, restMin, restMax, sub1, sub2,
      );
    }
  }
}
