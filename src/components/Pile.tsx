import { View } from 'react-native';
import { SLIPS } from '../lib/ritual';

const GOLDEN_ANGLE = 2.4;
const SLIP = { width: 92, height: 42 };

/** Folded slips scattered in a loose pile. The outermost go first, so the last one sits in the middle. */
export function Pile({ count }: { count: number }) {
  return (
    <View accessible accessibilityLabel={`A pile of ${count} folded slips`} className="h-60 w-80 self-center">
      {Array.from({ length: count }, (_, i) => {
        const distance = Math.sqrt(i / SLIPS);
        const x = Math.cos(i * GOLDEN_ANGLE) * distance * 112;
        const y = Math.sin(i * GOLDEN_ANGLE) * distance * 78;
        return (
          <View
            key={i}
            className="absolute flex-row overflow-hidden rounded-sm bg-paper"
            style={{
              ...SLIP,
              left: 160 + x - SLIP.width / 2,
              top: 120 + y - SLIP.height / 2,
              zIndex: count - i,
              transform: [{ rotate: `${((i * 47) % 50) - 25}deg` }],
              boxShadow: '0 2px 5px rgba(10, 10, 40, 0.45)',
            }}
          >
            <View className="ml-auto h-full w-1/2 bg-crease" />
          </View>
        );
      })}
    </View>
  );
}
