import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../lib/supabase';
import type { Anthem } from '../constants/data';
import { useAnthemPlayer } from '../hooks/use-anthem-player';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSelect: (anthem: Anthem) => void;
}

// ─── Skeleton row ─────────────────────────────────────────────────────────────
function SkeletonRow() {
  return (
    <View style={sk.row}>
      <View style={sk.art} />
      <View style={sk.lines}>
        <View style={[sk.line, { width: '60%' }]} />
        <View style={[sk.line, { width: '40%', marginTop: 6 }]} />
      </View>
    </View>
  );
}

const sk = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 10 },
  art: { width: 44, height: 44, borderRadius: 8, backgroundColor: '#F1EFE8' },
  lines: { flex: 1 },
  line: { height: 10, borderRadius: 5, backgroundColor: '#F1EFE8' },
});

// ─── Track row ────────────────────────────────────────────────────────────────
const TrackRow = React.memo(function TrackRow({
  track,
  isActive,
  isPlaying,
  onPlayPress,
  onSelect,
}: {
  track: Anthem;
  isActive: boolean;
  isPlaying: boolean;
  onPlayPress: (track: Anthem) => void;
  onSelect: (track: Anthem) => void;
}) {
  const playing = isActive && isPlaying;
  return (
    <TouchableOpacity style={tr.row} onPress={() => onSelect(track)} activeOpacity={0.7}>
      {track.albumArtUrl
        ? <Image source={{ uri: track.albumArtUrl }} style={tr.art} />
        : <View style={[tr.art, tr.artFallback]} />}
      <View style={tr.info}>
        <Text style={tr.name} numberOfLines={1}>{track.name}</Text>
        <Text style={tr.artist} numberOfLines={1}>{track.artist}</Text>
      </View>
      <TouchableOpacity
        style={[tr.playBtn, playing && tr.playBtnActive]}
        onPress={() => onPlayPress(track)}
        activeOpacity={0.8}
        accessibilityLabel={playing ? 'Pause preview' : 'Play preview'}
        accessibilityRole="button"
      >
        {playing
          ? <ActivityIndicator size="small" color="#FFFFFF" />
          : <Text style={[tr.playIcon, playing && tr.playIconActive]}>▶</Text>}
      </TouchableOpacity>
    </TouchableOpacity>
  );
});

const tr = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 10 },
  art: { width: 44, height: 44, borderRadius: 8 },
  artFallback: { backgroundColor: '#F1EFE8' },
  info: { flex: 1, minWidth: 0 },
  name: { fontSize: 13, fontWeight: '500', color: '#2C2C2A' },
  artist: { fontSize: 12, color: '#5F5E5A', marginTop: 1 },
  playBtn: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: '#F1EFE8',
    alignItems: 'center', justifyContent: 'center',
  },
  playBtnActive: { backgroundColor: '#2C2C2A' },
  playIcon: { fontSize: 9, color: '#2C2C2A' },
  playIconActive: { color: '#FFFFFF' },
});

