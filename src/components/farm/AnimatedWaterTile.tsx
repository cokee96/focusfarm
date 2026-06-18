import React, { useRef, useEffect } from 'react';
import { Animated, Easing, View, StyleSheet } from 'react-native';
import { T } from '../../constants/farmLayout';

interface Props { col: number }

export function AnimatedWaterTile({ col }: Props) {
  const anim  = useRef(new Animated.Value(0)).current;
  const wave1 = useRef(new Animated.Value(0)).current;
  const wave2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const phaseDelay = (col % 7) * 220;

    const bgLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim,  { toValue: 1, duration: 1600, useNativeDriver: false, easing: Easing.inOut(Easing.sin) }),
        Animated.timing(anim,  { toValue: 0, duration: 1600, useNativeDriver: false, easing: Easing.inOut(Easing.sin) }),
      ])
    );
    const w1Loop = Animated.loop(
      Animated.sequence([
        Animated.timing(wave1, { toValue: 6,  duration: 1800, useNativeDriver: true, easing: Easing.inOut(Easing.sin) }),
        Animated.timing(wave1, { toValue: -6, duration: 1800, useNativeDriver: true, easing: Easing.inOut(Easing.sin) }),
      ])
    );
    const w2Loop = Animated.loop(
      Animated.sequence([
        Animated.timing(wave2, { toValue: -5, duration: 2100, useNativeDriver: true, easing: Easing.inOut(Easing.sin) }),
        Animated.timing(wave2, { toValue:  5, duration: 2100, useNativeDriver: true, easing: Easing.inOut(Easing.sin) }),
      ])
    );

    const t = setTimeout(() => {
      bgLoop.start();
      w1Loop.start();
      w2Loop.start();
    }, phaseDelay);

    return () => {
      clearTimeout(t);
      bgLoop.stop();
      w1Loop.stop();
      w2Loop.stop();
    };
  }, [col]);

  const bg = anim.interpolate({ inputRange: [0, 1], outputRange: ['#1a4080', '#1e5aa0'] });

  return (
    <Animated.View style={[styles.tile, { backgroundColor: bg }]}>
      <Animated.View style={[styles.ripple, styles.ripple1, { transform: [{ translateX: wave1 }] }]} />
      <Animated.View style={[styles.ripple, styles.ripple2, { transform: [{ translateX: wave2 }] }]} />
      <View style={styles.shimmer} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tile:    { position: 'absolute', width: T, height: T },
  ripple:  { position: 'absolute', left: 4, right: 4, height: 2, borderRadius: 1, backgroundColor: 'rgba(180,220,255,0.22)' },
  ripple1: { top: Math.round(T * 0.28) },
  ripple2: { top: Math.round(T * 0.62) },
  shimmer: { position: 'absolute', top: Math.round(T * 0.45), left: Math.round(T * 0.3), width: 10, height: 2, borderRadius: 1, backgroundColor: 'rgba(255,255,255,0.15)' },
});
