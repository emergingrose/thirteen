import { View } from 'react-native';
import type { BurnMode, Prefs, Timing } from '../lib/ritual';
import { Choices, type Choice } from './Choices';

const BURN_MODES: Choice<BurnMode>[] = [
  {
    value: 'hand',
    label: 'I burn each slip by hand',
    detail:
      'A notification tells you when a slip is ready, and you hold it to burn it. If you don’t get to it that day, it burns by itself at midnight.',
  },
  {
    value: 'self',
    label: 'Slips burn by themselves',
    detail: 'Each one burns on time, and a notification tells you it’s gone.',
  },
];

const TIMINGS: Choice<Timing>[] = [
  { value: 'day', label: 'During the day', detail: 'Evenly spaced, between 8 AM and 9 PM.' },
  { value: 'evening', label: 'In the evening', detail: 'Evenly spaced, between 7 PM and 9 PM.' },
  { value: 'any', label: 'Any hour', detail: 'Exactly equal gaps, day and night.' },
];

export function PrefsForm({ prefs, onChange }: { prefs: Prefs; onChange: (prefs: Prefs) => void }) {
  return (
    <View className="gap-8">
      <Choices
        title="How they burn"
        choices={BURN_MODES}
        value={prefs.burnMode}
        onChange={(burnMode) => onChange({ ...prefs, burnMode })}
      />
      <Choices
        title="When they burn"
        choices={TIMINGS}
        value={prefs.timing}
        onChange={(timing) => onChange({ ...prefs, timing })}
      />
    </View>
  );
}