// ─── Modal ────────────────────────────────────────────────────────────────────
export default function SpotifySearchModal({ visible, onClose, onSelect }: Props) {
  const [query, setQuery] = useState('');
  const [tracks, setTracks] = useState<Anthem[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [activeTrackId, setActiveTrackId] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingPlayRef = useRef(false);

  const activeTrack = tracks.find((t) => t.trackId === activeTrackId);
  const player = useAnthemPlayer(activeTrack?.previewUrl);

  // Reset on close
  useEffect(() => {
    if (!visible) {
      setQuery('');
      setTracks([]);
      setHasError(false);
      setActiveTrackId(null);
      pendingPlayRef.current = false;
    }
  }, [visible]);

  // Auto-play after switching tracks
  useEffect(() => {
    if (pendingPlayRef.current && activeTrack?.previewUrl) {
      pendingPlayRef.current = false;
      const t = setTimeout(() => player.toggle(), 80);
      return () => clearTimeout(t);
    }
  }, [activeTrack?.previewUrl]);

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const q = query.trim();
    if (!q) {
      setTracks([]);
      setHasError(false);
      setLoading(false);
      return;
    }
    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const { data, error } = await supabase.functions.invoke('spotify-search', { body: { q } });
        if (error) throw error;
        setTracks((data?.tracks ?? []) as Anthem[]);
        setHasError(false);
      } catch {
        setHasError(true);
        setTracks([]);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query]);

  const handleRowPlayPress = useCallback((track: Anthem) => {
    if (activeTrackId === track.trackId) {
      player.toggle();
    } else {
      player.stop();
      pendingPlayRef.current = true;
      setActiveTrackId(track.trackId);
    }
  }, [activeTrackId, player]);

  const handleSelect = useCallback((track: Anthem) => {
    player.stop();
    onSelect(track);
    onClose();
  }, [player, onSelect, onClose]);

  const retry = useCallback(() => {
    const q = query.trim();
    if (!q) return;
    setHasError(false);
    setLoading(true);
    supabase.functions.invoke('spotify-search', { body: { q } })
      .then(({ data, error }) => {
        if (error) throw error;
        setTracks((data?.tracks ?? []) as Anthem[]);
      })
      .catch(() => setHasError(true))
      .finally(() => setLoading(false));
  }, [query]);

  const renderBody = () => {
    const q = query.trim();
    if (!q) return null;
    if (loading) return (
      <View>{[0, 1, 2, 3, 4].map((i) => <SkeletonRow key={i} />)}</View>
    );
    if (hasError) return (
      <View style={m.centerWrap}>
        <Text style={m.emptyText}>couldn't reach Spotify</Text>
        <TouchableOpacity onPress={retry} activeOpacity={0.8} style={m.retryBtn}>
          <Text style={m.retryText}>retry</Text>
        </TouchableOpacity>
      </View>
    );
    if (!tracks.length) return (
      <View style={m.centerWrap}>
        <Text style={m.emptyText}>no results — try a different query</Text>
      </View>
    );
    return (
      <FlatList
        data={tracks}
        keyExtractor={(t) => t.trackId}
        renderItem={({ item }) => (
          <TrackRow
            track={item}
            isActive={activeTrackId === item.trackId}
            isPlaying={player.isPlaying}
            onPlayPress={handleRowPlayPress}
            onSelect={handleSelect}
          />
        )}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      />
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={m.safe}>
        <View style={m.header}>
          <Text style={m.title}>Search Spotify</Text>
          <TouchableOpacity onPress={onClose} hitSlop={10} activeOpacity={0.7}>
            <Text style={m.closeBtn}>✕</Text>
          </TouchableOpacity>
        </View>

        <View style={m.inputWrap}>
          <TextInput
            style={m.input}
            value={query}
            onChangeText={setQuery}
            placeholder="search for a song…"
            placeholderTextColor="#888780"
            autoFocus
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
          />
          {loading && (
            <ActivityIndicator size="small" color="#1DB954" style={{ marginRight: 4 }} />
          )}
          {query.length > 0 && !loading && (
            <TouchableOpacity onPress={() => setQuery('')} hitSlop={10} activeOpacity={0.7}>
              <Text style={m.inputClear}>×</Text>
            </TouchableOpacity>
          )}
        </View>

        {renderBody()}
      </SafeAreaView>
    </Modal>
  );
}

const m = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FBFAF5' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 14,
  },
  title: { fontSize: 17, fontWeight: '500', color: '#2C2C2A' },
  closeBtn: { fontSize: 18, color: '#5F5E5A' },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: 16, marginBottom: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 12, borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.10)',
    paddingHorizontal: 14, paddingVertical: 11,
  },
  input: { flex: 1, fontSize: 15, color: '#2C2C2A' },
  inputClear: { fontSize: 20, color: '#ADABA4', lineHeight: 22 },
  centerWrap: { alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
  emptyText: { fontSize: 14, color: '#888780', textAlign: 'center' },
  retryBtn: {
    marginTop: 12, paddingHorizontal: 20, paddingVertical: 8,
    borderRadius: 20, borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.14)',
  },
  retryText: { fontSize: 13, color: '#185FA5' },
});
