import { Pressable, Text, View } from '@/tw';
import { formatSheetSubtitle } from '@/lib/workout-validation';
import type { WorkoutSheetWithCount } from '@/db/schema';

type HomeSheetCardProps = {
  sheet: WorkoutSheetWithCount;
  onStartWorkout: () => void;
};

export function HomeSheetCard({ sheet, onStartWorkout }: HomeSheetCardProps) {
  const canStart = sheet.exercise_count > 0;

  return (
    <View className="gap-3 rounded-2xl bg-[#F0F0F3] p-4 dark:bg-[#212225]">
      <View className="gap-1">
        <Text className="text-lg font-semibold text-black dark:text-white">{sheet.name}</Text>
        <Text className="text-sm text-[#60646C] dark:text-[#B0B4BA]">
          {formatSheetSubtitle(sheet)}
        </Text>
      </View>

      <Pressable
        onPress={onStartWorkout}
        disabled={!canStart}
        className={`rounded-xl px-4 py-3 active:opacity-80 ${
          canStart ? 'bg-[#208AEF]' : 'bg-[#E0E1E6] dark:bg-[#2E3135]'
        }`}>
        <Text
          className={`text-center text-base font-semibold ${
            canStart ? 'text-white' : 'text-[#60646C] dark:text-[#B0B4BA]'
          }`}>
          {canStart ? 'Iniciar Treino' : 'Adicione exercícios para iniciar'}
        </Text>
      </Pressable>
    </View>
  );
}
