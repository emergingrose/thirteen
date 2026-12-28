import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { interpolateColor } from 'react-native-reanimated';

/** Pale peach that warms with each burned intention, then sunrise after the twelfth. */
function skyColors(burned: number, sunrise: boolean): [string, string, ...string[]] {
  if (sunrise) return ['#A9CBEA', '#F8E6E1', '#FFC9A3'];
  const steps = [0, 11];
  return [
    interpolateColor(burned, steps, ['#FFE6D6', '#FFCFAE']),
    interpolateColor(burned, steps, ['#FFD3BA', '#F7A98C']),
  ];
}

type Props = { burned: number; sunrise: boolean; children: ReactNode };

export function Sky({ burned, sunrise, children }: Props) {
  return (
    <View className="flex-1 bg-peach">
      <LinearGradient colors={skyColors(burned, sunrise)} style={StyleSheet.absoluteFill} />
      {children}
    </View>
  );
}
