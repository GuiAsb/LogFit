import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { migrateDbIfNeeded } from '@/db/migrations';
import { colors } from '@/theme';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="logfit.db" onInit={migrateDbIfNeeded}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Meus Treinos' }} />
        <Stack.Screen name="routine/[id]" options={{ title: 'Divisão' }} />
        <Stack.Screen name="workout/[routineId]" options={{ title: 'Treino' }} />
      </Stack>
    </SQLiteProvider>
  );
}
