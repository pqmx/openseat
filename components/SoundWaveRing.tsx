import React, { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';

const TOTAL_BARS = 48;
const VIEW_SIZE = 160;
const CENTER = VIEW_SIZE / 2;
const RING_RADIUS = 62;
const BAR_WIDTH = 2;
const DURATION = 1200;

function getBarHeight(i: number): number {
  const t = i / TOTAL_BARS;
  const tau = 2 * Math.PI;
  return (
    6 +
    Math.sin(t * tau * 3) * 5 +
    Math.sin(t * tau * 5 + 1) * 3 +
    Math.sin(t * tau * 7 + 2) * 2
  );
}

interface SoundWaveRingProps {
  color: string;
  playing: boolean;
}

export default function SoundWaveRing({ color, playing }: SoundWaveRingProps) {
  const opacityAnims = useRef(
    Array.from({ length: TOTAL_BARS }, () => new Animated.Value(0.35))
  ).current;

  const scaleAnims = useRef(
    Array.from({ length: TOTAL_BARS }, () => new Animated.Value(1))
  ).current;

  useEffect(() => {
    const loops = opacityAnims.map((opAnim, i) => {
      const scaleAnim = scaleAnims[i];
      const delay = (i / TOTAL_BARS) * DURATION;

      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.parallel([
            Animated.sequence([
              Animated.timing(opAnim, { toValue: 0.95, duration: DURATION * 0.4, useNativeDriver: true }),
              Animated.timing(opAnim, { toValue: 0.3, duration: DURATION * 0.6, useNativeDriver: true }),
            ]),
            Animated.sequence([
              Animated.timing(scaleAnim, { toValue: 1.5, duration: DURATION * 0.4, useNativeDriver: true }),
              Animated.timing(scaleAnim, { toValue: 0.8, duration: DURATION * 0.6, useNativeDriver: true }),
            ]),
          ]),
        ])
      );
    });

    if (playing) {
      loops.forEach((loop) => loop.start());
    } else {
      loops.forEach((loop) => loop.stop());
      opacityAnims.forEach((a) =>
        Animated.timing(a, { toValue: 0.35, duration: 300, useNativeDriver: true }).start()
      );
      scaleAnims.forEach((a) =>
        Animated.timing(a, { toValue: 1, duration: 300, useNativeDriver: true }).start()
      );
    }

    return () => loops.forEach((loop) => loop.stop());
  }, [playing]);

  return (
    <View style={{ width: VIEW_SIZE, height: VIEW_SIZE }}>
      {opacityAnims.map((opAnim, i) => {
        const angleDeg = (i / TOTAL_BARS) * 360;
        const barH = getBarHeight(i);
        const scaleAnim = scaleAnims[i];

        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              width: BAR_WIDTH,
              height: barH,
              backgroundColor: color,
              borderRadius: BAR_WIDTH,
              left: CENTER - BAR_WIDTH / 2,
              top: CENTER - barH / 2,
              opacity: opAnim,
              transform: [
                { rotate: `${angleDeg}deg` },
                { translateY: -RING_RADIUS },
                { scaleY: scaleAnim },
              ],
            }}
          />
        );
      })}
    </View>
  );
}
