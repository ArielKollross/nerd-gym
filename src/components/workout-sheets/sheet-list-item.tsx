import { Alert } from 'react-native';
import Swipeable from 'react-native-gesture-handler/Swipeable';

import { Pressable, Text, View } from '@/tw';
import { formatSheetSubtitle } from '@/lib/workout-validation';
import type { WorkoutSheetWithCount } from '@/db/schema';

type SheetListItemProps = {
  sheet: WorkoutSheetWithCount;
  onPress: () => void;
  onDelete: () => void;
};

function DeleteAction({ onDelete }: { onDelete: () => void }) {
  return (
    <Pressable
      onPress={onDelete}
      className="mb-3 w-24 items-center justify-center rounded-2xl bg-red-500 active:opacity-80">
      <Text className="text-sm font-semibold text-white">Delete</Text>
    </Pressable>
  );
}

export function SheetListItem({ sheet, onPress, onDelete }: SheetListItemProps) {
  const confirmDelete = () => {
    Alert.alert('Delete sheet', `Remove "${sheet.name}"? Exercises will stay in the library.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: onDelete },
    ]);
  };

  return (
    <Swipeable
      overshootRight={false}
      renderRightActions={() => <DeleteAction onDelete={confirmDelete} />}>
      <Pressable
        onPress={onPress}
        className="mb-3 flex-row items-center gap-3 rounded-2xl bg-[#F0F0F3] px-4 py-4 active:opacity-80 dark:bg-[#212225]">
        <View className="flex-1 gap-1">
          <Text className="text-lg font-semibold text-black dark:text-white">{sheet.name}</Text>
          <Text className="text-sm text-[#60646C] dark:text-[#B0B4BA]">
            {formatSheetSubtitle(sheet)}
          </Text>
        </View>
      </Pressable>
    </Swipeable>
  );
}
