import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button } from './Button';

type Props = { label: string; warning: string; confirmLabel: string; onConfirm: () => void; dark?: boolean };

export function StartOver({ label, warning, confirmLabel, onConfirm, dark }: Props) {
  const [asking, setAsking] = useState(false);
  if (!asking) return <Button quiet dark={dark} label={label} onPress={() => setAsking(true)} />;
  return (
    <View className="gap-3 rounded bg-night p-5">
      <Text className="font-sans text-lg text-moon">{warning}</Text>
      <Button label={confirmLabel} onPress={onConfirm} />
      <Button quiet label="Cancel" onPress={() => setAsking(false)} />
    </View>
  );
}
