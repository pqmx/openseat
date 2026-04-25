import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { RadialBars } from '../components/RadialBars';

export default function TestRadialBars() {
  const [playing, setPlaying] = useState(false);
  const [size, setSize] = useState<'large' | 'small'>('large');

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FBFAF5', gap: 24 }}>
      <RadialBars size={size} isPlaying={playing} />
      <Pressable
        onPress={() => setPlaying(p => !p)}
        style={{ paddingHorizontal: 24, paddingVertical: 12, backgroundColor: '#1DB954', borderRadius: 999 }}
      >
        <Text style={{ color: '#fff', fontWeight: '600' }}>{playing ? 'Pause' : 'Play'}</Text>
      </Pressable>
      <Pressable onPress={() => setSize(s => s === 'large' ? 'small' : 'large')}>
        <Text style={{ color: '#888' }}>Size: {size}</Text>
      </Pressable>
    </View>
  );
}
