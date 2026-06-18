import React from 'react';
import { Image, ImageStyle, StyleProp } from 'react-native';

interface Props {
  source: any;
  size: number;
  style?: StyleProp<ImageStyle>;
}

// Renderiza un sprite PNG individual escalado a `size` puntos.
// resizeMode="contain" mantiene la proporción original.
export function SpriteImage({ source, size, style }: Props) {
  return (
    <Image
      source={source}
      style={[{ width: size, height: size }, style]}
      resizeMode="contain"
      fadeDuration={0}
    />
  );
}
