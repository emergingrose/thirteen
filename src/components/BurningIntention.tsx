import { Canvas, Fill, Shader, useClock } from '@shopify/react-native-skia';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { burnShader } from './burnShader';

const STRIKE_MS = 450;
const BURN_MS = 4500;
const CATCH_MS = 1000;
const CRACKLE_MS = 350;
const CANVAS_HEIGHT = 390;
const PAPER_HEIGHT = 120;
const MATCH_ROOM = 90;
// The pile below has empty space at its top, so the match can hang into it.
const PILE_OVERLAP = 40;
const PAPER_TOP = CANVAS_HEIGHT - PAPER_HEIGHT - MATCH_ROOM;

type Props = {
  /** Burns without being pressed, to show an intention that already went by itself. */
  burnsAlone?: boolean;
  /** A press ended after the fire caught, so it will burn to the end. */
  onCatch?: () => void;
  onBurned: () => void;
};

export function BurningIntention({ burnsAlone, onCatch, onBurned }: Props) {
  const width = Math.min(useWindowDimensions().width, 480);
  const paperWidth = width * 0.68;
  const left = (width - paperWidth) / 2;

  const strike = useSharedValue(0);
  const progress = useSharedValue(0);
  const lit = useSharedValue(0);
  const clock = useClock();
  const crackle = useRef<ReturnType<typeof setInterval>>(undefined);

  const uniforms = useDerivedValue(() => ({
    origin: [left, PAPER_TOP],
    size: [paperWidth, PAPER_HEIGHT],
    strike: strike.get(),
    progress: progress.get(),
    lit: lit.get(),
    time: clock.get() / 1000,
  }));

  const finish = () => {
    clearInterval(crackle.current);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onBurned();
  };

  // The burn is the feature itself, so it still plays when the phone reduces motion.
  const light = () => {
    clearInterval(crackle.current);
    crackle.current = setInterval(Haptics.selectionAsync, CRACKLE_MS);
    lit.set(withTiming(1, { duration: 500, reduceMotion: ReduceMotion.Never }));
    const untilTouch = STRIKE_MS * (1 - strike.get());
    strike.set(withTiming(1, { duration: untilTouch, reduceMotion: ReduceMotion.Never }));
    progress.set(
      withDelay(
        untilTouch,
        withTiming(
          1,
          {
            duration: BURN_MS * (1 - progress.get()),
            easing: Easing.linear,
            reduceMotion: ReduceMotion.Never,
          },
          (finished) => {
            if (finished) scheduleOnRN(finish);
          },
        ),
        ReduceMotion.Never,
      ),
    );
  };

  const letGo = () => {
    if (strike.get() * STRIKE_MS + progress.get() * BURN_MS >= CATCH_MS) return onCatch?.();
    clearInterval(crackle.current);
    cancelAnimation(progress);
    strike.set(withTiming(0, { duration: 300 }));
    lit.set(withTiming(0, { duration: 400 }));
  };

  // Runs once: the intention lights when it appears.
  useEffect(() => {
    if (burnsAlone) light();
    return () => {
      clearInterval(crackle.current);
      cancelAnimation(progress);
    };
  }, []);

  return (
    <View style={{ width, height: CANVAS_HEIGHT, marginBottom: -PILE_OVERLAP }} className="self-center">
      <Canvas style={{ width, height: CANVAS_HEIGHT }}>
        <Fill>
          <Shader source={burnShader} uniforms={uniforms} />
        </Fill>
      </Canvas>
      {!burnsAlone && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Folded intention"
          accessibilityHint="Burns this intention"
          accessibilityActions={[{ name: 'activate' }]}
          onAccessibilityAction={light}
          onPressIn={light}
          onPressOut={letGo}
          pressRetentionOffset={80}
          style={{ position: 'absolute', left, top: PAPER_TOP, width: paperWidth, height: PAPER_HEIGHT }}
        />
      )}
    </View>
  );
}
