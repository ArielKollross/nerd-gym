import { LegendList } from '@legendapp/list/react-native';

import { ActionButton } from '@/components/ui/action-button';
import type { WorkoutLogWithExercise } from '@/db/schema';
import { Text, View } from '@/tw';

type WorkoutSummaryProps = {
  sheetName: string;
  totalVolume: number;
  completedCount: number;
  skippedCount: number;
  logs: WorkoutLogWithExercise[];
  onDone: () => void;
};

export function WorkoutSummary({
  sheetName,
  totalVolume,
  completedCount,
  skippedCount,
  logs,
  onDone,
}: WorkoutSummaryProps) {
  return (
    <View className="flex-1 gap-4 px-4 pt-2">
      <View className="gap-2">
        <Text className="text-sm font-medium text-[#60646C] dark:text-[#B0B4BA]">
          Treino concluído
        </Text>
        <Text className="text-2xl font-bold text-black dark:text-white">{sheetName}</Text>
      </View>

      <View className="flex-row gap-3">
        <View className="flex-1 gap-1 rounded-2xl bg-[#F0F0F3] p-4 dark:bg-[#212225]">
          <Text className="text-sm text-[#60646C] dark:text-[#B0B4BA]">Volume total</Text>
          <Text className="text-xl font-bold text-black dark:text-white">
            {totalVolume.toFixed(0)} kg
          </Text>
        </View>
        <View className="flex-1 gap-1 rounded-2xl bg-[#F0F0F3] p-4 dark:bg-[#212225]">
          <Text className="text-sm text-[#60646C] dark:text-[#B0B4BA]">Exercícios</Text>
          <Text className="text-xl font-bold text-black dark:text-white">
            {completedCount} ✓ · {skippedCount} —
          </Text>
        </View>
      </View>

      <Text className="text-base font-semibold text-black dark:text-white">Histórico desta sessão</Text>

      <LegendList
        data={logs}
        keyExtractor={(item) => String(item.id)}
        estimatedItemSize={64}
        contentContainerStyle={{ gap: 8, paddingBottom: 24 }}
        renderItem={({ item }) => (
          <View className="rounded-2xl bg-[#F0F0F3] px-4 py-3 dark:bg-[#212225]">
            <Text className="text-base font-semibold text-black dark:text-white">
              {item.exercise_name}
            </Text>
            {item.status === 'completed' ? (
              <Text className="text-sm text-[#60646C] dark:text-[#B0B4BA]">
                {item.weight} kg × {item.repetitions} reps = {item.volume} kg
              </Text>
            ) : (
              <Text className="text-sm text-[#60646C] dark:text-[#B0B4BA]">Não realizado</Text>
            )}
          </View>
        )}
      />

      <ActionButton label="Voltar para Home" onPress={onDone} />
    </View>
  );
}
