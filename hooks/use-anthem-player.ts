import { useCallback, useEffect, useMemo } from 'react';
import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from 'expo-audio';

const PREVIEW_DURATION = 30;

// Set audio mode once at module level — no need to call per-component or per-URL change
let audioModeSet = false;
function ensureAudioMode() {
  if (!audioModeSet) {
    audioModeSet = true;
    setAudioModeAsync({ playsInSilentModeIOS: true });
  }
}

export function useAnthemPlayer(previewUrl: string | null | undefined) {
  const player = useAudioPlayer(previewUrl || null);
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    if (previewUrl) ensureAudioMode();
  }, [previewUrl]);

  // Stop playback when the component unmounts (page exit)
  useEffect(() => {
    return () => {
      try {
        player.pause();
      } catch {
        // Safely ignore errors if player is already stopped or invalid
      }
    };
  }, []);

  // Auto-stop at 30s
  useEffect(() => {
    if (status.currentTime >= PREVIEW_DURATION && status.playing) {
      player.pause();
      player.seekTo(0);
    }
  }, [status.currentTime]);

  const stop = useCallback(() => {
    try {
      player.pause();
      player.seekTo(0);
    } catch {
      // Safely ignore errors if player is already stopped or invalid
    }
  }, [player]);

  const toggle = useCallback(() => {
    if (!previewUrl) return;
    if (status.playing) {
      player.pause();
    } else {
      player.seekTo(0);
      player.play();
    }
  }, [previewUrl, status.playing, player]);

  const elapsed = Math.min(status.currentTime, PREVIEW_DURATION);
  const progress = Math.min(elapsed / PREVIEW_DURATION, 1);

  return useMemo(() => ({
    isPlaying: status.playing, isBuffering: status.isBuffering ?? false, elapsed, progress, toggle, stop,
  }), [status.playing, status.isBuffering, elapsed, progress, toggle, stop]);
}
