import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Linking,
} from 'react-native';
import { Image } from 'expo-image';
import type { Anthem } from '../constants/data';

export type { Anthem };

// ─── Filled State ─────────────────────────────────────────────────────────────
function FilledCard({ anthem, editable, onChangeSong }: { anthem: Anthem; editable: boolean; onChangeSong?: () => void }) {
  const openSpotify = () => {
    const deepLink = `spotify:track:${anthem.trackId}`;
    Linking.canOpenURL(deepLink).then((supported) => {
      Linking.openURL(supported ? deepLink : anthem.spotifyUrl);
    });
  };

  return (
    <View style={s.card}>
      {/* Main row */}
      <View style={s.mainRow}>
        {anthem.albumArtUrl
          ? <Image source={{ uri: anthem.albumArtUrl }} style={s.art} />
          : <View style={[s.art, s.artFallback]}><View style={s.artDot} /></View>}

        <View style={s.info}>
          <Text style={s.name} numberOfLines={1}>{anthem.name}</Text>
          <Text style={s.artist} numberOfLines={1}>{anthem.artist}</Text>

          <TouchableOpacity style={s.metaRow} onPress={openSpotify} activeOpacity={0.7}>
            <Text style={s.spotifyGlyph}>♫</Text>
            <Text style={s.metaDot}>·</Text>
            <Text style={s.previewLabel}>open in spotify</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Action row */}
      <View style={s.actionRow}>
        {editable && (
          <TouchableOpacity style={[s.actionBtn, s.actionBtnBorder]} onPress={onChangeSong} activeOpacity={0.7}>
            <Text style={s.actionText}>change</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={s.actionBtn} onPress={openSpotify} activeOpacity={0.7}>
          <Text style={s.actionText}>open in spotify</Text>
        </TouchableOpacity>
      </View>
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
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.08)',
    overflow: 'hidden',
  },

  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    paddingBottom: 10,
  },
  art: { width: 48, height: 48, borderRadius: 10 },
  artFallback: {
    backgroundColor: '#F1EFE8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  artDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#000000' },

  info: { flex: 1, minWidth: 0 },
  name: {
    fontFamily: 'PlayfairDisplay_400Regular_Italic',
    fontSize: 15,
    color: '#2C2C2A',
    lineHeight: 19,
  },
  artist: { fontSize: 11, color: '#5F5E5A', marginTop: 2 },

  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  spotifyGlyph: { fontSize: 10, color: '#c0502b' },
  metaDot: { fontSize: 10, color: '#B4B2A9' },
  previewLabel: { fontSize: 10, color: '#888780' },

  actionRow: {
    flexDirection: 'row',
    borderTopWidth: 0.5,
    borderTopColor: 'rgba(0,0,0,0.08)',
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  actionBtnBorder: {
    borderRightWidth: 0.5,
    borderRightColor: 'rgba(0,0,0,0.08)',
  },
  actionText: { fontSize: 12, color: '#5F5E5A' },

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
