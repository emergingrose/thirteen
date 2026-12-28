import { Pressable, Text } from 'react-native';

type Props = { label: string; onPress: () => void; disabled?: boolean; quiet?: boolean; dark?: boolean };

export function Button({ label, onPress, disabled, quiet, dark }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`min-h-[52px] items-center justify-center rounded px-6 active:opacity-80 ${
        quiet ? `border ${dark ? 'border-night/50' : 'border-moon/50'}` : 'bg-paper'
      } ${disabled ? 'opacity-60' : ''}`}
    >
      <Text className={`font-bold text-lg ${quiet && !dark ? 'text-moon' : 'text-night'}`}>{label}</Text>
    </Pressable>
  );
}
