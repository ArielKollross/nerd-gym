import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActionButton } from '@/components/ui/action-button';
import { EmptyState } from '@/components/ui/empty-state';
import { FormField } from '@/components/ui/form-field';
import { useExercises } from '@/hooks/use-exercises';
import { validateExerciseName } from '@/lib/workout-validation';
import { findExerciseById } from '@/repositories/exercise.repository';
import { TextInput, View } from '@/tw';

export default function EditExerciseScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const exerciseId = Number(id);
  const { update } = useExercises();

  const [name, setName] = useState('');
  const [error, setError] = useState<string>();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState<string>();

  useEffect(() => {
    async function load() {
      if (Number.isNaN(exerciseId)) {
        setLoadError('Invalid exercise');
        setIsLoading(false);
        return;
      }

      const exercise = await findExerciseById(exerciseId);
      if (!exercise) {
        setLoadError('Exercise not found');
        setIsLoading(false);
        return;
      }

      setName(exercise.name);
      setIsLoading(false);
    }

    load();
  }, [exerciseId]);

  const handleSave = async () => {
    const validationError = validateExerciseName(name);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSaving(true);
    try {
      await update(exerciseId, name);
      router.back();
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white dark:bg-black">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (loadError) {
    return <EmptyState title="Exercise unavailable" description={loadError} />;
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, paddingBottom: insets.bottom }}>
      <View className="flex-1 gap-4 bg-white px-4 pt-4 dark:bg-black">
        <FormField label="Exercise name" error={error}>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Exercise name"
            placeholderTextColor="#60646C"
            className="rounded-xl bg-[#F0F0F3] px-4 py-3 text-black dark:bg-[#212225] dark:text-white"
          />
        </FormField>

        <View className="flex-row gap-3">
          <View className="flex-1">
            <ActionButton label="Cancel" variant="secondary" onPress={() => router.back()} />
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
    </KeyboardAvoidingView>
  );
}
