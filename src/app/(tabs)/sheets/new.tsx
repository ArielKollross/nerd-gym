import { useRouter } from 'expo-router';

import { SheetFormScreen } from '@/components/workout-sheets/sheet-form-screen';

export default function NewSheetScreen() {
  const router = useRouter();

  return (
    <SheetFormScreen
      onSaved={(id) => router.replace(`/sheets/${id}`)}
      onCancel={() => router.back()}
    />
  );
}
