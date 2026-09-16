import { useState } from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActionButton } from '@/components/ui/action-button';
import { FormField } from '@/components/ui/form-field';
import { useExercises } from '@/hooks/use-exercises';
import { validateExerciseName } from '@/lib/workout-validation';
import { TextInput, View } from '@/tw';

export default function NewExerciseScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { create } = useExercises();
  const [name, setName] = useState('');
  const [error, setError] = useState<string>();
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    const validationError = validateExerciseName(name);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSaving(true);
    try {
      await create(name);
      router.back();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, paddingBottom: insets.bottom }}>
      <View className="flex-1 gap-4 bg-white px-4 pt-4 dark:bg-black">
        <FormField label="Nome do exercício" error={error}>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Bench Press"
            placeholderTextColor="#60646C"
            autoFocus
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
