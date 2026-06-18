import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing, Image } from 'react-native';
import { formatDuration } from '../../utils/timeUtils';

interface FocusTimerProps {
  elapsedMs: number;
  targetMs: number | null;
  isDead: boolean;
  activitySprite?: any;
}

export function FocusTimer({ elapsedMs, targetMs, isDead, activitySprite }: FocusTimerProps) {
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim  = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const progress = targetMs ? Math.min(elapsedMs / targetMs, 1) : null;

  useEffect(() => {
    if (isDead) {
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10,  duration: 80,  useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 80,  useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 10,  duration: 80,  useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0,   duration: 80,  useNativeDriver: true }),
        Animated.timing(fadeAnim,  { toValue: 0.3, duration: 600, useNativeDriver: true }),
      ]).start();
    } else {
      shakeAnim.setValue(0);
      fadeAnim.setValue(1);
    }
  }, [isDead]);

  useEffect(() => {
    if (!isDead) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.08, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1,    duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ])
      ).start();
    }
    return () => pulseAnim.stopAnimation();
  }, [isDead]);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.circle,
          {
            transform: [
              { translateX: shakeAnim },
              { scale: isDead ? 1 : pulseAnim },
            ],
            opacity: fadeAnim,
          },
        ]}
      >
        {progress !== null && (
          <View style={styles.progressRing}>
            <View style={[styles.progressFill, { opacity: isDead ? 0.2 : 1 }]} />
          </View>
        )}

        {activitySprite
          ? <Image
              source={activitySprite}
              style={[styles.activitySprite, isDead && { opacity: 0.4 }]}
              resizeMode="contain"
            />
          : <View style={[styles.activityPlaceholder, isDead && styles.activityPlaceholderDead]} />
        }

        <Text style={[styles.time, isDead && styles.deadText]}>
          {isDead ? 'Sesion perdida' : formatDuration(elapsedMs)}
        </Text>
        {targetMs && !isDead && (
          <Text style={styles.target}>/ {formatDuration(targetMs)}</Text>
        )}
        {!isDead && !targetMs && (
          <Text style={styles.freeLabel}>Modo libre</Text>
        )}
      </Animated.View>

      {!isDead && progress !== null && (
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 16 },
  circle: {
    width: 200, height: 200, borderRadius: 100,
    backgroundColor: '#1a3a0a', borderWidth: 4, borderColor: '#4a8a2a',
    justifyContent: 'center', alignItems: 'center', gap: 4,
  },
  progressRing: {
    position: 'absolute', width: '100%', height: '100%',
    borderRadius: 100, borderWidth: 4, borderColor: '#7ec850', opacity: 0.6,
  },
  progressFill: { width: '100%', height: '100%' },
  activitySprite: { width: 64, height: 64 },
  activityPlaceholder: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: '#4a8a2a',
  },
  activityPlaceholderDead: { backgroundColor: '#5a1a1a' },
  time: { color: '#f5d76e', fontSize: 22, fontWeight: 'bold', fontFamily: 'monospace' },
  deadText: { color: '#e05555', fontSize: 14 },
  target: { color: '#a8d8a8', fontSize: 13, fontFamily: 'monospace' },
  freeLabel: { color: '#7ec850', fontSize: 12, fontFamily: 'monospace' },
  progressBarBg: {
    width: 220, height: 8, backgroundColor: '#1a3a0a',
    borderRadius: 4, overflow: 'hidden',
  },
  progressBarFill: { height: '100%', backgroundColor: '#7ec850', borderRadius: 4 },
});
