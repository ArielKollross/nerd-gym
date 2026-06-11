import { Stack } from 'expo-router';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';

export default function ExercisesLayout() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        contentStyle: { backgroundColor: colors.background },
      }}>
      <Stack.Screen name="index" options={{ title: 'Exercise Library' }} />
      <Stack.Screen name="new" options={{ title: 'New Exercise', presentation: 'modal' }} />
      <Stack.Screen name="[id]/edit" options={{ title: 'Edit Exercise', presentation: 'modal' }} />
    </Stack>
  );
}
