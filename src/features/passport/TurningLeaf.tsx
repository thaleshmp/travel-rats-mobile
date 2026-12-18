import type { ReactNode } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

type Props = {
  direction: number;
  width: number;
  progress: Animated.Value;
  front: ReactNode;
  back: ReactNode;
};

const strips = 4;
const times = Array.from({ length: 41 }, (_, i) => i / 40);

// Integrate each strip's projected width from the spine outwards. Adjacent
// edges stay together even as the leading edge rolls over ahead of the spine.
const frames = times.map(t => {
  const edges = [0];
  const angles = [];
  for (let i = 0; i < strips; i++) {
    const angle = Math.PI * t + ((i + .5) / strips - .5) * 1.15 * Math.sin(Math.PI * t);
    angles.push(angle);
    edges.push(edges[i] + Math.cos(angle));
  }
  return { edges, angles };
});

export function TurningLeaf({ direction, width, progress, front, back }: Props) {
  const step = width / strips;
  const curve = (values: number[]) => progress.interpolate({ inputRange: times, outputRange: values });
  return <View style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    {Array.from({ length: strips }, (_, i) => {
      const offset = curve(frames.map(({ edges }) => direction * step * (edges[i] + edges[i + 1]) / 2));
      const scaleX = curve(frames.map(({ angles }) => Math.abs(Math.cos(angles[i]))));
      const shade = curve(frames.map(({ angles }) => .32 * Math.sin(angles[i]) ** 2));
      const flip = times.find(t => Math.PI * t + ((i + .5) / strips - .5) * 1.15 * Math.sin(Math.PI * t) >= Math.PI / 2)!;
      const showBack = progress.interpolate({ inputRange: [flip - .025, flip], outputRange: [0, 1], extrapolate: 'clamp' });
      return <Animated.View key={i} style={{ position: 'absolute', top: 0, bottom: 4, left: '50%',
        marginLeft: -(step + 1) / 2, width: step + 1, overflow: 'hidden', backgroundColor: '#FFFAEC',
        transform: [{ translateX: offset }, { scaleX }] }}>
        {[front, back].map((face, side) => {
          const column = direction === (side ? -1 : 1) ? i : strips - 1 - i;
          return <Animated.View key={side} style={{ position: 'absolute', top: 0, bottom: 0,
            width, left: -column * step, opacity: side ? showBack : 1 }}>
            {face}
          </Animated.View>;
        })}
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#573314', opacity: shade }]} />
      </Animated.View>;
    })}
  </View>;
}
