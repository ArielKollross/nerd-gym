import { useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { LegendList } from '@legendapp/list/react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/ui/empty-state';
import { useExercises } from '@/hooks/use-exercises';
import { Pressable, Text, TextInput, View } from '@/tw';

export default function ExercisesListScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const { exercises, isLoading, error } = useExercises(search);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white dark:bg-black">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error) {
    return <EmptyState title="Could not load exercises" description={error} />;
  }

  return (
    <View className="flex-1 bg-white dark:bg-black" style={{ paddingBottom: insets.bottom }}>
      <View className="gap-3 px-4 pb-2 pt-2">
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search exercises..."
          placeholderTextColor="#60646C"
          className="rounded-xl bg-[#F0F0F3] px-4 py-3 text-black dark:bg-[#212225] dark:text-white"
        />
        <View className="flex-row items-center justify-between">
          <Text className="text-sm text-[#60646C] dark:text-[#B0B4BA]">
            {exercises.length} exercise{exercises.length === 1 ? '' : 's'}
          </Text>
          <Pressable
            onPress={() => router.push('/exercises/new')}
            className="rounded-xl bg-[#208AEF] px-4 py-2 active:opacity-80">
            <Text className="text-sm font-semibold text-white">Novo Exercício</Text>
          </Pressable>
        </View>
      </View>

      <LegendList
        data={exercises}
        keyExtractor={(item) => String(item.id)}
        estimatedItemSize={64}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: 24,
          gap: 8,
          flexGrow: exercises.length === 0 ? 1 : undefined,
        }}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push(`/exercises/${item.id}/edit`)}
            className="rounded-xl bg-[#F0F0F3] px-4 py-3 active:opacity-80 dark:bg-[#212225]">
            <Text className="text-base text-black dark:text-white">{item.name}</Text>
          </Pressable>
        )}
        ListEmptyComponent={
          <EmptyState
            title="No exercises yet"
            description="Create exercises to reuse them across multiple workout sheets."
            actionLabel="New Exercise"
            onAction={() => router.push('/exercises/new')}
          />
        }
      />
    </View>
  );
}
