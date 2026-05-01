import React, { useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
} from 'react-native';
import { Image } from 'expo-image';
import Svg, { Path, Rect } from 'react-native-svg';
import { useFocusEffect } from 'expo-router';
import AvatarCircle from './AvatarCircle';
import { useAnthemPlayer } from '../hooks/use-anthem-player';
import type { Anthem, AvatarColor } from '../constants/data';

// ─── Constants ────────────────────────────────────────────────────────────────
const BAR_COUNT = 52;
const BAR_W = 2;
const BAR_GAP = 1.5;
const AVATAR_SIZE = 72; // matches AvatarCircle size="xl"
const CONTAINER_W = Math.round(BAR_COUNT * (BAR_W + BAR_GAP));
const AVATAR_LEFT = Math.round((CONTAINER_W - AVATAR_SIZE) / 2);
const WAVE_PERIOD = 900;

// ─── Pre-compute bar heights and static styles ──────────────────────────────
const BAR_HEIGHTS = Array.from({ length: BAR_COUNT }, (_, i) => {
  const t = i / BAR_COUNT;
  return Math.max(4, Math.round(
    20 + Math.sin(t * Math.PI * 3) * 22 +
    Math.sin(t * Math.PI * 5 + 1) * 12 +
    Math.sin(t * Math.PI * 7 + 2) * 6,
  ));
});

// Pre-compute the static height for each bar — avoids 52 inline style objects per render
const BAR_STATIC_HEIGHTS = BAR_HEIGHTS.map((h) => ({
  height: Math.min(h, AVATAR_SIZE - 6),
}));

// ─── Play / Pause icon ────────────────────────────────────────────────────────
function PlayPauseIcon({ playing }: { playing: boolean }) {
  if (playing) {
    return (
      <Svg width={12} height={12} viewBox="0 0 24 24" fill="#FFFFFF">
        <Rect x="6" y="4" width="4" height="16" rx="1" />
        <Rect x="14" y="4" width="4" height="16" rx="1" />
      </Svg>
    );
  }
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="#FFFFFF">
      <Path d="M8 5v14l11-7z" />
    </Svg>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────
interface Props {
  anthem?: Anthem | null;
  initials: string;
  color: AvatarColor;
  imageUrl?: string | null;
}

export default function ProfileAnthemAvatar({ anthem, initials, color, imageUrl }: Props) {
  const { isPlaying, toggle, stop } = useAnthemPlayer(anthem?.previewUrl ?? null);

  // Stop music when navigating away from the screen
  const stopRef = useRef(stop);
  stopRef.current = stop;
  useFocusEffect(
    useCallback(() => {
      return () => {
        stopRef.current();
      };
    }, [])
  );

  const scaleAnims = useRef(
    Array.from({ length: BAR_COUNT }, () => new Animated.Value(1.0))
  ).current;

  const barOpacity = useRef(new Animated.Value(0.2)).current;

  useEffect(() => {
    // Fade opacity up when playing, back to subtle when idle
    Animated.timing(barOpacity, {
      toValue: isPlaying ? 0.65 : 0.2,
      duration: 400,
      useNativeDriver: true,
    }).start();

    if (!isPlaying) {
      // Stop all loops and snap back to static full height
      scaleAnims.forEach((s) =>
        Animated.timing(s, { toValue: 1.0, duration: 300, useNativeDriver: true }).start()
      );
      return;
    }

    // Gentle idle-style oscillation when playing
    const maxScale = 0.55;
    const minScale = 0.12;
    const period   = WAVE_PERIOD * 1.8;

    const loops = scaleAnims.map((scale, i) => {
      const phaseDelay = (i / BAR_COUNT) * period * 0.85;
      return Animated.loop(
        Animated.sequence([
          Animated.delay(phaseDelay),
          Animated.timing(scale, {
            toValue: maxScale,
            duration: period / 2,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: minScale,
            duration: period / 2,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      );
    });

    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [isPlaying]);

  return (
    <View style={styles.root}>
      {/* Wave bars + avatar */}
      <View style={styles.waveContainer}>
        <Animated.View style={[styles.barsRow, { opacity: barOpacity }]}>
          {BAR_STATIC_HEIGHTS.map((heightStyle, i) => (
            <Animated.View
              key={i}
              style={[
                styles.bar,
                heightStyle,
                { transform: [{ scaleY: scaleAnims[i] }] },
              ]}
            />
          ))}
        </Animated.View>

        <View style={[styles.avatarWrap, { left: AVATAR_LEFT }]}>
          <AvatarCircle initials={initials} color={color} size="xl" imageUrl={imageUrl} />
          {anthem && (
            <TouchableOpacity style={styles.playBtn} onPress={toggle} activeOpacity={0.85}>
              <PlayPauseIcon playing={isPlaying} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Song info */}
      {anthem && (
        <View style={styles.songRow}>
          {anthem.albumArtUrl ? (
            <Image source={{ uri: anthem.albumArtUrl }} style={styles.artSquare} />
          ) : (
            <View style={[styles.artSquare, styles.artFallback]}>
              <Text style={styles.artGlyph}>♫</Text>
            </View>
          )}
          <View>
            <Text style={styles.songTitle} numberOfLines={1}>{anthem.name}</Text>
            <Text style={styles.songArtist} numberOfLines={1}>{anthem.artist}</Text>
          </View>
        </View>
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const ACCENT = '#c0502b';

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    gap: 8,
  },

  waveContainer: {
    width: CONTAINER_W,
    height: AVATAR_SIZE,
  },
  barsRow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: BAR_GAP,
  },
  bar: {
    width: BAR_W,
    borderRadius: 2,
    backgroundColor: ACCENT,
  },

  avatarWrap: {
    position: 'absolute',
    top: 0,
    zIndex: 2,
  },
  playBtn: {
    position: 'absolute',
    bottom: 0,
    right: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#2C2C2A',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },

  songRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  artSquare: {
    width: 30,
    height: 30,
    borderRadius: 8,
  },
  artFallback: {
    backgroundColor: ACCENT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  artGlyph: {
    fontSize: 14,
    color: '#FFFFFF',
  },
  songTitle: {
    fontFamily: 'PlayfairDisplay_400Regular_Italic',
    fontSize: 14,
    color: '#1A1916',
  },
  songArtist: {
    fontSize: 11,
    color: '#5F5E5A',
    marginTop: 1,
  },
});
