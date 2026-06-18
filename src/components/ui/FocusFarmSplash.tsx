import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Image, Easing } from 'react-native';
import {
  SPRITE_HOUSE,
  ANIMAL_SPRITES,
  CROP_MATURE,
  BUILDING_SPRITES,
} from '../../constants/sprites';

const SHOWCASE_CROPS = [
  CROP_MATURE.sunflower,
  CROP_MATURE.pumpkin,
  CROP_MATURE.wheat,
  CROP_MATURE.strawberry,
  CROP_MATURE.corn,
  CROP_MATURE.melon,
];

const SHOWCASE_ANIMALS = [
  ANIMAL_SPRITES.chicken?.south,
  ANIMAL_SPRITES.duck?.south,
  ANIMAL_SPRITES.cow?.south,
  ANIMAL_SPRITES.sheep?.south,
];

const SHOWCASE_BUILDINGS = [
  BUILDING_SPRITES.stable,
  BUILDING_SPRITES.chicken_coop,
  BUILDING_SPRITES.greenhouse,
  BUILDING_SPRITES.forge,
];

export function FocusFarmSplash() {
  const fadeIn   = useRef(new Animated.Value(0)).current;
  const titleY   = useRef(new Animated.Value(20)).current;
  const sceneOp  = useRef(new Animated.Value(0)).current;
  const pulse    = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeIn,  { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(titleY,  { toValue: 0, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
      Animated.timing(sceneOp, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.06, duration: 700, useNativeDriver: true, easing: Easing.inOut(Easing.sin) }),
          Animated.timing(pulse, { toValue: 1,    duration: 700, useNativeDriver: true, easing: Easing.inOut(Easing.sin) }),
        ])
      ),
    ]).start();
  }, []);

  return (
    <Animated.View style={[s.root, { opacity: fadeIn }]}>
      {/* Título */}
      <Animated.View style={{ transform: [{ translateY: titleY }] }}>
        <Text style={s.title}>FOCUSFARM</Text>
        <Text style={s.subtitle}>Cultiva tu concentracion</Text>
      </Animated.View>

      {/* Escena de la granja */}
      <Animated.View style={[s.scene, { opacity: sceneOp }]}>

        {/* Casa y edificios */}
        <View style={s.buildingsRow}>
          <Animated.Image
            source={SPRITE_HOUSE}
            style={[s.house, { transform: [{ scale: pulse }] }]}
            resizeMode="contain"
          />
          {SHOWCASE_BUILDINGS.map((src, i) =>
            src ? <Image key={i} source={src} style={s.building} resizeMode="contain" /> : null
          )}
        </View>

        {/* Cultivos */}
        <View style={s.cropsRow}>
          {SHOWCASE_CROPS.map((src, i) =>
            src ? <Image key={i} source={src} style={s.crop} resizeMode="contain" /> : null
          )}
        </View>

        {/* Animales */}
        <View style={s.animalsRow}>
          {SHOWCASE_ANIMALS.map((src, i) =>
            src ? <Image key={i} source={src} style={s.animal} resizeMode="contain" /> : null
          )}
        </View>

        <Text style={s.caption}>Esto es lo que te espera</Text>
      </Animated.View>

      {/* Dots animados de carga */}
      <LoadingDots />
    </Animated.View>
  );
}

function LoadingDots() {
  const anims = [
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
  ];

  useEffect(() => {
    const loops = anims.map((a, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 200),
          Animated.timing(a, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.timing(a, { toValue: 0, duration: 300, useNativeDriver: true }),
          Animated.delay(400),
        ])
      )
    );
    loops.forEach(l => l.start());
    return () => loops.forEach(l => l.stop());
  }, []);

  return (
    <View style={s.dots}>
      {anims.map((a, i) => (
        <Animated.View
          key={i}
          style={[s.dot, { opacity: a.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }]}
        />
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0a1c08',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 32,
    paddingHorizontal: 24,
  },
  title: {
    color: '#f5d76e',
    fontSize: 36,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    letterSpacing: 6,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    color: '#7ec850',
    fontSize: 13,
    fontFamily: 'monospace',
    letterSpacing: 3,
    textAlign: 'center',
    marginTop: 6,
  },
  scene: {
    alignItems: 'center',
    gap: 16,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#2a4a1a',
    padding: 20,
    width: '100%',
  },
  buildingsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  house:    { width: 72, height: 72 },
  building: { width: 44, height: 44 },
  cropsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  crop:   { width: 32, height: 32 },
  animalsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  animal: { width: 28, height: 28 },
  caption: {
    color: '#4a7a2a',
    fontSize: 11,
    fontFamily: 'monospace',
    letterSpacing: 2,
    marginTop: 4,
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#7ec850',
  },
});
