import { Text, View } from "react-native";

const STEPS = [
  "Write 13 intentions and choose an end date.",
  "When one is ready to burn, you get a notification.",
  "12 intentions will burn automatically at even intervals until the date you choose, or you can burn each manually.",
  "The 13th opens on your end date, and it’s yours to tend for the year ahead.",
];

export function HowItWorks() {
  return (
    <View className="gap-4">
      {STEPS.map((step, i) => (
        <View key={step} className="flex-row gap-4">
          <Text className="w-5 font-display text-2xl leading-7 text-night">
            {i + 1}
          </Text>
          <Text className="flex-1 font-sans text-lg leading-6 text-night">
            {step}
          </Text>
        </View>
      ))}
    </View>
  );
}
