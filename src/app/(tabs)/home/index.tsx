import { LegendList } from '@legendapp/list/react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/ui/empty-state';
import { Loading } from '@/components/loading';
import { HomeSheetCard } from '@/components/workout/home-sheet-card';
import { useWorkoutSheets } from '@/hooks/use-workout-sheets';
import { Text, View } from '@/tw';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { sheets, isLoading, error } = useWorkoutSheets();

  if (isLoading) {
    return <Loading />;
  }

  if (error) {
    return <EmptyState title="Não foi possível carregar as fichas" description={error} />;
  }

  return (
    <View className="flex-1 bg-white dark:bg-black" style={{ paddingBottom: insets.bottom }}>
      <View className="gap-1 px-4 pb-4 pt-2">
        <Text className="text-2xl font-bold text-black dark:text-white">Iniciar treino</Text>
        <Text className="text-sm text-[#60646C] dark:text-[#B0B4BA]">
          Escolha uma ficha para começar sua sessão guiada.
        </Text>
      </View>

      <LegendList
        data={sheets}
        keyExtractor={(item) => String(item.id)}
        estimatedItemSize={140}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: 24,
          gap: 12,
          flexGrow: sheets.length === 0 ? 1 : undefined,
        }}
        renderItem={({ item }) => (
          <HomeSheetCard
            sheet={item}
            onStartWorkout={() => router.push(`/workout/${item.id}`)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            title="Nenhuma ficha cadastrada"
            description="Crie uma ficha na aba Treinos para começar a treinar."
          />
        }
      />
    </View>
  );
}
