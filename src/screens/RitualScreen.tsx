import { Text, View } from 'react-native';
import { BurningSlip } from '../components/BurningSlip';
import { Page } from '../components/Page';
import { Pile } from '../components/Pile';
import { formatDeadline, formatWhen } from '../lib/format';
import { deadline, readyCount, type BurnMode, type Ritual } from '../lib/ritual';

type Props = {
  ritual: Ritual;
  burnMode: BurnMode;
  now: number;
  onBurn: () => void;
  onSeen: () => void;
};

export function RitualScreen({ ritual, burnMode, now, onBurn, onSeen }: Props) {
  const { times, slips, unseen } = ritual;
  const ready = readyCount(ritual, now);
  const canBurn = unseen === 0 && ready > 0;

  return (
    <Page>
      <View className="gap-2">
        <Text accessibilityRole="header" className="font-display text-5xl text-moon">
          {times.length > 0 ? `${times.length} left to burn` : 'The twelfth is burning'}
        </Text>
        <Text accessibilityLiveRegion="polite" className="font-sans text-xl leading-7 text-moon">
          {statusText(ritual, burnMode, now, ready)}
        </Text>
      </View>
      <View className="grow justify-center">
        {unseen > 0 && <BurningSlip key="alone" burnsAlone onBurned={onSeen} />}
        {canBurn && <BurningSlip key={slips.length} onBurned={onBurn} />}
        <Pile count={canBurn ? slips.length - 1 : slips.length} />
      </View>
      {unseen === 0 && ready === 0 && (
        <Text className="font-sans text-lg leading-6 text-moon/80">
          The last slip burns {formatWhen(times[times.length - 1], now)}. Then you’ll see the one you keep.
        </Text>
      )}
    </Page>
  );
}

function statusText({ unseen, times }: Ritual, burnMode: BurnMode, now: number, ready: number) {
  if (unseen > 0) {
    return unseen === 1 ? 'A slip burned by itself.' : `${unseen} slips burned by themselves.`;
  }
  if (ready > 0) {
    const waiting = ready > 1 ? `${ready} slips are ready.` : 'A slip is ready.';
    return `${waiting} Hold it until it’s gone, or it burns by itself at ${formatDeadline(deadline(times[0]))}.`;
  }
  return `The next one ${burnMode === 'hand' ? 'is ready' : 'burns'} ${formatWhen(times[0], now)}.`;
}
