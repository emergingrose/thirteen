import { useState } from "react";
import { Text, View } from "react-native";
import { BurningIntention } from "../components/BurningIntention";
import { Button } from "../components/Button";
import { Page } from "../components/Page";
import { Pile } from "../components/Pile";
import { formatWhen } from "../lib/format";
import { readyCount, type BurnMode, type Ritual } from "../lib/ritual";

type Props = {
  ritual: Ritual;
  burnMode: BurnMode;
  now: number;
  onBurn: (due: number) => void;
  onSeen: () => void;
};

export function RitualScreen({ ritual, burnMode, now, onBurn, onSeen }: Props) {
  const { times, intentions, unseen } = ritual;
  const ready = readyCount(ritual, now);
  // The due time of the intention chosen to burn early, so the choice ends with that intention.
  const [earlyDue, setEarlyDue] = useState<number | null>(null);
  const [caughtDue, setCaughtDue] = useState<number | null>(null);
  const canBurn = unseen === 0 && (ready > 0 || earlyDue === times[0]);
  const burningEarly = canBurn && ready === 0;
  const waiting = unseen === 0 && !canBurn;

  return (
    <Page
      footer={
        burningEarly ? (
          <Button
            quiet
            label="Not now"
            disabled={caughtDue === times[0]}
            onPress={() => setEarlyDue(null)}
          />
        ) : (
          waiting && (
            <Button
              label="Burn one now"
              onPress={() => setEarlyDue(times[0])}
            />
          )
        )
      }
    >
      <View className="gap-2">
        <Text
          accessibilityRole="header"
          className="font-display text-5xl text-night"
        >
          {times.length > 0
            ? `${times.length} left to burn`
            : "The twelfth is burning"}
        </Text>
        <Text
          accessibilityLiveRegion="polite"
          className="font-sans text-xl leading-7 text-night"
        >
          {burningEarly
            ? earlyText(times.length)
            : statusText(ritual, burnMode, now, ready)}
        </Text>
      </View>
      <View className="grow justify-center">
        {unseen > 0 && (
          <BurningIntention
            key={`alone-${intentions.length}`}
            burnsAlone
            onBurned={onSeen}
          />
        )}
        {canBurn && (
          <BurningIntention
            key={intentions.length}
            onCatch={() => setCaughtDue(times[0])}
            onBurned={() => onBurn(times[0])}
          />
        )}
        <Pile count={canBurn ? intentions.length - 1 : intentions.length} />
      </View>
      {waiting && (
        <Text className="font-sans text-lg leading-6 text-night/80">
          The last intention burns {formatWhen(times[times.length - 1], now)}. Then
          you’ll see the one you keep.
        </Text>
      )}
    </Page>
  );
}

function earlyText(left: number) {
  return left === 1
    ? "Press it until it catches fire. This is the 12th intention, and you’ll see the one you keep for the year today."
    : "Press it until it catches fire.";
}

function statusText(
  { unseen, times }: Ritual,
  burnMode: BurnMode,
  now: number,
  ready: number,
) {
  if (unseen > 0) {
    return unseen === 1
      ? "An intention burned."
      : `${unseen} intentions burned.`;
  }
  if (ready > 0) {
    const waiting =
      ready > 1 ? `${ready} intentions are ready.` : "An intention is ready.";
    return `${waiting} Press it until it catches fire, or it burns automatically at midnight.`;
  }
  return `The next one ${burnMode === "hand" ? "is ready" : "burns"} ${formatWhen(times[0], now)}.`;
}
