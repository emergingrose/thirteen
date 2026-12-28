import { useRef, type ComponentRef } from "react";
import { Text, TextInput, View } from "react-native";
import { Button } from "../components/Button";
import { Page } from "../components/Page";

const IDEAS = [
  "Move a little every day",
  "Rest",
  "Be honest",
  "Trust myself",
  "Pursue financial health",
  "Keep my home organized",
  "See friends more often",
  "Perfect a recipe",
  "Be outside before noon",
  "Finish things imperfectly",
  "Say no without guilt",
  "Say yes to a new adventure",
  "Make the thing I keep putting off",
];

type Props = {
  draft: string[];
  onWrite: (index: number, text: string) => void;
  onNext: () => void;
  onBack: () => void;
};

export function WriteScreen({ draft, onWrite, onNext, onBack }: Props) {
  const inputs = useRef<(ComponentRef<typeof TextInput> | null)[]>([]);
  const left = draft.filter((text) => !text.trim()).length;

  return (
    <Page
      footer={
        <>
          <Button
            label={left ? `${left} left to write` : "Choose the date"}
            disabled={left > 0}
            onPress={onNext}
          />
          <Button quiet label="Back" onPress={onBack} />
        </>
      }
    >
      <View className="gap-2">
        <Text
          accessibilityRole="header"
          className="font-display text-4xl text-moon"
        >
          Write your intentions
        </Text>
        <Text className="font-sans text-lg leading-6 text-moon/80">
          Any one of these could be the one you keep, so only write what you’d
          be glad to work on. Mix big ones with small joys, and keep them about
          you.
        </Text>
      </View>
      <View className="gap-3">
        {draft.map((text, i) => (
          <View
            key={i}
            className="flex-row items-center rounded-sm bg-paper pl-4"
          >
            <Text className="w-7 font-display text-xl text-night/70">
              {i + 1}
            </Text>
            <TextInput
              ref={(input) => {
                inputs.current[i] = input;
              }}
              accessibilityLabel={`Intention ${i + 1}`}
              value={text}
              onChangeText={(value) => onWrite(i, value)}
              placeholder={IDEAS[i]}
              placeholderTextColor="#6B6788"
              maxLength={140}
              returnKeyType={i < draft.length - 1 ? "next" : "done"}
              submitBehavior={i < draft.length - 1 ? "submit" : "blurAndSubmit"}
              onSubmitEditing={() => inputs.current[i + 1]?.focus()}
              className="min-h-[52px] flex-1 py-2 pr-4 font-sans text-lg leading-6 text-night"
            />
          </View>
        ))}
      </View>
    </Page>
  );
}
