import React, { useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
} from 'react-native';
import { useAnthemPlayer } from '../hooks/use-anthem-player';
import type { Anthem } from '../constants/data';

// ─── Constants ────────────────────────────────────────────────────────────────
const BAR_COUNT = 52;
const CIRCLE_R = 44;
const BAR_H = 18;
const BAR_W = 2;
const INNER_R = CIRCLE_R + 2;
// bars are fixed height — outer edge = INNER_R + BAR_H = 64 → diameter 128
const VIZ_SIZE = 130;
const VIZ_CENTER = VIZ_SIZE / 2;
const WAVE_PERIOD = 900;
const OPACITY_MIN = 0.08;
const OPACITY_MAX = 0.92;
const OPACITY_REST = 0.22;

// Pre-compute the static portion of each bar's style (position, color, transform).
// Only opacity is animated, so these never need to change.
const BAR_STATIC_STYLES = Array.from({ length: BAR_COUNT }, (_, i) => {
  const angle = (i / BAR_COUNT) * 360;
  const t = i / BAR_COUNT;
  const r = Math.round(224 - t * 30);
  const g = Math.round(90 - t * 50);
  return {
    position: 'absolute' as const,
    width: BAR_W,
    height: BAR_H,
    backgroundColor: `rgb(${r},${g},28)`,
    borderRadius: 2,
    left: VIZ_CENTER - BAR_W / 2,
    top: VIZ_CENTER - BAR_H / 2,
    transform: [
      { rotate: `${angle}deg` },
      { translateY: -(INNER_R + BAR_H / 2) },
    ],
  };
});

const vizContainerStyle = { width: VIZ_SIZE, height: VIZ_SIZE };

function fmtMSS(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

// ─── Circular Waveform ────────────────────────────────────────────────────────
function CircularWaveform({
  playing,
  initials,
  bgColor,
  textColor,
}: {
  playing: boolean;
  initials: string;
  bgColor: string;
  textColor: string;
}) {
  const opacities = useRef(
    Array.from({ length: BAR_COUNT }, () => new Animated.Value(OPACITY_REST))
  ).current;

  useEffect(() => {
    const loops = opacities.map((op) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(op, {
            toValue: OPACITY_MAX,
            duration: WAVE_PERIOD / 2,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(op, {
            toValue: OPACITY_MIN,
            duration: WAVE_PERIOD / 2,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      )
    );

    const timeouts: ReturnType<typeof setTimeout>[] = [];

    if (playing) {
      loops.forEach((loop, i) => {
        const t = setTimeout(
          () => loop.start(),
          (i / BAR_COUNT) * WAVE_PERIOD,
        );
        timeouts.push(t);
      });
    } else {
      loops.forEach((loop) => loop.stop());
      opacities.forEach((op) =>
        Animated.timing(op, { toValue: OPACITY_REST, duration: 400, useNativeDriver: true }).start()
      );
    }

    return () => {
      loops.forEach((loop) => loop.stop());
      timeouts.forEach(clearTimeout);
    };
  }, [playing]);

  const centerStyle = useMemo(() => ({
    position: 'absolute' as const,
    width: CIRCLE_R * 2,
    height: CIRCLE_R * 2,
    borderRadius: CIRCLE_R,
    backgroundColor: bgColor,
    left: VIZ_CENTER - CIRCLE_R,
    top: VIZ_CENTER - CIRCLE_R,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  }), [bgColor]);

  const initialsStyle = useMemo(() => ({
    fontSize: 20, fontWeight: '700' as const, color: textColor, letterSpacing: 0.5,
  }), [textColor]);

  return (
    <View style={vizContainerStyle}>
      {opacities.map((op, i) => (
        <Animated.View
          key={i}
          style={[BAR_STATIC_STYLES[i], { opacity: op }]}
        />
      ))}

      <View style={centerStyle}>
        <Text style={initialsStyle}>
          {initials}
        </Text>
      </View>
    </View>
  );
}

// ─── AnthemHero ───────────────────────────────────────────────────────────────
export default function AnthemHero({
  anthem,
  initials,
  bgColor,
  textColor,
  onChangeSong,
}: {
  anthem: Anthem;
  initials: string;
  bgColor: string;
  textColor: string;
  onChangeSong?: () => void;
}) {
  const { isPlaying, elapsed, toggle } = useAnthemPlayer(anthem.previewUrl);

  return (
    <View>
      <View style={s.card}>
        <TouchableOpacity
          onPress={toggle}
          activeOpacity={0.85}
          style={s.body}
          disabled={!anthem.previewUrl}
        >
          <CircularWaveform
            playing={isPlaying}
            initials={initials}
            bgColor={bgColor}
            textColor={textColor}
          />
          <Text style={s.songTitle} numberOfLines={1}>{anthem.name}</Text>
          <Text style={s.songArtist} numberOfLines={1}>{anthem.artist}</Text>
          {isPlaying ? (
            <View style={s.playingRow}>
              <View style={s.playingDot} />
              <Text style={s.playingText}>playing  •  {fmtMSS(Math.floor(elapsed))}</Text>
            </View>
          ) : (
            <View style={{ height: 18 }} />
          )}
        </TouchableOpacity>

        <View style={s.banner}>
          <Text style={s.bannerText}>
            {isPlaying ? 'NOW PLAYING  •  TAP TO PAUSE' : 'ANTHEM SET  •  TAP TO PREVIEW'}
          </Text>
        </View>
      </View>

      {onChangeSong && (
        <TouchableOpacity onPress={onChangeSong} activeOpacity={0.7} style={s.changeLink}>
          <Text style={s.changeLinkText}>change song</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.09)',
  },
  body: {
    alignItems: 'center',
    paddingTop: 0,
    paddingBottom: 10,
    paddingHorizontal: 0,
    gap: 6,
  },
  tapPreview: {
    alignSelf: 'flex-end',
    fontSize: 11,
    color: '#888780',
    letterSpacing: 0.4,
    marginBottom: -4,
  },
  songTitle: {
    fontSize: 22,
    color: '#1A1916',
    fontFamily: 'PlayfairDisplay_400Regular_Italic',
    textAlign: 'center',
    marginTop: 4,
  },
  songArtist: {
    fontSize: 14,
    color: '#5F5E5A',
    textAlign: 'center',
    marginTop: -4,
  },
  playingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  playingDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#1D9E75',
  },
  playingText: {
    fontSize: 12,
    color: '#1D9E75',
    fontWeight: '500',
  },
  banner: {
    backgroundColor: '#2C2C2A',
    paddingVertical: 10,
    alignItems: 'center',
  },
  bannerText: {
    fontSize: 10,
    color: '#FFFFFF',
    letterSpacing: 1.2,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  changeLink: { alignItems: 'center', marginTop: 8 },
  changeLinkText: { fontSize: 11, color: '#185FA5' },
});
