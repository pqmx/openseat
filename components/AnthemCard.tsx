import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Animated,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { useAnthemPlayer } from '../hooks/use-anthem-player';
import type { Anthem } from '../constants/data';

export type { Anthem };

// ─── EQ Bars ─────────────────────────────────────────────────────────────────
function EQBars({ playing }: { playing: boolean }) {
  const bars = [
    useRef(new Animated.Value(0.3)).current,
    useRef(new Animated.Value(0.3)).current,
    useRef(new Animated.Value(0.3)).current,
  ];

  useEffect(() => {
    const durations = [600, 800, 700];
    const animations = bars.map((bar, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(bar, { toValue: 1, duration: durations[i], useNativeDriver: true }),
          Animated.timing(bar, { toValue: 0.25, duration: durations[i], useNativeDriver: true }),
        ]),
        { resetBeforeIteration: false },
      ),
    );

    if (playing) {
      bars.forEach((bar, i) =>
        Animated.delay(i * 150).start(() => animations[i].start()),
      );
    } else {
      animations.forEach((a) => a.stop());
      bars.forEach((bar) =>
        Animated.timing(bar, { toValue: 0.3, duration: 150, useNativeDriver: true }).start(),
      );
    }

    return () => { animations.forEach((a) => a.stop()); };
  }, [playing]);

  return (
    <View style={eq.wrap}>
      {bars.map((bar, i) => (
        <Animated.View key={i} style={[eq.bar, { transform: [{ scaleY: bar }] }]} />
      ))}
    </View>
  );
}

const eq = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'flex-end', gap: 2, height: 14 },
  bar: { width: 2, height: 14, borderRadius: 2, backgroundColor: '#FFFFFF', transformOrigin: 'bottom' },
});

// ─── Format seconds as M:SS ───────────────────────────────────────────────────
function fmtMSS(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

// ─── Filled State ─────────────────────────────────────────────────────────────
function FilledCard({ anthem, editable, onChangeSong }: { anthem: Anthem; editable: boolean; onChangeSong?: () => void }) {
  const { isPlaying, isBuffering, elapsed, progress, toggle } = useAnthemPlayer(anthem.previewUrl);

  const openSpotify = () => {
    const deepLink = `spotify:track:${anthem.trackId}`;
    Linking.canOpenURL(deepLink).then((supported) => {
      Linking.openURL(supported ? deepLink : anthem.spotifyUrl);
    });
  };

  return (
    <View>
      <View style={s.card}>
        {anthem.albumArtUrl
          ? <Image source={{ uri: anthem.albumArtUrl }} style={s.art} />
          : <View style={[s.art, s.artFallback]}><View style={s.artDot} /></View>}

        <View style={s.info}>
          <Text style={s.name} numberOfLines={1}>{anthem.name}</Text>
          <Text style={s.artist} numberOfLines={1}>{anthem.artist}</Text>

          {isPlaying ? (
            <View
              style={s.progressWrap}
              accessibilityRole="progressbar"
              accessibilityValue={{ min: 0, max: 30, now: Math.floor(elapsed) }}
            >
              <Text style={s.progressElapsed}>{fmtMSS(Math.floor(elapsed))}</Text>
              <View style={s.progressTrack}>
                <View style={[s.progressFill, { width: `${Math.min(progress * 100, 100)}%` as any }]} />
              </View>
              <Text style={s.progressMax}>0:30</Text>
            </View>
          ) : (
            <TouchableOpacity style={s.metaRow} onPress={openSpotify} activeOpacity={0.7} accessibilityLabel="Open in Spotify" accessibilityRole="link">
              <Text style={s.spotifyGlyph}>♫</Text>
              <Text style={s.metaDot}>·</Text>
              <Text style={s.previewLabel}>open in spotify</Text>
            </TouchableOpacity>
          )}
        </View>

        {anthem.previewUrl ? (
          <TouchableOpacity
            style={[s.playBtn, isPlaying && s.playBtnActive]}
            onPress={toggle}
            activeOpacity={0.8}
            accessibilityLabel={isPlaying ? 'Pause anthem preview' : 'Play anthem preview'}
            accessibilityRole="button"
          >
            {isBuffering ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : isPlaying ? (
              <EQBars playing={true} />
            ) : (
              <Text style={s.playIcon}>▶</Text>
            )}
          </TouchableOpacity>
        ) : null}
      </View>

      {editable && (
        <TouchableOpacity onPress={onChangeSong} activeOpacity={0.7} style={s.changeLink}>
          <Text style={s.changeLinkText}>change song</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────
function EmptyCard({ onPress }: { onPress?: () => void }) {
  return (
    <TouchableOpacity style={s.emptyCard} onPress={onPress} activeOpacity={0.7}>
      <View style={s.emptyIcon}>
        <Text style={s.emptyIconText}>♫</Text>
      </View>
      <View style={s.emptyText}>
        <Text style={s.emptyTitle}>add your anthem</Text>
        <Text style={s.emptySub}>tap to add a song</Text>
      </View>
    </TouchableOpacity>
  );
}

// ─── Public Component ─────────────────────────────────────────────────────────
export default function AnthemCard({
  anthem,
  editable = false,
  onChangeSong,
}: {
  anthem?: Anthem | null;
  editable?: boolean;
  onChangeSong?: () => void;
}) {
  if (!anthem) {
    return editable ? <EmptyCard onPress={onChangeSong} /> : null;
  }
  return <FilledCard anthem={anthem} editable={editable} onChangeSong={onChangeSong} />;
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.08)',
    padding: 12,
  },
  art: { width: 48, height: 48, borderRadius: 8 },
  artFallback: {
    backgroundColor: '#F1EFE8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  artDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#000000' },
  info: { flex: 1, minWidth: 0 },
  name: { fontSize: 12, fontWeight: '500', color: '#2C2C2A' },
  artist: { fontSize: 11, color: '#5F5E5A', marginTop: 1 },

  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  spotifyGlyph: { fontSize: 10, color: '#c0502b' },
  metaDot: { fontSize: 10, color: '#B4B2A9' },
  previewLabel: { fontSize: 10, color: '#888780' },

  progressWrap: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 5 },
  progressElapsed: { fontSize: 10, color: '#888780', width: 26 },
  progressTrack: {
    flex: 1,
    height: 3,
    backgroundColor: '#E8E6DF',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#c0502b', borderRadius: 2 },
  progressMax: { fontSize: 10, color: '#888780', width: 26, textAlign: 'right' },

  playBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#2C2C2A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtnActive: { backgroundColor: '#c0502b' },
  playIcon: { fontSize: 11, color: '#FFFFFF' },

  changeLink: { alignItems: 'center', marginTop: 8 },
  changeLinkText: { fontSize: 11, color: '#185FA5' },

  emptyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 14,
    borderWidth: 0.8,
    borderStyle: 'dashed',
    borderColor: 'rgba(192,80,43,0.35)',
    backgroundColor: '#FEF3EF',
    padding: 14,
  },
  emptyIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FDEEE8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIconText: { fontSize: 16, color: '#c0502b' },
  emptyText: { flex: 1 },
  emptyTitle: { fontSize: 12, fontWeight: '500', color: '#2C2C2A' },
  emptySub: { fontSize: 10, color: '#888780', marginTop: 2 },
});
