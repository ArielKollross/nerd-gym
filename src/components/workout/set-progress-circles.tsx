import { SymbolView } from 'expo-symbols';

import type { SetStatus } from '@/hooks/use-guided-workout';
import { useTheme } from '@/hooks/use-theme';
import { View } from '@/tw';

type SetProgressCirclesProps = {
  statuses: SetStatus[];
};

const COMPLETED_COLOR = '#22C55E';
const SKIPPED_COLOR = '#60646C';

function SetCircle({ status }: { status: SetStatus }) {
  const theme = useTheme();

  if (status === 'completed') {
    return (
      <SymbolView
        name={{
          ios: 'checkmark.circle.fill',
          android: 'check_circle',
          web: 'check_circle',
        }}
        size={32}
        tintColor={COMPLETED_COLOR}
      />
    );
  }

  if (status === 'skipped') {
    return (
      <SymbolView
        name={{
          ios: 'xmark.circle.fill',
          android: 'cancel',
          web: 'cancel',
        }}
        size={32}
        tintColor={SKIPPED_COLOR}
      />
    );
  }

  return (
    <SymbolView
      name={{
        ios: 'circle',
        android: 'radio_button_unchecked',
        web: 'radio_button_unchecked',
      }}
      size={32}
      tintColor={theme.textSecondary}
    />
  );
}

export function SetProgressCircles({ statuses }: SetProgressCirclesProps) {
  return (
    <View className="flex-row flex-wrap items-center justify-center gap-3">
      {statuses.map((status, index) => (
        <SetCircle key={`set-${index}`} status={status} />
      ))}
    </View>
  );
}
