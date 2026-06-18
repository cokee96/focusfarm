import React, { useRef } from 'react';
import {
  TouchableOpacity, View, Text, StyleSheet,
  Animated, ViewStyle, TextStyle,
} from 'react-native';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';
type Size    = 'sm' | 'md' | 'lg';

interface Props {
  label:       string;
  onPress:     () => void;
  variant?:    Variant;
  size?:       Size;
  disabled?:   boolean;
  fullWidth?:  boolean;
  style?:      ViewStyle;
  labelStyle?: TextStyle;
}

const PALETTE: Record<Variant, {
  face: string; light: string; dark: string; shadow: string; text: string;
}> = {
  primary:   { face: '#5aac2e', light: '#8fd45e', dark: '#2d6610', shadow: '#1a3a08', text: '#f0ffe0' },
  secondary: { face: '#4a6a28', light: '#6a8a48', dark: '#2a3a18', shadow: '#141e0c', text: '#c8e8a0' },
  danger:    { face: '#b83228', light: '#e06050', dark: '#6a1810', shadow: '#380808', text: '#ffe8e0' },
  ghost:     { face: '#2a4a18', light: '#3a6a28', dark: '#182a0c', shadow: '#0c1808', text: '#a0c880' },
};

const PAD: Record<Size, { px: number; py: number; fs: number; border: number }> = {
  sm: { px: 10, py:  5, fs: 11, border: 2 },
  md: { px: 16, py:  9, fs: 13, border: 3 },
  lg: { px: 22, py: 13, fs: 15, border: 3 },
};

export function PixelButton({
  label, onPress, variant = 'primary', size = 'md',
  disabled = false, fullWidth = false, style, labelStyle,
}: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const p     = PALETTE[variant];
  const d     = PAD[size];
  const b     = d.border;

  const press = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.94, duration: 60, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1.00, duration: 80, useNativeDriver: true }),
    ]).start();
    onPress();
  };

  const fw = fullWidth;

  return (
    <TouchableOpacity
      onPress={press}
      disabled={disabled}
      activeOpacity={1}
      style={[fw && styles.fullWidthOuter, style]}
    >
      <Animated.View style={[fw && styles.fullWidthInner, { transform: [{ scale }] }]}>
        {/* Sombra exterior (bottom-right) */}
        <View style={[fw ? styles.shadowFW : styles.shadow, {
          backgroundColor: p.shadow,
          borderRadius: b,
          paddingBottom: b,
          paddingRight:  b,
        }]}>
          {/* Borde oscuro */}
          <View style={[fw ? styles.darkBorderFW : styles.darkBorder, {
            backgroundColor: p.dark,
            borderRadius: b,
            paddingBottom: b,
            paddingRight:  b,
          }]}>
            {/* Cara principal */}
            <View style={[fw ? styles.faceFW : styles.face, {
              backgroundColor: disabled ? '#3a4a30' : p.face,
              borderRadius: b,
              paddingHorizontal: d.px,
              paddingVertical: d.py,
            }]}>
              {/* Resalte claro arriba-izquierda */}
              <View style={[styles.highlight, {
                borderTopColor:  disabled ? '#4a5a40' : p.light,
                borderLeftColor: disabled ? '#4a5a40' : p.light,
                borderTopWidth:  b,
                borderLeftWidth: b,
                borderRadius: b,
              }]} />
              <Text style={[
                styles.label,
                { fontSize: d.fs, color: disabled ? '#6a7a60' : p.text },
                labelStyle,
              ]}>
                {label}
              </Text>
            </View>
          </View>
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  fullWidthOuter: { alignSelf: 'stretch' },
  fullWidthInner: { alignSelf: 'stretch' },
  shadow:         { alignSelf: 'flex-start' },
  shadowFW:       { alignSelf: 'stretch' },
  darkBorder:     { alignSelf: 'flex-start' },
  darkBorderFW:   { alignSelf: 'stretch' },
  face: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  faceFW: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  highlight: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    borderBottomColor: 'transparent',
    borderRightColor:  'transparent',
    borderBottomWidth: 0,
    borderRightWidth:  0,
  },
  label: {
    fontFamily: 'monospace',
    fontWeight: 'bold',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 0,
  },
});
