import { useEffect } from 'react';
import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from 'expo-audio';

export function useSongPlayer(previewUrl: string | null | undefined) {
  const player = useAudioPlayer(previewUrl || null);
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    if (previewUrl) {
      setAudioModeAsync({ playsInSilentModeIOS: true });
    }
  }, [previewUrl]);

  useEffect(() => {
    if (status.didJustFinish) {
      player.seekTo(0);
    }
  }, [status.didJustFinish]);

  const toggle = () => {
    if (!previewUrl) return;
    if (status.playing) {
      player.pause();
    } else {
      player.play();
    }
  };

  return { isPlaying: status.playing, isBuffering: status.isBuffering ?? false, toggle };
}
