import { ActionButton } from '@/components/ui/action-button';
import { Text, View } from '@/tw';

type RestTimerOverlayProps = {
  remainingSeconds: number;
  onSkipRest: () => void;
};

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function RestTimerOverlay({ remainingSeconds, onSkipRest }: RestTimerOverlayProps) {
  return (
    <View className="absolute inset-0 z-50 items-center justify-center bg-black/90 px-6">
      <View className="w-full max-w-sm items-center gap-6">
        <Text className="text-lg font-medium text-white/80">Descanso</Text>
        <Text className="text-7xl font-bold text-white">{formatTime(remainingSeconds)}</Text>
        <Text className="text-center text-base text-white/70">
          O alarme tocará ao fim do descanso. No modo silencioso, apenas a vibração será usada.
        </Text>
        <View className="w-full">
          <ActionButton label="Pular Descanso" onPress={onSkipRest} variant="secondary" />
        </View>
      </View>
    </View>
  );
}
