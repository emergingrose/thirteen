import { Text } from "react-native";
import { Button } from "../components/Button";
import { HowItWorks } from "../components/HowItWorks";
import { Page } from "../components/Page";
import { Pile } from "../components/Pile";

export function IntroScreen({ onNext }: { onNext: () => void }) {
  return (
    <Page footer={<Button label="Write my intentions" onPress={onNext} />}>
      <Pile count={13} />
      <Text
        accessibilityRole="header"
        className="font-display text-4xl text-moon"
      >
        Write thirteen intentions, burn twelve, and keep the one that stays for
        the coming year.
      </Text>
      <HowItWorks />
      <Text className="font-sans text-lg leading-6 text-moon/80">
        You can have slips burn by themselves at a scheduled interval based on
        the date you choose to reveal your thirteenth intention.
      </Text>
    </Page>
  );
}
