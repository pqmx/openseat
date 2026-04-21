import { useEffect } from 'react';
import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from 'expo-audio';

const PREVIEW_DURATION = 30;

export function useAnthemPlayer(previewUrl: string | null | undefined) {
  const player = useAudioPlayer(previewUrl || null);
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    if (previewUrl) {
      setAudioModeAsync({ playsInSilentModeIOS: true });
    }
  }, [previewUrl]);

  // Auto-stop at 30s
  useEffect(() => {
    if (status.currentTime >= PREVIEW_DURATION && status.playing) {
      player.pause();
      player.seekTo(0);
    }
  }, [status.currentTime]);

  const stop = () => {
    player.pause();
    player.seekTo(0);
  };

  const toggle = () => {
    if (!previewUrl) return;
    if (status.playing) {
      player.pause();
    } else {
      player.seekTo(0);
      player.play();
    }
  };

  const elapsed = Math.min(status.currentTime, PREVIEW_DURATION);
  const progress = Math.min(elapsed / PREVIEW_DURATION, 1);

  return { isPlaying: status.playing, isBuffering: status.isBuffering ?? false, elapsed, progress, toggle, stop };
}
