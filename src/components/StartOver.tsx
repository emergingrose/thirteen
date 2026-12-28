import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button } from './Button';

type Props = { label: string; warning: string; confirmLabel: string; onConfirm: () => void };

export function StartOver({ label, warning, confirmLabel, onConfirm }: Props) {
  const [asking, setAsking] = useState(false);
  if (!asking) return <Button quiet label={label} onPress={() => setAsking(true)} />;
  return (
    <View className="gap-3 rounded bg-paper p-5">
      <Text className="font-sans text-lg text-night">{warning}</Text>
      <Button label={confirmLabel} onPress={onConfirm} />
      <Button quiet label="Cancel" onPress={() => setAsking(false)} />
    </View>
  );
}
