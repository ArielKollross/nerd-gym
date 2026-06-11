import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { LegendList } from '@legendapp/list/react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/ui/empty-state';
import { findWorkoutSheetById } from '@/repositories/workout-sheet.repository';
import { findSheetExercisesBySheetId } from '@/repositories/sheet-exercise.repository';
import type { SheetExerciseWithName, WorkoutSheet } from '@/db/schema';
import { Pressable, Text, View } from '@/tw';

export default function SheetDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const sheetId = Number(id);

  const [sheet, setSheet] = useState<WorkoutSheet | null>(null);
  const [exercises, setExercises] = useState<SheetExerciseWithName[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (Number.isNaN(sheetId)) {
      setError('Invalid sheet');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const [sheetData, exerciseData] = await Promise.all([
        findWorkoutSheetById(sheetId),
        findSheetExercisesBySheetId(sheetId),
      ]);

      if (!sheetData) {
        setError('Sheet not found');
        return;
      }

      setSheet(sheetData);
      setExercises(exerciseData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load sheet');
    } finally {
      setIsLoading(false);
    }
  }, [sheetId]);

  useEffect(() => {
    load();
  }, [load]);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white dark:bg-black">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error || !sheet) {
    return <EmptyState title="Sheet unavailable" description={error ?? 'Not found'} />;
  }

  return (
    <View className="flex-1 bg-white dark:bg-black" style={{ paddingBottom: insets.bottom }}>
      <View className="gap-1 px-4 pb-4 pt-2">
        <Text className="text-2xl font-bold text-black dark:text-white">{sheet.name}</Text>
        <Text className="text-sm text-[#60646C] dark:text-[#B0B4BA]">
          {exercises.length} exercise{exercises.length === 1 ? '' : 's'}
        </Text>
        <Pressable
          onPress={() => router.push(`/sheets/${sheet.id}/edit`)}
          className="mt-2 self-start rounded-xl bg-[#F0F0F3] px-4 py-2 active:opacity-80 dark:bg-[#212225]">
          <Text className="text-sm font-semibold text-black dark:text-white">Edit Sheet</Text>
        </Pressable>
      </View>

      <LegendList
        data={exercises}
        keyExtractor={(item) => String(item.id)}
        estimatedItemSize={96}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24, gap: 12 }}
        renderItem={({ item, index }) => (
          <View className="gap-2 rounded-2xl bg-[#F0F0F3] p-4 dark:bg-[#212225]">
            <Text className="text-base font-semibold text-black dark:text-white">
              {index + 1}. {item.exercise_name}
            </Text>
            <Text className="text-sm text-[#60646C] dark:text-[#B0B4BA]">
              {item.repetitions} reps · {item.rest_seconds}s rest · {item.current_weight} kg
            </Text>
          </View>
        )}
        ListEmptyComponent={
          <Text className="py-8 text-center text-[#60646C] dark:text-[#B0B4BA]">
            No exercises in this sheet
          </Text>
        }
      />
    </View>
  );
}
