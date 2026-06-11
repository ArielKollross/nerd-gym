import { Pressable, Text } from '@/tw';

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
};

const variantClasses = {
  primary: 'bg-[#208AEF]',
  secondary: 'bg-[#F0F0F3] dark:bg-[#212225]',
  danger: 'bg-red-500',
} as const;

const textClasses = {
  primary: 'text-white',
  secondary: 'text-black dark:text-white',
  danger: 'text-white',
} as const;

export function ActionButton({
  label,
  onPress,
  disabled = false,
  variant = 'primary',
}: PrimaryButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`rounded-xl px-4 py-3 active:opacity-80 ${variantClasses[variant]} ${disabled ? 'opacity-50' : ''}`}>
      <Text className={`text-center text-base font-semibold ${textClasses[variant]}`}>
        {label}
      </Text>
    </Pressable>
  );
}
