import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { interpolateColor } from 'react-native-reanimated';

const LAST_NIGHT_STEP = 11;

/** The longest night, a little lighter with each burned intention, then sunrise after the twelfth. */
function skyColors(burned: number, sunrise: boolean): [string, string] {
  if (sunrise) return ['#9DBFE3', '#FFC9A3'];
  const steps = [0, LAST_NIGHT_STEP];
  return [
    interpolateColor(burned, steps, ['#12163A', '#33316B']),
    interpolateColor(burned, steps, ['#2A2C5E', '#80527F']),
  ];
}

type Props = { burned: number; sunrise: boolean; children: ReactNode };

export function Sky({ burned, sunrise, children }: Props) {
  return (
    <View className="flex-1 bg-night">
      <LinearGradient colors={skyColors(burned, sunrise)} style={StyleSheet.absoluteFill} />
      {children}
    </View>
  );
}
