import { Text, View } from '@/tw';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ProgressPlaceholderScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="flex-1 items-center justify-center bg-white px-6 dark:bg-black"
      style={{ paddingBottom: insets.bottom }}>
      <Text className="text-xl font-semibold text-black dark:text-white">Progress</Text>
      <Text className="mt-2 text-center text-[#60646C] dark:text-[#B0B4BA]">
        Contribution grid and charts coming in a future release.
      </Text>
    </View>
  );
}
