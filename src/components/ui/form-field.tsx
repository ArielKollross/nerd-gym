import type { ReactNode } from 'react';

import { Text, View } from '@/tw';

type FormFieldProps = {
  label: string;
  error?: string;
  children: ReactNode;
};

export function FormField({ label, error, children }: FormFieldProps) {
  return (
    <View className="gap-2">
      <Text className="text-sm font-medium text-black dark:text-white">{label}</Text>
      {children}
      {error ? (
        <Text className="text-sm text-red-500">{error}</Text>
      ) : null}
    </View>
  );
}
