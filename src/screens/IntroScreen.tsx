import { Text } from 'react-native';
import { Button } from '../components/Button';
import { HowItWorks } from '../components/HowItWorks';
import { Page } from '../components/Page';
import { Pile } from '../components/Pile';

export function IntroScreen({ onNext }: { onNext: () => void }) {
  return (
    <Page footer={<Button label="Write my intentions" onPress={onNext} />}>
      <Pile count={13} />
      <Text accessibilityRole="header" className="font-display text-4xl text-moon">
        Thirteen intentions. Twelve go to the fire, one stays with you.
      </Text>
      <HowItWorks />
      <Text className="font-sans text-lg leading-6 text-moon/80">
        Everything stays on this phone. You can have slips burn by themselves instead; you’ll choose before
        you begin, and you can change it at any time.
      </Text>
    </Page>
  );
}
