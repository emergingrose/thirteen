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
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { burnShader } from './burnShader';

const BURN_MS = 4500;
const CRACKLE_MS = 350;
const CANVAS_HEIGHT = 340;
const SLIP_HEIGHT = 120;
const SLIP_TOP = CANVAS_HEIGHT - SLIP_HEIGHT - 20;

type Props = {
  /** Burns without being held, to show a slip that already went by itself. */
  burnsAlone?: boolean;
  onBurned: () => void;
};

export function BurningSlip({ burnsAlone, onBurned }: Props) {
  const width = Math.min(useWindowDimensions().width, 480);
  const slipWidth = width * 0.68;
  const left = (width - slipWidth) / 2;

  const progress = useSharedValue(0);
  const lit = useSharedValue(0);
  const clock = useClock();
  const crackle = useRef<ReturnType<typeof setInterval>>(undefined);

  const uniforms = useDerivedValue(() => ({
    origin: [left, SLIP_TOP],
    size: [slipWidth, SLIP_HEIGHT],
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
    progress.set(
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
    );
  };

  const letGo = () => {
    clearInterval(crackle.current);
    cancelAnimation(progress);
    lit.set(withTiming(0, { duration: 400 }));
  };

  // Runs once: the slip lights when it appears.
  useEffect(() => {
    if (burnsAlone) light();
    return () => clearInterval(crackle.current);
  }, []);

  return (
    <View style={{ width, height: CANVAS_HEIGHT }} className="self-center">
      <Canvas style={{ width, height: CANVAS_HEIGHT }}>
        <Fill>
          <Shader source={burnShader} uniforms={uniforms} />
        </Fill>
      </Canvas>
      {!burnsAlone && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Folded slip"
          accessibilityHint="Burns this slip"
          accessibilityActions={[{ name: 'activate' }]}
          onAccessibilityAction={light}
          onPressIn={light}
          onPressOut={letGo}
          pressRetentionOffset={80}
          style={{ position: 'absolute', left, top: SLIP_TOP, width: slipWidth, height: SLIP_HEIGHT }}
        />
      )}
    </View>
  );
}
