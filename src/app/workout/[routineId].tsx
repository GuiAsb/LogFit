import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import {
  getLastSets,
  getRoutine,
  getRoutineExercises,
  saveWorkout,
  type NewSet,
  type RoutineExercise,
  type SetLog,
} from '@/db/queries';
import { colors, formatReps, formatWeight } from '@/theme';

type SetInput = { weight: string; reps: string };

/** Aceita "32,5" ou "32.5". Retorna null se vazio/inválido. */
function parseNumber(value: string): number | null {
  const n = Number(value.trim().replace(',', '.'));
  return value.trim() === '' || Number.isNaN(n) ? null : n;
}

/** Bateu o topo da faixa de reps em todas as séries da última vez? Então é hora de subir a carga. */
function shouldIncreaseLoad(exercise: RoutineExercise, last: SetLog[]) {
  if (exercise.reps_max == null || last.length < exercise.working_sets) return false;
  return last.every((s) => s.reps >= exercise.reps_max!);
}

export default function WorkoutScreen() {
  const { routineId } = useLocalSearchParams<{ routineId: string }>();
  const id = Number(routineId);
  const db = useSQLiteContext();
  const router = useRouter();
  const startedAt = useRef(new Date().toISOString()).current;

  const [title, setTitle] = useState('Treino');
  const [exercises, setExercises] = useState<RoutineExercise[]>([]);
  const [previous, setPrevious] = useState<Record<number, SetLog[]>>({});
  const [inputs, setInputs] = useState<Record<number, SetInput[]>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const routine = await getRoutine(db, id);
      if (routine) setTitle(routine.name);

      const list = await getRoutineExercises(db, id);
      setExercises(list);

      const prev: Record<number, SetLog[]> = {};
      const initial: Record<number, SetInput[]> = {};
      for (const ex of list) {
        prev[ex.exercise_id] = await getLastSets(db, ex.exercise_id);
        initial[ex.id] = Array.from({ length: ex.working_sets }, () => ({ weight: '', reps: '' }));
      }
      setPrevious(prev);
      setInputs(initial);
    })();
  }, [db, id]);

  function updateSet(routineExerciseId: number, index: number, field: keyof SetInput, value: string) {
    setInputs((current) => {
      const sets = [...(current[routineExerciseId] ?? [])];
      sets[index] = { ...sets[index], [field]: value };
      return { ...current, [routineExerciseId]: sets };
    });
  }

  function addSet(routineExerciseId: number) {
    setInputs((current) => ({
      ...current,
      [routineExerciseId]: [...(current[routineExerciseId] ?? []), { weight: '', reps: '' }],
    }));
  }

  async function handleSave() {
    const sets: NewSet[] = [];
    for (const ex of exercises) {
      (inputs[ex.id] ?? []).forEach((s, index) => {
        const reps = parseNumber(s.reps);
        if (reps == null || reps <= 0) return; // série não preenchida = ignorada
        sets.push({ exerciseId: ex.exercise_id, setIndex: index, weight: parseNumber(s.weight), reps });
      });
    }

    if (sets.length === 0) {
      Alert.alert('Nada para salvar', 'Preencha as repetições de pelo menos uma série.');
      return;
    }

    setSaving(true);
    try {
      await saveWorkout(db, id, startedAt, sets);
      router.back();
    } catch (error) {
      setSaving(false);
      Alert.alert('Erro ao salvar', String(error));
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ title }} />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {exercises.map((ex) => {
          const last = previous[ex.exercise_id] ?? [];
          return (
            <View key={ex.id} style={styles.card}>
              <Text style={styles.title}>{ex.name}</Text>
              <Text style={styles.muted}>
                Meta: {ex.working_sets} × {formatReps(ex.reps_min, ex.reps_max)} · {ex.technique ?? ''}
              </Text>
              {shouldIncreaseLoad(ex, last) && (
                <Text style={styles.hint}>↑ Você bateu o topo da faixa da última vez: suba a carga!</Text>
              )}

              <View style={styles.headerRow}>
                <Text style={[styles.headerCell, { width: 40 }]}>Série</Text>
                <Text style={[styles.headerCell, { flex: 1 }]}>Anterior</Text>
                <Text style={[styles.headerCell, { width: 72 }]}>kg</Text>
                <Text style={[styles.headerCell, { width: 62 }]}>Reps</Text>
              </View>

              {(inputs[ex.id] ?? []).map((set, index) => {
                const prev = last[index];
                return (
                  <View key={index} style={styles.setRow}>
                    <Text style={[styles.text, { width: 40 }]}>{index + 1}</Text>
                    <Text style={[styles.muted, { flex: 1 }]}>
                      {prev ? `${formatWeight(prev.weight)} × ${prev.reps}` : '-'}
                    </Text>
                    <TextInput
                      style={[styles.input, { width: 72 }]}
                      keyboardType="decimal-pad"
                      placeholder={prev?.weight != null ? String(prev.weight).replace('.', ',') : 'kg'}
                      placeholderTextColor={colors.muted}
                      value={set.weight}
                      onChangeText={(v) => updateSet(ex.id, index, 'weight', v)}
                    />
                    <TextInput
                      style={[styles.input, { width: 62 }]}
                      keyboardType="number-pad"
                      placeholder={prev ? String(prev.reps) : 'reps'}
                      placeholderTextColor={colors.muted}
                      value={set.reps}
                      onChangeText={(v) => updateSet(ex.id, index, 'reps', v)}
                    />
                  </View>
                );
              })}

              <Pressable onPress={() => addSet(ex.id)}>
                <Text style={styles.link}>+ adicionar série</Text>
              </Pressable>
            </View>
          );
        })}

        <Pressable style={[styles.button, saving && { opacity: 0.5 }]} onPress={handleSave} disabled={saving}>
          <Text style={styles.buttonText}>{saving ? 'Salvando...' : 'Finalizar treino'}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingBottom: 40 },
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    gap: 6,
  },
  title: { color: colors.text, fontSize: 16, fontWeight: '600' },
  text: { color: colors.text },
  muted: { color: colors.muted, fontSize: 13 },
  hint: { color: colors.warning, fontSize: 13, fontWeight: '600' },
  headerRow: { flexDirection: 'row', gap: 8, marginTop: 6 },
  headerCell: { color: colors.muted, fontSize: 12, fontWeight: '600' },
  setRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 8,
    color: colors.text,
    paddingVertical: 8,
    paddingHorizontal: 10,
    textAlign: 'center',
  },
  link: { color: colors.accent, marginTop: 4 },
  button: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: { color: colors.accentText, fontSize: 17, fontWeight: '700' },
});
