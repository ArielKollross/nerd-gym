import { useState } from 'react';
import { Modal, KeyboardAvoidingView, Platform } from 'react-native';
import { LegendList } from '@legendapp/list/react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActionButton } from '@/components/ui/action-button';
import { FormField } from '@/components/ui/form-field';
import { useExercises } from '@/hooks/use-exercises';
import { validateExerciseName } from '@/lib/workout-validation';
import { Pressable, Text, TextInput, View } from '@/tw';
import type { Exercise } from '@/db/schema';

type ExercisePickerModalProps = {
  visible: boolean;
  excludedExerciseIds: number[];
  onClose: () => void;
  onSelect: (exercise: Exercise) => void;
};

export function ExercisePickerModal({
  visible,
  excludedExerciseIds,
  onClose,
  onSelect,
}: ExercisePickerModalProps) {
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [newExerciseName, setNewExerciseName] = useState('');
  const [createError, setCreateError] = useState<string>();
  const { exercises, isLoading, create } = useExercises(search);

  const availableExercises = exercises.filter(
    (exercise) => !excludedExerciseIds.includes(exercise.id),
  );

  const handleCreate = async () => {
    const error = validateExerciseName(newExerciseName);
    if (error) {
      setCreateError(error);
      return;
    }

    const exercise = await create(newExerciseName);
    setNewExerciseName('');
    setCreateError(undefined);
    onSelect(exercise);
    onClose();
  };

  const handleClose = () => {
    setSearch('');
    setNewExerciseName('');
    setCreateError(undefined);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <View className="flex-1 gap-4 bg-white px-4 dark:bg-black">
          <View className="flex-row items-center justify-between pt-2">
            <Text className="text-xl font-semibold text-black dark:text-white">
              Add Exercise
            </Text>
            <Pressable onPress={handleClose} hitSlop={8}>
              <Text className="text-base font-medium text-[#208AEF]">Close</Text>
            </Pressable>
          </View>

          <FormField label="Search library">
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search exercises..."
              placeholderTextColor="#60646C"
              className="rounded-xl bg-[#F0F0F3] px-4 py-3 text-black dark:bg-[#212225] dark:text-white"
            />
          </FormField>

          <View className="gap-2">
            <FormField label="Or create new" error={createError}>
              <View className="flex-row gap-2">
                <TextInput
                  value={newExerciseName}
                  onChangeText={setNewExerciseName}
                  placeholder="Exercise name"
                  placeholderTextColor="#60646C"
                  className="flex-1 rounded-xl bg-[#F0F0F3] px-4 py-3 text-black dark:bg-[#212225] dark:text-white"
                />
                <ActionButton label="Create" onPress={handleCreate} />
              </View>
            </FormField>
          </View>

          <Text className="text-sm font-medium text-[#60646C] dark:text-[#B0B4BA]">
            {isLoading ? 'Loading...' : `${availableExercises.length} exercises`}
          </Text>

          <LegendList
            data={availableExercises}
            keyExtractor={(item) => String(item.id)}
            estimatedItemSize={56}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  onSelect(item);
                  handleClose();
                }}
                className="mb-2 rounded-xl bg-[#F0F0F3] px-4 py-3 active:opacity-80 dark:bg-[#212225]">
                <Text className="text-base text-black dark:text-white">{item.name}</Text>
              </Pressable>
            )}
            ListEmptyComponent={
              !isLoading ? (
                <Text className="py-8 text-center text-[#60646C] dark:text-[#B0B4BA]">
                  No exercises found
                </Text>
              ) : null
            }
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
