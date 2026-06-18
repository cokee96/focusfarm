import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';

type ToastType = 'success' | 'error' | 'info';

interface Props {
  message: string;
  type?: ToastType;
  visible: boolean;
  onDismiss: () => void;
  durationMs?: number;
}

export function PixelToast({ message, type = 'success', visible, onDismiss, durationMs = 2200 }: Props) {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    Animated.sequence([
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }),
      Animated.delay(durationMs - 360),
      Animated.timing(opacity, { toValue: 0, duration: 180, useNativeDriver: true }),
    ]).start(() => onDismiss());
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View style={[s.toast, typeStyle(type), { opacity }]}>
      <Text style={s.text}>{message}</Text>
    </Animated.View>
  );
}

function typeStyle(type: ToastType) {
  if (type === 'error') return s.error;
  if (type === 'info')  return s.info;
  return s.success;
}

const s = StyleSheet.create({
  toast: {
    position: 'absolute',
    bottom: 90,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    maxWidth: 300,
    zIndex: 999,
  },
  success: { backgroundColor: '#1a4010', borderColor: '#7ec850' },
  error:   { backgroundColor: '#3a1010', borderColor: '#e07070' },
  info:    { backgroundColor: '#2a3a10', borderColor: '#c8c840' },
  text: {
    color: '#e8f8d0',
    fontSize: 13,
    fontFamily: 'monospace',
    textAlign: 'center',
  },
});
