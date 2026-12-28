import { Text, View } from "react-native";

const STEPS = [
  "Write 13 intentions and choose an end date. They’re folded and shuffled, so you won’t know which is which.",
  "Twelve of your intentions burn evenly until the date you choose.",
  "When one is ready to burn, you get a notification. Open the app and hold the slip until it’s gone.",
  "Don’t want to wait? Open the app and burn the next one early. The rest keep their times.",
  "If you don’t burn a slip on its day, it burns by itself at midnight.",
  "The thirteenth opens on your end date, and it’s yours to carry.",
];

export function HowItWorks() {
  return (
    <View className="gap-4">
      {STEPS.map((step, i) => (
        <View key={step} className="flex-row gap-4">
          <Text className="w-5 font-display text-2xl leading-7 text-moon">
            {i + 1}
          </Text>
          <Text className="flex-1 font-sans text-lg leading-6 text-moon">
            {step}
          </Text>
        </View>
      ))}
    </View>
  );
}
