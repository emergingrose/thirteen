import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button } from '../components/Button';
import { Calendar } from '../components/Calendar';
import { Page } from '../components/Page';
import { PrefsForm } from '../components/PrefsForm';
import { formatPace, formatWhen } from '../lib/format';
import { atHour, burnTimes, endOfRitual, type Prefs } from '../lib/ritual';

type Props = {
  now: number;
  prefs: Prefs;
  onPrefs: (prefs: Prefs) => void;
  onSeal: (endsAt: number) => void;
  onBack: () => void;
};

export function DateScreen({ now, prefs, onPrefs, onSeal, onBack }: Props) {
  const today = new Date(now);
  const [endDate, setEndDate] = useState(() => new Date(atHour(today, 0, 12)));
  const endsAt = endOfRitual(endDate);
  const times = burnTimes(now, endsAt, prefs.timing);

  return (
    <Page
      footer={
        <>
          <Button label="Fold and shuffle the slips" onPress={() => onSeal(endsAt)} />
          <Button quiet label="Back" onPress={onBack} />
        </>
      }
    >
      <View className="gap-2">
        <Text accessibilityRole="header" className="font-display text-4xl text-moon">
          When does it end?
        </Text>
        <Text className="font-sans text-lg leading-6 text-moon/80">
          Twelve slips will burn between now and this date.
        </Text>
      </View>
      <Calendar value={endDate} min={new Date(atHour(today, 0, 1))} onChange={setEndDate} />
      <Text className="font-sans text-lg leading-6 text-moon">
        That’s {formatPace(times, now)}. The first burns {formatWhen(times[0], now)}, and the last{' '}
        {formatWhen(times[times.length - 1], now)}.
      </Text>
      <PrefsForm prefs={prefs} onChange={onPrefs} />
      <Text className="font-sans text-lg leading-6 text-moon/80">
        You can change both of these later in Settings. Once the slips are folded, you can’t read or edit
        them.
      </Text>
    </Page>
  );
}
