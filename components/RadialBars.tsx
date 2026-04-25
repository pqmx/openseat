import React, { useEffect, useRef } from 'react';
import { View, Animated } from 'react-native';

const CONFIGS = {
  large: { viewSize: 220, numBars: 72, centerR: 56, barH: 28, barW: 2.2 },
  small: { viewSize: 168, numBars: 56, centerR: 44, barH: 22, barW: 2.0 },
};

const COLORS = ['#EF9F27', '#D4537E', '#D85A30', '#7F77DD', '#1DB954'];

interface RadialBarsProps {
  size: 'large' | 'small';
  isPlaying: boolean;
}

export const RadialBars: React.FC<RadialBarsProps> = ({ size, isPlaying }) => {
  const config = CONFIGS[size];
  const { viewSize, numBars, centerR, barH, barW } = config;
  const center = viewSize / 2;

  const anims = useRef(
    Array.from({ length: numBars }, (_, i) => new Animated.Value(0.15 + (i % 5) * 0.07))
  ).current;

  useEffect(() => {
    const loops = anims.map((anim, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 0.5 + (i % 7) * 0.22,
            duration: 130 + (i % 9) * 50,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0.05 + (i % 6) * 0.05,
            duration: 120 + (i % 7) * 46,
            useNativeDriver: true,
          }),
        ])
      )
    );

    if (isPlaying) {
      loops.forEach((loop, i) => setTimeout(() => loop.start(), i * 8));
    } else {
      loops.forEach((loop) => loop.stop());
      anims.forEach((anim) =>
        Animated.timing(anim, { toValue: 0.22, duration: 250, useNativeDriver: true }).start()
      );
    }

    return () => loops.forEach((loop) => loop.stop());
  }, [isPlaying]);

  return (
    <View style={{ width: viewSize, height: viewSize }}>
      {anims.map((anim, i) => {
        const angle = (i / numBars) * 360;
        const t = i / numBars;
        const colorIndex = Math.floor(t * (COLORS.length - 1));
        const barColor = COLORS[colorIndex];

        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              width: barW,
              height: barH,
              backgroundColor: barColor,
              borderRadius: 2,
              left: center - barW / 2,
              top: center - barH / 2,
              transform: [
                { rotate: `${angle}deg` },
                { translateY: -(centerR + barH / 2) },
                { scaleY: anim },
              ],
            }}
          />
        );
      })}
    </View>
  );
};
