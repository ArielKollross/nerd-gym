import { TextInput, View, Text, Pressable } from '@/tw';
import { FormField } from '@/components/ui/form-field';
import { parsePositiveInt, parseWeight } from '@/lib/workout-validation';
import type { SheetFormExercise } from '@/hooks/use-sheet-form';

type SheetExerciseRowProps = {
  item: SheetFormExercise;
  index: number;
  total: number;
  onUpdate: (tempId: string, patch: Partial<SheetFormExercise>) => void;
  onRemove: (tempId: string) => void;
  onMove: (tempId: string, direction: 'up' | 'down') => void;
};

export function SheetExerciseRow({
  item,
  index,
  total,
  onUpdate,
  onRemove,
  onMove,
}: SheetExerciseRowProps) {
  return (
    <View className="gap-3 rounded-2xl border border-[#E0E1E6] p-4 dark:border-[#2E3135]">
      <View className="flex-row items-start justify-between gap-2">
        <View className="flex-1 gap-1">
          <Text className="text-base font-semibold text-black dark:text-white">
            {index + 1}. {item.exercise_name}
          </Text>
        </View>
        <Pressable onPress={() => onRemove(item.tempId)} hitSlop={8}>
          <Text className="text-sm font-medium text-red-500">Remove</Text>
        </Pressable>
      </View>

      <View className="flex-row gap-2">
        <View className="flex-1">
          <FormField label="Reps">
            <TextInput
              value={String(item.repetitions)}
              onChangeText={(value) =>
                onUpdate(item.tempId, { repetitions: parsePositiveInt(value, item.repetitions) })
              }
              keyboardType="number-pad"
              className="rounded-xl bg-white px-3 py-2 text-black dark:bg-[#2E3135] dark:text-white"
            />
          </FormField>
        </View>
        <View className="flex-1">
          <FormField label="Rest (s)">
            <TextInput
              value={String(item.rest_seconds)}
              onChangeText={(value) =>
                onUpdate(item.tempId, { rest_seconds: parsePositiveInt(value, item.rest_seconds) })
              }
              keyboardType="number-pad"
              className="rounded-xl bg-white px-3 py-2 text-black dark:bg-[#2E3135] dark:text-white"
            />
          </FormField>
        </View>
        <View className="flex-1">
          <FormField label="Weight (kg)">
            <TextInput
              value={String(item.current_weight)}
              onChangeText={(value) =>
                onUpdate(item.tempId, { current_weight: parseWeight(value, item.current_weight) })
              }
              keyboardType="decimal-pad"
              className="rounded-xl bg-white px-3 py-2 text-black dark:bg-[#2E3135] dark:text-white"
            />
          </FormField>
        </View>
      </View>

      <View className="flex-row gap-2">
        <Pressable
          onPress={() => onMove(item.tempId, 'up')}
          disabled={index === 0}
          className={`flex-1 rounded-xl bg-[#F0F0F3] py-2 dark:bg-[#2E3135] ${index === 0 ? 'opacity-40' : 'active:opacity-80'}`}>
          <Text className="text-center text-sm font-medium text-black dark:text-white">Up</Text>
        </Pressable>
        <Pressable
          onPress={() => onMove(item.tempId, 'down')}
          disabled={index === total - 1}
          className={`flex-1 rounded-xl bg-[#F0F0F3] py-2 dark:bg-[#2E3135] ${index === total - 1 ? 'opacity-40' : 'active:opacity-80'}`}>
          <Text className="text-center text-sm font-medium text-black dark:text-white">Down</Text>
        </Pressable>
      </View>
    </View>
  );
}
