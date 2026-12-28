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
      {/* <HowItWorks /> */}
      <Text className="font-sans text-lg leading-6 text-moon/80">
        Write 13 intentions and choose an end date. 12 intentions will burn
        automatically at even intervals until the date you choose, or you can
        burn each manually. The 13th opens on your end date, and it’s yours to
        tend for the year ahead.
      </Text>
    </Page>
  );
}
