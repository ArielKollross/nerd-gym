import { LegendList } from '@legendapp/list/react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/ui/empty-state';
import { SheetListItem } from '@/components/workout-sheets/sheet-list-item';
import { useWorkoutSheets } from '@/hooks/use-workout-sheets';
import { Pressable, Text, View } from '@/tw';
import { Loading } from '@/components/loading';

export default function SheetsListScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { sheets, isLoading, error, remove } = useWorkoutSheets();

  if (isLoading) {
    return <Loading />;
  }

  if (error) {
    return (
      <EmptyState title="Could not load sheets" description={error} />
    );
  }

  return (
    <View className="flex-1 bg-white dark:bg-black" style={{ paddingBottom: insets.bottom }}>
      <View className="flex-row items-center justify-between px-4 pb-2 pt-2">
        <Text className="text-sm text-[#60646C] dark:text-[#B0B4BA]">
          {sheets.length} sheet{sheets.length === 1 ? '' : 's'}
        </Text>
        <Pressable
          onPress={() => router.push('/sheets/new')}
          className="rounded-xl bg-[#208AEF] px-4 py-2 active:opacity-80">
          <Text className="text-sm font-semibold text-white">Nova ficha de treino</Text>
        </Pressable>
      </View>

      <LegendList
        data={sheets}
        recycleItems={false}
        keyExtractor={(item) => String(item.id)}
        estimatedItemSize={88}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: 24,
          gap: 12,
          flexGrow: sheets.length === 0 ? 1 : undefined,
        }}
        renderItem={({ item }) => (
          <SheetListItem
            sheet={item}
            onPress={() => router.push(`/sheets/${item.id}`)}
            onDelete={() => remove(item.id)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            title="No workout sheets yet"
            description="Create your first sheet to organize exercises, reps, rest, and weight."
            actionLabel="New Sheet"
            onAction={() => router.push('/sheets/new')}
          />
        }
      />
    </View>
  );
}
