import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Image } from 'expo-image';
import { useAnthemPlayer } from '../hooks/use-anthem-player';
import type { Anthem } from '../constants/data';

interface TrackData {
  name: string;
  artist: string;
  albumArtUrl: string;
  previewUrl: string;
  provider?: string;
}

interface Props {
  visible: boolean;
  onClose: () => void;
  onSave: (anthem: Anthem) => void;
}

function extractSpotifyTrackId(url: string): string | null {
  const m = url.match(/open\.spotify\.com\/track\/([A-Za-z0-9]+)/);
  return m ? m[1] : null;
}

async function resolveLink(url: string): Promise<TrackData | null> {
  const trackId = extractSpotifyTrackId(url);

  let embedResult: TrackData | null = null;

  // Try Spotify embed page for full metadata + preview URL
  if (trackId) {
    try {
      const res = await fetch(`https://open.spotify.com/embed/track/${trackId}`);
      const html = await res.text();
      const m = html.match(/<script id="__NEXT_DATA__[^>]*>([\s\S]+?)<\/script>/);
      if (m) {
        const json = JSON.parse(m[1]);
        const entity =
          json?.props?.pageProps?.state?.data?.entity ??
          json?.props?.pageProps?.initialStoreState?.entities?.tracks?.[`spotify:track:${trackId}`];
        if (entity) {
          const sources: { url?: string }[] = entity.coverArt?.sources ?? [];
          // coverArt.sources is sorted small→large; take the largest
          const coverArtUrl = sources.length > 0 ? sources[sources.length - 1]?.url ?? '' : '';
          embedResult = {
            name: entity.name ?? '',
            artist: entity.artists?.map((a: { name: string }) => a.name).join(', ') ?? '',
            albumArtUrl: entity.album?.images?.[0]?.url ?? coverArtUrl,
            previewUrl: entity.audioPreview?.url ?? entity.preview_url ?? '',
            provider: 'Spotify',
          };
        }
      }
    } catch {}
  }

  // If embed succeeded but album art is missing, fetch oEmbed just for the thumbnail
  if (embedResult && !embedResult.albumArtUrl) {
    try {
      const res = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(url)}`);
      if (res.ok) {
        const data = await res.json();
        embedResult.albumArtUrl = data.thumbnail_url ?? '';
      }
    } catch {}
  }

  if (embedResult) return embedResult;

  // Fallback: oEmbed (works for Spotify + Apple Music, no preview URL)
  const oembedBase = url.toLowerCase().includes('spotify.com')
    ? 'https://open.spotify.com/oembed'
    : url.toLowerCase().includes('music.apple.com')
    ? 'https://music.apple.com/oembed'
    : null;

  if (oembedBase) {
    try {
      const res = await fetch(`${oembedBase}?url=${encodeURIComponent(url)}`);
      if (!res.ok) throw new Error('bad');
      const data = await res.json();
      return {
        name: data.title ?? '',
        artist: data.author_name ?? '',
        albumArtUrl: data.thumbnail_url ?? '',
        previewUrl: '',
        provider: data.provider_name,
      };
    } catch {}
  }

  return null;
}

// ─── Mini EQ bars ────────────────────────────────────────────────────────────
function MiniEQ() {
  return (
    <View style={eq.wrap}>
      {[0, 1, 2].map((i) => (
        <View key={i} style={[eq.bar, { height: 4 + i * 3 }]} />
      ))}
    </View>
  );
}
const eq = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'flex-end', gap: 2 },
  bar: { width: 2.5, backgroundColor: '#FFFFFF', borderRadius: 1 },
});

// ─── Main component ───────────────────────────────────────────────────────────
export default function AnthemLinkModal({ visible, onClose, onSave }: Props) {
  const [link, setLink] = useState('');
  const [track, setTrack] = useState<TrackData | null>(null);
  const [fetching, setFetching] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { isPlaying, isBuffering, toggle, stop } = useAnthemPlayer(track?.previewUrl ?? null);

  // Debounced resolve
  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    const trimmed = link.trim();
    const isMusic =
      trimmed.includes('spotify.com') || trimmed.includes('music.apple.com');

    if (!trimmed || !isMusic) {
      setTrack(null);
      setFetching(false);
      setFetchError(false);
      return;
    }

    setFetching(true);
    setFetchError(false);

    timer.current = setTimeout(async () => {
      const result = await resolveLink(trimmed);
      if (result) {
        setTrack(result);
      } else {
        setFetchError(true);
      }
      setFetching(false);
    }, 600);

    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [link]);

  // Stop audio when modal closes
  useEffect(() => {
    if (!visible) stop();
  }, [visible]);

  // Stop audio when the page unmounts (navigating away)
  useEffect(() => {
    return () => {
      stop();
    };
  }, []);

  function reset() {
    stop();
    setLink('');
    setTrack(null);
    setFetching(false);
    setFetchError(false);
  }

  function handleClose() { reset(); onClose(); }

  function handleSave() {
    if (!link.trim()) return;
    stop();
    onSave({
      trackId: Date.now().toString(),
      name: track?.name ?? '',
      artist: track?.artist ?? '',
      albumArtUrl: track?.albumArtUrl ?? '',
      previewUrl: track?.previewUrl ?? '',
      durationMs: 0,
      spotifyUrl: link.trim(),
    });
    reset();
    onClose();
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <KeyboardAvoidingView
        style={m.kav}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <TouchableOpacity style={m.overlay} activeOpacity={1} onPress={handleClose}>
          <TouchableOpacity activeOpacity={1} style={m.sheet} onPress={() => {}}>
            <Text style={m.title}>add your anthem</Text>
            <Text style={m.sub}>the song that's you right now</Text>

            <TextInput
              style={m.input}
              value={link}
              onChangeText={setLink}
              placeholder="paste a spotify or apple music link…"
              placeholderTextColor="#ADABA4"
              autoCapitalize="none"
              keyboardType="url"
              returnKeyType="done"
              onSubmitEditing={handleSave}
              autoFocus
            />

            {/* Loading */}
            {fetching && (
              <View style={m.statusRow}>
                <ActivityIndicator size="small" color="#888780" />
                <Text style={m.statusText}>looking up song…</Text>
              </View>
            )}

            {/* Error */}
            {!fetching && fetchError && (
              <View style={m.statusRow}>
                <Text style={m.errorText}>couldn't find that song — check the link.</Text>
              </View>
            )}

            {/* Preview card */}
            {!fetching && track && (
              <View style={m.previewCard}>
                {track.albumArtUrl ? (
                  <Image source={{ uri: track.albumArtUrl }} style={m.art} />
                ) : (
                  <View style={[m.art, m.artFallback]}>
                    <Text style={m.artGlyph}>♫</Text>
                  </View>
                )}

                <View style={m.previewInfo}>
                  {track.name ? (
                    <Text style={m.previewName} numberOfLines={1}>{track.name}</Text>
                  ) : null}
                  {track.artist ? (
                    <Text style={m.previewArtist} numberOfLines={1}>{track.artist}</Text>
                  ) : null}
                  {track.provider ? (
                    <Text style={m.previewSource}>{track.provider}</Text>
                  ) : null}
                </View>

                {/* Play button — only if preview URL available */}
                {track.previewUrl ? (
                  <TouchableOpacity
                    style={[m.playBtn, isPlaying && m.playBtnActive]}
                    onPress={toggle}
                    activeOpacity={0.8}
                    accessibilityLabel={isPlaying ? 'Pause preview' : 'Play preview'}
                  >
                    {isBuffering ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : isPlaying ? (
                      <MiniEQ />
                    ) : (
                      <Text style={m.playIcon}>▶</Text>
                    )}
                  </TouchableOpacity>
                ) : null}
              </View>
            )}

            {/* Buttons */}
            <View style={m.buttons}>
              <TouchableOpacity style={m.cancelBtn} onPress={handleClose} activeOpacity={0.7}>
                <Text style={m.cancelText}>cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[m.saveBtn, !link.trim() && m.saveBtnDim]}
                onPress={handleSave}
                activeOpacity={0.8}
                disabled={!link.trim()}
              >
                <Text style={m.saveText}>add</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const m = StyleSheet.create({
  kav: { flex: 1 },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 22,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 10,
  },
  title: { fontSize: 16, fontWeight: '600', color: '#1A1916', marginBottom: 3 },
  sub: { fontSize: 12, color: '#888780', marginBottom: 16 },
  input: {
    backgroundColor: '#F5F4EF',
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 14,
    color: '#1A1916',
    marginBottom: 10,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 10,
  },
  statusText: { fontSize: 13, color: '#888780' },
  errorText: { fontSize: 12, color: '#c0502b' },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F5F4EF',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  art: { width: 46, height: 46, borderRadius: 7 },
  artFallback: { backgroundColor: '#E8E6DF', alignItems: 'center', justifyContent: 'center' },
  artGlyph: { fontSize: 18, color: '#888780' },
  previewInfo: { flex: 1, minWidth: 0 },
  previewName: { fontSize: 13, fontWeight: '600', color: '#1A1916' },
  previewArtist: { fontSize: 12, color: '#5F5E5A', marginTop: 2 },
  previewSource: { fontSize: 10, color: '#1DB954', marginTop: 3, fontWeight: '500' },
  playBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2C2C2A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtnActive: { backgroundColor: '#1DB954' },
  playIcon: { fontSize: 10, color: '#FFFFFF', marginLeft: 2 },
  buttons: { flexDirection: 'row', gap: 10 },
  cancelBtn: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.12)',
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelText: { fontSize: 14, color: '#5F5E5A', fontWeight: '500' },
  saveBtn: {
    flex: 1,
    backgroundColor: '#1DB954',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  saveBtnDim: { opacity: 0.4 },
  saveText: { fontSize: 14, color: '#FFFFFF', fontWeight: '600' },
});
