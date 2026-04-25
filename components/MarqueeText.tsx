import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Animated, Easing, StyleProp, TextStyle } from 'react-native';

interface Props {
  text: string;
  playing: boolean;
  style?: StyleProp<TextStyle>;
  speed?: number;  // px per second
  pauseMs?: number;
}

const GAP = 52; // space between end of text and start of repeat copy

export default function MarqueeText({
  text,
  playing,
  style,
  speed = 44,
  pauseMs = 1300,
}: Props) {
  const translateX = useRef(new Animated.Value(0)).current;
  const [textWidth, setTextWidth] = useState(0);

  useEffect(() => {
    if (!playing || textWidth === 0) {
      // Snap back to rest position
      Animated.timing(translateX, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }).start();
      return;
    }

    const loopDistance = textWidth + GAP;
    const scrollDuration = (loopDistance / speed) * 1000;

    translateX.setValue(0);

    const animation = Animated.loop(
      Animated.sequence([
        Animated.delay(pauseMs),
        Animated.timing(translateX, {
          toValue: -loopDistance,
          duration: scrollDuration,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();
    return () => {
      animation.stop();
      translateX.setValue(0);
    };
  }, [playing, textWidth, text]);

  return (
    <View style={{ overflow: 'hidden' }}>
      <Animated.View style={{ flexDirection: 'row', transform: [{ translateX }] }}>
        <Text
          style={style}
          numberOfLines={1}
          onLayout={e => setTextWidth(e.nativeEvent.layout.width)}
        >
          {text}
        </Text>
        {/* Second copy creates the seamless loop */}
        {playing && (
          <Text style={[style, { paddingLeft: GAP }]} numberOfLines={1}>
            {text}
          </Text>
        )}
      </Animated.View>
    </View>
  );
}
