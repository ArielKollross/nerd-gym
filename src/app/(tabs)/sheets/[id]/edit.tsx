import { useLocalSearchParams, useRouter } from 'expo-router';

import { SheetFormScreen } from '@/components/workout-sheets/sheet-form-screen';

export default function EditSheetScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const sheetId = Number(id);

  return (
    <SheetFormScreen
      sheetId={sheetId}
      onSaved={() => router.back()}
      onCancel={() => router.back()}
    />
  );
}
