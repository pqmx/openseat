import React, { useState } from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import SoundWaveRing from '../components/SoundWaveRing';

const PALETTE = [
  { label: 'Coral', hex: '#E8927C' },
  { label: 'Sage', hex: '#7BBF8E' },
  { label: 'Indigo', hex: '#7F77DD' },
  { label: 'Amber', hex: '#EF9F27' },
  { label: 'Rose', hex: '#D4537E' },
];

export default function TestSoundWave() {
  const [playing, setPlaying] = useState(false);
  const [colorIdx, setColorIdx] = useState(0);
  const { hex, label } = PALETTE[colorIdx];

  return (
    <SafeAreaView style={s.safe}>
      {/* Header */}
      <View style={s.header}>
        <View style={s.dot} />
        <Text style={s.headerText}>SoundWaveRing</Text>
      </View>

      {/* Demo card */}
      <View style={s.card}>
        {/* Avatar + ring stacked */}
        <View style={s.ringWrap}>
          <SoundWaveRing color={hex} playing={playing} />
          {/* Avatar centered over ring */}
          <View style={[s.avatar, { borderColor: hex }]}>
            <Text style={s.initials}>PM</Text>
          </View>
        </View>

        {/* Status label */}
        <Text style={[s.statusLabel, { color: playing ? hex : '#ADABA4' }]}>
          {playing ? '♪  now playing' : 'idle'}
        </Text>
      </View>

      {/* Controls */}
      <View style={s.controls}>
        {/* Play / pause */}
        <Pressable
          onPress={() => setPlaying((p) => !p)}
          style={[s.playBtn, { backgroundColor: playing ? hex : '#2C2C2A' }]}
        >
          <Text style={s.playBtnText}>{playing ? '⏸  pause' : '▶  play'}</Text>
        </Pressable>

        {/* Color swatches */}
        <Text style={s.swatchLabel}>color</Text>
        <View style={s.swatchRow}>
          {PALETTE.map((p, i) => (
            <Pressable
              key={p.hex}
              onPress={() => setColorIdx(i)}
              style={[
                s.swatch,
                { backgroundColor: p.hex },
                i === colorIdx && s.swatchActive,
              ]}
            />
          ))}
        </View>
        <Text style={s.swatchName}>{label}</Text>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FBFAF5' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 24,
  },
  dot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#c0502b' },
  headerText: { fontSize: 11, fontWeight: '600', color: '#2C2C2A', letterSpacing: 0.8, textTransform: 'uppercase' },

  card: {
    marginHorizontal: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.07)',
    paddingVertical: 48,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },

  ringWrap: {
    width: 160,
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatar: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#F0EDE6',
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontSize: 22,
    fontWeight: '500',
    color: '#2C2C2A',
  },

  statusLabel: {
    marginTop: 20,
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.3,
  },

  controls: {
    marginTop: 32,
    paddingHorizontal: 24,
    alignItems: 'center',
    gap: 16,
  },

  playBtn: {
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 999,
    minWidth: 160,
    alignItems: 'center',
  },
  playBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600', letterSpacing: 0.2 },

  swatchLabel: {
    fontSize: 11,
    color: '#888780',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    fontWeight: '500',
  },
  swatchRow: { flexDirection: 'row', gap: 12 },
  swatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
    opacity: 0.7,
  },
  swatchActive: {
    opacity: 1,
    transform: [{ scale: 1.25 }],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  swatchName: { fontSize: 12, color: '#ADABA4', fontWeight: '500' },
});
