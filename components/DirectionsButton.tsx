import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { showLocation } from 'react-native-map-link';
import type { MapId } from 'react-native-map-link';
import { Ionicons } from '@expo/vector-icons';
import { useSessionContext } from '../hooks/use-session-context';

interface DirectionsButtonProps {
  latitude?: number;
  longitude?: number;
  title: string;
}

const CONFIG: Record<string, { mapId: MapId; label: string; icon: keyof typeof Ionicons.glyphMap }> = {
  apple: {
    mapId: 'apple-maps',
    label: 'open with apple maps',
    icon: 'navigate',
  },
  google: {
    mapId: 'google-maps',
    label: 'open with google maps',
    icon: 'logo-google',
  },
};

export default function DirectionsButton({ latitude, longitude, title }: DirectionsButtonProps) {
  const { currentUser } = useSessionContext();
  const preferred = currentUser?.preferredMaps === 'google' ? 'google' : 'apple';
  const cfg = CONFIG[preferred];

  function handlePress() {
    showLocation({
      latitude: latitude ?? 0,
      longitude: longitude ?? 0,
      title,
      googleForceLatLon: false,
      app: cfg.mapId,
    });
  }

  return (
    <TouchableOpacity style={styles.btn} onPress={handlePress} activeOpacity={0.85}>
      <Ionicons name={cfg.icon} size={16} color="#FBFAF5" />
      <Text style={styles.btnText}>{cfg.label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#2C2C2A',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginTop: 8,
  },
  btnText: {
    color: '#FBFAF5',
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
});
