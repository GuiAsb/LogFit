import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Link, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { getRoutine, getRoutineExercises, type RoutineExercise } from '@/db/queries';
import { colors, formatReps, formatRest } from '@/theme';

export default function RoutineScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const routineId = Number(id);
  const db = useSQLiteContext();
  const [name, setName] = useState('');
  const [exercises, setExercises] = useState<RoutineExercise[]>([]);

  useEffect(() => {
    getRoutine(db, routineId).then((r) => setName(r ? `${r.name}${r.focus ? ` (${r.focus})` : ''}` : ''));
    getRoutineExercises(db, routineId).then(setExercises);
  }, [db, routineId]);

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ title: name }} />
      <FlatList
        data={exercises}
        keyExtractor={(e) => String(e.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item, index }) => (
          <View style={styles.card}>
            <Text style={styles.title}>
              {index + 1}. {item.name}
            </Text>
            <Text style={styles.target}>
              {item.working_sets} × {formatReps(item.reps_min, item.reps_max)} reps
              {'  ·  '}descanso {formatRest(item.rest_min, item.rest_max)}
            </Text>
            <Text style={styles.muted}>
              Aquecimento: {item.warmup_sets ?? '-'} · Última série: {item.technique ?? '-'}
            </Text>
            {(item.substitution1 || item.substitution2) && (
              <Text style={styles.muted}>
                Substituições: {[item.substitution1, item.substitution2].filter(Boolean).join(' / ')}
              </Text>
            )}
          </View>
        )}
      />
      <Link href={`/workout/${routineId}`} asChild>
        <Pressable style={styles.button}>
          <Text style={styles.buttonText}>Iniciar treino</Text>
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 10, paddingBottom: 100 },
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    gap: 4,
  },
  title: { color: colors.text, fontSize: 16, fontWeight: '600' },
  target: { color: colors.accent, fontWeight: '600' },
  muted: { color: colors.muted, fontSize: 13 },
  button: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 24,
    backgroundColor: colors.accent,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  buttonText: { color: colors.accentText, fontSize: 17, fontWeight: '700' },
});
