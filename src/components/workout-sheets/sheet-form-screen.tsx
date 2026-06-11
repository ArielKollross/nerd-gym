import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { LegendList } from '@legendapp/list/react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActionButton } from '@/components/ui/action-button';
import { FormField } from '@/components/ui/form-field';
import { ExercisePickerModal } from '@/components/workout-sheets/exercise-picker-modal';
import { SheetExerciseRow } from '@/components/workout-sheets/sheet-exercise-row';
import { SHEET_EXERCISE_MAX } from '@/db/schema';
import { useSheetForm } from '@/hooks/use-sheet-form';
import { Text, TextInput, View } from '@/tw';

type SheetFormScreenProps = {
  sheetId?: number;
  onSaved: (id: number) => void;
  onCancel: () => void;
};

export function SheetFormScreen({ sheetId, onSaved, onCancel }: SheetFormScreenProps) {
  const insets = useSafeAreaInsets();
  const [pickerVisible, setPickerVisible] = useState(false);
  const {
    name,
    setName,
    exercises,
    isLoading,
    isSaving,
    errors,
    addExercise,
    removeExercise,
    updateExerciseParams,
    moveExercise,
    save,
  } = useSheetForm(sheetId);

  const handleSave = async () => {
    const id = await save();
    if (id) {
      onSaved(id);
    }
  };

  const canAddExercise = exercises.length < SHEET_EXERCISE_MAX;

  const handleOpenPicker = () => {
    if (!canAddExercise) {
      return;
    }
    setPickerVisible(true);
  };

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white dark:bg-black">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, paddingBottom: insets.bottom }}>
      <View className="flex-1 gap-4 bg-white px-4 pt-4 dark:bg-black">
        <FormField label="Sheet name" error={errors.name}>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Back Workout"
            placeholderTextColor="#60646C"
            className="rounded-xl bg-[#F0F0F3] px-4 py-3 text-black dark:bg-[#212225] dark:text-white"
          />
        </FormField>

        <View className="flex-row items-center justify-between">
          <Text className="text-base font-semibold text-black dark:text-white">
            Exercises ({exercises.length}/{SHEET_EXERCISE_MAX})
          </Text>
          <ActionButton
            label="Add"
            variant="secondary"
            disabled={!canAddExercise}
            onPress={handleOpenPicker}
          />
        </View>

        {!canAddExercise ? (
          <Text className="text-sm text-red-500">
            Maximum {SHEET_EXERCISE_MAX} exercises per sheet
          </Text>
        ) : null}

        {errors.exercises ? (
          <Text className="text-sm text-red-500">{errors.exercises}</Text>
        ) : null}

        <LegendList
          data={exercises}
          keyExtractor={(item) => item.tempId}
          estimatedItemSize={180}
          contentContainerStyle={{ gap: 12, paddingBottom: 24 }}
          renderItem={({ item, index }) => (
            <SheetExerciseRow
              item={item}
              index={index}
              total={exercises.length}
              onUpdate={updateExerciseParams}
              onRemove={removeExercise}
              onMove={moveExercise}
            />
          )}
          ListEmptyComponent={
            <Text className="py-8 text-center text-[#60646C] dark:text-[#B0B4BA]">
              Add at least one exercise to save this sheet
            </Text>
          }
        />

        <View className="flex-row gap-3 pb-4">
          <View className="flex-1">
            <ActionButton label="Cancel" variant="secondary" onPress={onCancel} />
          </View>
          <View className="flex-1">
            <ActionButton
              label={isSaving ? 'Saving...' : 'Save'}
              onPress={handleSave}
              disabled={isSaving}
            />
          </View>
        </View>
      </View>

      <ExercisePickerModal
        visible={pickerVisible}
        excludedExerciseIds={exercises.map((item) => item.exercise_id)}
        onClose={() => setPickerVisible(false)}
        onSelect={(exercise) =>
          addExercise({
            exercise_id: exercise.id,
            exercise_name: exercise.name,
            repetitions: 10,
            rest_seconds: 60,
            current_weight: 0,
          })
        }
      />
    </KeyboardAvoidingView>
  );
}
