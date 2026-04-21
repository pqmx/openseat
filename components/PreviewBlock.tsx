import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Props {
  intent: string;
  meta: string;
  label?: string;
}

export default function PreviewBlock({ intent, meta, label = 'preview' }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.intent}>{intent}</Text>
      <Text style={styles.meta}>{meta}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F1EFE8',
    borderRadius: 12,
    padding: 12,
    marginTop: 14,
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.06)',
  },
  label: {
    fontSize: 9,
    color: '#888780',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 5,
    fontWeight: '500',
  },
  intent: {
    fontFamily: 'PlayfairDisplay_400Regular',
    fontSize: 13,
    color: '#2C2C2A',
    lineHeight: 17,
    letterSpacing: -0.1,
  },
  meta: {
    fontSize: 10,
    color: '#5F5E5A',
    marginTop: 5,
  },
});
