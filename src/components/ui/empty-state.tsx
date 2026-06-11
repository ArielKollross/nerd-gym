import { Pressable, Text, View } from '@/tw';

type EmptyStateProps = {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center gap-3 px-6 py-12">
      <Text className="text-center text-xl font-semibold text-black dark:text-white">
        {title}
      </Text>
      <Text className="text-center text-base text-[#60646C] dark:text-[#B0B4BA]">
        {description}
      </Text>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          className="mt-2 rounded-xl bg-[#208AEF] px-5 py-3 active:opacity-80">
          <Text className="text-base font-semibold text-white">{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
