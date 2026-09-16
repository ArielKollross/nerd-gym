import { ActionButton } from '@/components/ui/action-button';
import { FormField } from '@/components/ui/form-field';
import { SetProgressCircles } from '@/components/workout/set-progress-circles';
import type { SheetExerciseWithName } from '@/db/schema';
import type { SetStatus } from '@/hooks/use-guided-workout';
import { Text, TextInput, View } from '@/tw';

type CurrentExercisePanelProps = {
  exercise: SheetExerciseWithName;
  setStatuses: SetStatus[];
  weightInput: string;
  weightError: string | null;
  isSubmitting: boolean;
  isResting: boolean;
  onWeightChange: (value: string) => void;
  onCompleteSet: () => void;
  onSkipExercise: () => void;
};

function hasPendingSets(setStatuses: SetStatus[]): boolean {
  return setStatuses.some((status) => status === 'pending');
}

export function CurrentExercisePanel({
  exercise,
  setStatuses,
  weightInput,
  weightError,
  isSubmitting,
  isResting,
  onWeightChange,
  onCompleteSet,
  onSkipExercise,
}: CurrentExercisePanelProps) {
  const canCompleteSet = hasPendingSets(setStatuses) && !isResting && !isSubmitting;
  const inputsDisabled = isSubmitting || isResting;

  return (
    <View className="gap-4 rounded-2xl bg-[#F0F0F3] p-4 dark:bg-[#212225]">
      <View className="gap-1">
        <Text className="text-sm font-medium text-[#60646C] dark:text-[#B0B4BA]">
          Exercício atual
        </Text>
        <Text className="text-2xl font-bold text-black dark:text-white">
          {exercise.exercise_name}
        </Text>
        <Text className="text-base text-[#60646C] dark:text-[#B0B4BA]">
          Repetições: {exercise.repetitions}
        </Text>
        <Text className="text-base text-[#60646C] dark:text-[#B0B4BA]">
          Descanso: {exercise.rest_seconds}s
        </Text>
      </View>

      <View className="gap-2">
        <Text className="text-sm font-medium text-[#60646C] dark:text-[#B0B4BA]">
          Séries ({setStatuses.filter((status) => status === 'completed').length}/{setStatuses.length})
        </Text>
        <SetProgressCircles statuses={setStatuses} />
      </View>

      <FormField label="Peso (kg)" error={weightError ?? undefined}>
        <TextInput
          value={weightInput}
          onChangeText={onWeightChange}
          keyboardType="decimal-pad"
          placeholder="0"
          editable={!inputsDisabled}
          className="rounded-xl bg-white px-3 py-3 text-lg text-black dark:bg-[#2E3135] dark:text-white"
        />
      </FormField>

      <View className="gap-2">
        <ActionButton
          label="Concluir Série"
          onPress={onCompleteSet}
          disabled={!canCompleteSet}
        />
        <ActionButton
          label="Pular Exercício"
          onPress={onSkipExercise}
          disabled={isSubmitting}
          variant="secondary"
        />
      </View>
    </View>
  );
}
