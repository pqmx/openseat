import React from 'react';
import { Text, StyleSheet } from 'react-native';

type Variant = 'interest' | 'music' | 'prTag';

interface Props {
  label: string;
  variant?: Variant;
}

export default function PillTag({ label, variant = 'interest' }: Props) {
  return (
    <Text style={[styles.base, variant === 'music' ? styles.music : styles.interest]}>
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    fontSize: 11,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    overflow: 'hidden',
  },
  interest: {
    backgroundColor: '#F1EFE8',
    color: '#444441',
    borderWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.06)',
  },
  music: {
    backgroundColor: '#E1F5EE',
    color: '#0F6E56',
  },
});
