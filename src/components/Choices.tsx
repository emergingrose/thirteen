import { Pressable, Text, View } from 'react-native';

export type Choice<T> = { value: T; label: string; detail: string };

type Props<T> = { title: string; choices: Choice<T>[]; value: T; onChange: (value: T) => void };

export function Choices<T extends string>({ title, choices, value, onChange }: Props<T>) {
  return (
    <View className="gap-3" accessibilityRole="radiogroup" accessibilityLabel={title}>
      <Text className="font-display text-2xl text-night">{title}</Text>
      {choices.map((choice) => {
        const selected = choice.value === value;
        return (
          <Pressable
            key={choice.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(choice.value)}
            className="flex-row gap-3 py-1"
          >
            <View className="mt-1 h-5 w-5 items-center justify-center rounded-full border-2 border-night">
              {selected && <View className="h-2.5 w-2.5 rounded-full bg-night" />}
            </View>
            <View className="flex-1">
              <Text className="font-bold text-lg text-night">{choice.label}</Text>
              <Text className="font-sans text-base text-night/80">{choice.detail}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
