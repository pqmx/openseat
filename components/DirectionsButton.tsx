import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { showLocation } from 'react-native-map-link';

interface DirectionsButtonProps {
  latitude?: number;
  longitude?: number;
  title: string;
}

export default function DirectionsButton({ latitude, longitude, title }: DirectionsButtonProps) {
  function handlePress() {
    showLocation({
      latitude: latitude ?? 0,
      longitude: longitude ?? 0,
      title,
      googleForceLatLon: false,
      dialogTitle: 'Open in Maps',
      dialogMessage: 'Choose an app to get directions',
      cancelText: 'Cancel',
    });
  }

  return (
    <TouchableOpacity style={styles.btn} onPress={handlePress} activeOpacity={0.85}>
      <Text style={styles.btnText}>get directions</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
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
