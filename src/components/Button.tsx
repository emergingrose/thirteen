import { Pressable, Text } from 'react-native';

type Props = { label: string; onPress: () => void; disabled?: boolean; quiet?: boolean };

export function Button({ label, onPress, disabled, quiet }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`min-h-[52px] items-center justify-center rounded px-6 active:opacity-80 ${
        quiet ? 'border border-night/50' : 'bg-night'
      } ${disabled ? 'opacity-60' : ''}`}
    >
      <Text className={`font-bold text-lg ${quiet ? 'text-night' : 'text-paper'}`}>{label}</Text>
    </Pressable>
  );
}
