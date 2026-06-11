import { Stack } from 'expo-router';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';

export default function SheetsLayout() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        contentStyle: { backgroundColor: colors.background },
      }}>
      <Stack.Screen name="index" options={{ title: 'Workout Sheets' }} />
      <Stack.Screen name="new" options={{ title: 'New Sheet', presentation: 'modal' }} />
      <Stack.Screen name="[id]/index" options={{ title: 'Sheet Details' }} />
      <Stack.Screen name="[id]/edit" options={{ title: 'Edit Sheet', presentation: 'modal' }} />
    </Stack>
  );
}
