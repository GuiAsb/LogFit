import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Link, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { getRecentWorkouts, getRoutines, type RoutineSummary, type WorkoutSummary } from '@/db/queries';
import { colors, formatDate } from '@/theme';

export default function HomeScreen() {
  const db = useSQLiteContext();
  const [routines, setRoutines] = useState<RoutineSummary[]>([]);
  const [recent, setRecent] = useState<WorkoutSummary[]>([]);

  // Recarrega sempre que a tela volta a aparecer (ex: depois de salvar um treino)
  useFocusEffect(
    useCallback(() => {
      getRoutines(db).then(setRoutines);
      getRecentWorkouts(db).then(setRecent);
    }, [db]),
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.section}>Divisões</Text>
      {routines.map((r) => (
        <Link key={r.id} href={`/routine/${r.id}`} asChild>
          <Pressable style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{r.name}</Text>
              <Text style={styles.muted}>
                {r.focus ? `${r.focus} · ` : ''}
                {r.exercise_count} exercícios
              </Text>
            </View>
            <Text style={styles.muted}>{r.last_done ? formatDate(r.last_done) : 'nunca feito'}</Text>
          </Pressable>
        </Link>
      ))}

      <Text style={styles.section}>Últimos treinos</Text>
      {recent.length === 0 ? (
        <Text style={styles.muted}>Nenhum treino registrado ainda.</Text>
      ) : (
        recent.map((w) => (
          <View key={w.id} style={styles.row}>
            <Text style={styles.text}>{w.routine_name ?? 'Treino'}</Text>
            <Text style={styles.muted}>
              {formatDate(w.started_at)} · {w.set_count} séries
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 10 },
  section: { color: colors.text, fontSize: 20, fontWeight: '700', marginTop: 8 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
  },
  title: { color: colors.text, fontSize: 18, fontWeight: '600' },
  text: { color: colors.text },
  muted: { color: colors.muted },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
});
