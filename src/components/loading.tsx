import { View } from "@/tw";
import { ActivityIndicator } from 'react-native';

export function Loading() {
  return (
    <View className="flex-1 items-center justify-center bg-white dark:bg-black">
        <ActivityIndicator size="large" />
    </View>
  );
}