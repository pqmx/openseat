import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { AvatarColors } from '../constants/theme';
import type { AvatarColor } from '../constants/data';

interface Props {
  initials: string;
  color: AvatarColor;
  size: 'sm' | 'md' | 'lg' | 'xl';
  imageUrl?: string | null;
  style?: ViewStyle;
}

const SIZES = { sm: 20, md: 36, lg: 56, xl: 72 };
const FONT_SIZES = { sm: 8, md: 12, lg: 17, xl: 22 };
const BORDER_WIDTHS = { sm: 1.5, md: 2, lg: 2.5, xl: 2.5 };

function AvatarCircle({ initials, color, size, imageUrl, style }: Props) {
  const { bg, text, ring } = AvatarColors[color];
  const dim = SIZES[size];
  const bw = BORDER_WIDTHS[size];
  const imgSize = dim - bw * 2;

  const imgStyle = useMemo(() => ({
    width: imgSize,
    height: imgSize,
    borderRadius: imgSize / 2,
  }), [imgSize]);

  return (
    <View
      style={[
        styles.base,
        {
          width: dim,
          height: dim,
          borderRadius: dim / 2,
          backgroundColor: bg,
          borderColor: ring,
          borderWidth: bw,
        },
        style,
      ]}
    >
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={imgStyle}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
      ) : (
        <Text style={[styles.text, { color: text, fontSize: FONT_SIZES[size] }]}>
          {initials}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  text: {
    fontWeight: '500',
  },
});

export default React.memo(AvatarCircle);
