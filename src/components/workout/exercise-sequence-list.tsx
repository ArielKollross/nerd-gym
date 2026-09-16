import { LegendList } from '@legendapp/list/react-native';
import type { ReactNode } from 'react';

import type { SheetExerciseWithName } from '@/db/schema';
import type { ExerciseProgressStatus } from '@/hooks/use-guided-workout';
import { Text, View } from '@/tw';

type ExerciseSequenceListProps = {
  exercises: SheetExerciseWithName[];
  currentIndex: number;
  progress: ExerciseProgressStatus[];
  headerComponent?: ReactNode;
};

function ExerciseSequenceRow({
  item,
  index,
  currentIndex,
  status,
}: {
  item: SheetExerciseWithName;
  index: number;
  currentIndex: number;
  status: ExerciseProgressStatus;
}) {
  const isCurrent = index === currentIndex;
  const skippedText = status === 'skipped' ? 'Ignorado' : null;

  return (
    <View
      className={`flex-row items-center gap-3 rounded-2xl px-4 py-3 ${
        isCurrent
          ? 'bg-[#208AEF]/15 dark:bg-[#208AEF]/25'
          : 'bg-[#F0F0F3] dark:bg-[#212225]'
      }`}>
      <View
        className={`h-8 w-8 items-center justify-center rounded-full ${
          status === 'completed'
            ? 'bg-green-500'
            : status === 'skipped'
              ? 'bg-[#60646C]'
              : isCurrent
                ? 'bg-[#208AEF]'
                : 'bg-[#E0E1E6] dark:bg-[#2E3135]'
        }`}>
        <Text className="text-sm font-bold text-white">
          {status === 'completed' ? '✓' : status === 'skipped' ? '—' : index + 1}
        </Text>
      </View>

      <View className="flex-1 gap-1">
        <Text
          className={`text-base font-semibold ${
            status === 'skipped'
              ? 'text-[#60646C] line-through dark:text-[#B0B4BA]'
              : 'text-black dark:text-white'
          }`}>
          {item.exercise_name}
        </Text>
        <Text className="text-sm text-[#60646C] dark:text-[#B0B4BA]">
          {item.repetitions} reps · {item.rest_seconds}s descanso
        </Text>
        {skippedText ? (
          <Text className="text-xs text-[#60646C] dark:text-[#B0B4BA]">{skippedText}</Text>
        ) : null}
      </View>
    </View>
  );
}

export function ExerciseSequenceList({
  exercises,
  currentIndex,
  progress,
  headerComponent,
}: ExerciseSequenceListProps) {
  return (
    <LegendList
      data={exercises}
      keyExtractor={(item) => String(item.id)}
      estimatedItemSize={72}
      contentContainerStyle={{ gap: 8 }}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={headerComponent ? () => <>{headerComponent}</> : undefined}
      renderItem={({ item, index }) => (
        <ExerciseSequenceRow
          item={item}
          index={index}
          currentIndex={currentIndex}
          status={progress[index] ?? 'pending'}
        />
      )}
    />
  );
}
