import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated, Easing, Image } from 'react-native';

type Theme = 'mine' | 'river' | 'sea' | 'forest' | 'farm' | 'shop' | 'profile' | 'guide' | 'greenhouse';

interface ThemeConfig {
  layers: string[];
  accent: string;
  dots: string[];
  title: string;
  subtitle: string;
}

const THEMES: Record<Theme, ThemeConfig> = {
  mine: {
    layers: ['#1a1520', '#141018', '#100e14'],
    accent: '#6a5a3a',
    dots: ['#3a3040', '#2e2830', '#4a4050'],
    title: 'MINA',
    subtitle: 'Profundidades',
  },
  river: {
    layers: ['#0a2030', '#0e2840', '#082030'],
    accent: '#2a6a8a',
    dots: ['#1a4060', '#104050', '#205070'],
    title: 'RIO',
    subtitle: 'Aguas tranquilas',
  },
  sea: {
    layers: ['#060e1c', '#08101e', '#050a16'],
    accent: '#1a4070',
    dots: ['#0e1c38', '#0a1830', '#121e3a'],
    title: 'MAR',
    subtitle: 'Aguas profundas',
  },
  forest: {
    layers: ['#0a1a08', '#0c1e0a', '#081408'],
    accent: '#2a5a1a',
    dots: ['#183012', '#122810', '#1e380e'],
    title: 'BOSQUE',
    subtitle: 'Madera y naturaleza',
  },
  farm: {
    layers: ['#1a2e0a', '#162808', '#122006'],
    accent: '#4a8a2a',
    dots: ['#2a4a12', '#223e0e', '#304e18'],
    title: 'GRANJA',
    subtitle: 'Tu hogar',
  },
  shop: {
    layers: ['#2a1a08', '#241408', '#1e1006'],
    accent: '#c8862a',
    dots: ['#3a2a12', '#2e2010', '#422e16'],
    title: 'TIENDA',
    subtitle: 'Construye tu granja',
  },
  profile: {
    layers: ['#0a1a2a', '#081420', '#061018'],
    accent: '#4a6a9a',
    dots: ['#122232', '#0e1c28', '#162838'],
    title: 'PERFIL',
    subtitle: 'Tu granjero',
  },
  guide: {
    layers: ['#1e1408', '#181006', '#140e04'],
    accent: '#c8962a',
    dots: ['#2e2010', '#261a0c', '#362814'],
    title: 'GUIA',
    subtitle: 'Todo lo que necesitas saber',
  },
  greenhouse: {
    layers: ['#0a1e08', '#0c2410', '#08180a'],
    accent: '#38a830',
    dots: ['#143814', '#102e10', '#184018'],
    title: 'INVERNADERO',
    subtitle: 'Cultivos de todas las estaciones',
  },
};

const SCENE_SPRITES: Partial<Record<Theme, any>> = {
  mine:    require('../../../assets/sprites/banners/mine_scene.png'),
  river:   require('../../../assets/sprites/banners/river_scene.png'),
  sea:     require('../../../assets/sprites/banners/sea_scene.png'),
  forest:  require('../../../assets/sprites/banners/forest_scene.png'),
  shop:    require('../../../assets/sprites/banners/shop_scene.png'),
  profile: require('../../../assets/sprites/banners/profile_scene.png'),
  guide:       require('../../../assets/sprites/banners/guide_scene.png'),
  greenhouse:  require('../../../assets/sprites/banners/greenhouse_scene.png'),
};

interface Props {
  theme: Theme;
  titleOverride?: string;
  subtitleOverride?: string;
  horizontalBleed?: number;
}

export function ScreenBanner({ theme, titleOverride, subtitleOverride, horizontalBleed = 20 }: Props) {
  const cfg = THEMES[theme];
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 3000, useNativeDriver: false, easing: Easing.inOut(Easing.sin) }),
        Animated.timing(shimmer, { toValue: 0, duration: 3000, useNativeDriver: false, easing: Easing.inOut(Easing.sin) }),
      ])
    ).start();
  }, []);

  const shimmerBg = shimmer.interpolate({ inputRange: [0, 1], outputRange: [cfg.layers[0], cfg.layers[1]] });

  return (
    <Animated.View style={[styles.banner, { backgroundColor: shimmerBg, marginHorizontal: -horizontalBleed }]}>
      {/* Decorative dot grid */}
      <View style={styles.dotGrid}>
        {Array.from({ length: 24 }).map((_, i) => (
          <View key={i} style={[styles.dot, { backgroundColor: cfg.dots[i % 3] }]} />
        ))}
      </View>

      {/* Accent stripe */}
      <View style={[styles.stripe, { backgroundColor: cfg.accent }]} />

      {/* Scene sprite — fondo panorámico */}
      {SCENE_SPRITES[theme] && (
        <Image
          source={SCENE_SPRITES[theme]}
          style={styles.sceneSprite}
          resizeMode="cover"
        />
      )}

      {/* Title */}
      <View style={styles.titleBlock}>
        <Text style={styles.title}>{titleOverride ?? cfg.title}</Text>
        <Text style={styles.subtitle}>{subtitleOverride ?? cfg.subtitle}</Text>
      </View>

      {/* Bottom glow line */}
      <View style={[styles.glowLine, { backgroundColor: cfg.accent }]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    height: 90,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  dotGrid: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 8,
    gap: 6,
    opacity: 0.8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 1,
  },
  stripe: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    opacity: 0.9,
  },
  titleBlock: {
    alignItems: 'center',
    gap: 3,
    zIndex: 2,
  },
  title: {
    color: '#f5d76e',
    fontSize: 24,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    letterSpacing: 4,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  subtitle: {
    color: 'rgba(200,180,130,0.7)',
    fontSize: 10,
    fontFamily: 'monospace',
    letterSpacing: 2,
  },
  glowLine: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    opacity: 0.6,
  },
  sceneSprite: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    opacity: 0.6,
  },
});
