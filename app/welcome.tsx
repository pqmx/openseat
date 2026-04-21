import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { router } from 'expo-router';
import Svg, { Ellipse, Rect, Circle, Path } from 'react-native-svg';

const STEPS = [
  {
    num: '1',
    title: 'Find a session',
    sub: 'Browse open tables — each one has a reason to show up.',
  },
  {
    num: '2',
    title: "See who's there",
    sub: 'Scan quick profiles — interests, music, vibe.',
  },
  {
    num: '3',
    title: 'Show up',
    sub: 'Reserve your spot and meet over a real meal. No chatting needed.',
  },
];

export default function Welcome() {
  const { width } = useWindowDimensions();
  const slideX = useRef(new Animated.Value(0)).current;
  const [page, setPage] = useState(0);

  function goNext() {
    if (page === 0) {
      Animated.timing(slideX, {
        toValue: -width,
        duration: 360,
        useNativeDriver: true,
      }).start(() => setPage(1));
    } else {
      router.replace('/login');
    }
  }


  return (
    <SafeAreaView style={styles.safe}>
      {/* Fixed brand mark */}
      <View style={styles.brand}>
        <View style={styles.brandDot} />
        <Text style={styles.brandText}>table</Text>
      </View>

      {/* Sliding content area */}
      <View style={styles.slideWindow}>
        <Animated.View
          style={[
            styles.slider,
            { width: width * 2, transform: [{ translateX: slideX }] },
          ]}
        >
          {/* Page 1 — Welcome */}
          <View style={[styles.page, { width }]}>
            <View style={styles.heroCenter}>
              <Svg width={200} height={144} viewBox="0 0 148 106" fill="none">
                <Ellipse cx={74} cy={62} rx={52} ry={11} fill="#F1EFE8" />
                <Ellipse cx={74} cy={58} rx={47} ry={8.5} fill="#FFFFFF" stroke="#2C2C2A" strokeWidth={1.2} />
                <Rect x={30} y={62} width={2} height={22} rx={1} fill="#2C2C2A" />
                <Rect x={116} y={62} width={2} height={22} rx={1} fill="#2C2C2A" />
                <Rect x={19} y={44} width={15} height={28} rx={3.5} fill="#c0502b" stroke="#2C2C2A" strokeWidth={1.2} />
                <Rect x={114} y={44} width={15} height={28} rx={3.5} fill="#B5D4F4" stroke="#2C2C2A" strokeWidth={1.2} />
                <Circle cx={57} cy={54} r={4.5} fill="#D85A30" />
                <Circle cx={91} cy={54} r={4.5} fill="#1D9E75" />
                <Path
                  d="M22 84 Q74 96 126 84"
                  stroke="#c0502b"
                  strokeWidth={1}
                  fill="none"
                  strokeDasharray="3 4"
                  opacity={0.45}
                />
              </Svg>
              <Text style={styles.hook}>
                {'Find your\n'}
                <Text style={styles.hookItalic}>lunch crew.</Text>
              </Text>
              <Text style={styles.sub}>
                Meet new people at UCLA dining halls — one meal at a time.
              </Text>
            </View>
          </View>

          {/* Page 2 — How It Works */}
          <View style={[styles.page, { width }]}>
            <Text style={styles.howTitle}>
              {'Three steps to a\n'}
              <Text style={styles.howTitleItalic}>better lunch.</Text>
            </Text>
            <View style={styles.steps}>
              {STEPS.map((step) => (
                <View key={step.num} style={styles.step}>
                  <View style={styles.stepNum}>
                    <Text style={styles.stepNumText}>{step.num}</Text>
                  </View>
                  <View style={styles.stepContent}>
                    <Text style={styles.stepTitle}>{step.title}</Text>
                    <Text style={styles.stepSub}>{step.sub}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </Animated.View>
      </View>

      {/* Fixed footer */}
      <View style={styles.footer}>
        <View style={styles.dots}>
          <View style={[styles.dotBase, page === 0 ? styles.dotOn : styles.dotOff]} />
          <View style={[styles.dotBase, page === 1 ? styles.dotOn : styles.dotOff]} />
        </View>
        <TouchableOpacity style={styles.btn} onPress={goNext} activeOpacity={0.85}>
          <Text style={styles.btnText}>{page === 0 ? 'continue' : 'get started'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FBFAF5',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 4,
  },
  brandDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#c0502b',
  },
  brandText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#2C2C2A',
    letterSpacing: 0.5,
  },
  slideWindow: {
    flex: 1,
    overflow: 'hidden',
  },
  slider: {
    flex: 1,
    flexDirection: 'row',
  },
  page: {
    flex: 1,
    paddingHorizontal: 22,
  },
  heroCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hook: {
    fontFamily: 'PlayfairDisplay_400Regular',
    fontSize: 38,
    lineHeight: 44,
    color: '#1A1916',
    textAlign: 'center',
    letterSpacing: -0.8,
    marginTop: 26,
    marginBottom: 14,
  },
  hookItalic: {
    fontFamily: 'PlayfairDisplay_400Regular_Italic',
    color: '#c0502b',
  },
  sub: {
    fontSize: 16,
    lineHeight: 23,
    color: '#5F5E5A',
    textAlign: 'center',
    maxWidth: 260,
  },
  howTitle: {
    fontFamily: 'PlayfairDisplay_400Regular',
    fontSize: 32,
    lineHeight: 38,
    color: '#1A1916',
    letterSpacing: -0.6,
    marginTop: 20,
    marginBottom: 32,
  },
  howTitleItalic: {
    fontFamily: 'PlayfairDisplay_400Regular_Italic',
    color: '#c0502b',
  },
  steps: {
    gap: 22,
  },
  step: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'flex-start',
  },
  stepNum: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1EFE8',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  stepNumText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#c0502b',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 18,
    fontWeight: '500',
    color: '#1A1916',
    marginBottom: 4,
  },
  stepSub: {
    fontSize: 15,
    color: '#5F5E5A',
    lineHeight: 22,
  },
  footer: {
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 20,
  },
  dots: {
    flexDirection: 'row',
    gap: 5,
    justifyContent: 'center',
    marginBottom: 14,
  },
  dotBase: {
    height: 5,
    borderRadius: 3,
  },
  dotOn: {
    width: 16,
    backgroundColor: '#c0502b',
  },
  dotOff: {
    width: 5,
    backgroundColor: 'rgba(0,0,0,0.12)',
  },
  btn: {
    backgroundColor: '#2C2C2A',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  btnText: {
    color: '#FBFAF5',
    fontSize: 17,
    fontWeight: '500',
  },
});
