import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Animated, Easing, Modal, Image, ScrollView, Dimensions,
} from 'react-native';
import { formatCoins } from '../../utils/timeUtils';
import { useFarmStore } from '../../store/farmStore';
import { useFocusStore } from '../../store/focusStore';
import { CROPS } from '../../constants/crops';
import { ITEM_DISPLAY_NAME } from '../../constants/market';
import { ITEM_SPRITES, SEASON_SPRITES } from '../../constants/sprites';

const SCREEN_H = Dimensions.get('window').height;

interface WelcomeBackProps {
  coinsEarned: number;
  animalItems: Record<string, number>;
  onDismiss: () => void;
}

export function WelcomeBack({ coinsEarned, animalItems, onDismiss }: WelcomeBackProps) {
  const scaleAnim = useRef(new Animated.Value(0.7)).current;
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const coinAnim  = useRef(new Animated.Value(0)).current;

  const season = useFarmStore(s => s.season);
  const streak = useFocusStore(s => s.currentStreak);
  const tiles  = useFarmStore(s => s.tiles);

  const establishedCrops = tiles.flat().filter(t => t.crop?.status === 'established');
  const hasCoins    = coinsEarned > 0;
  const hasItems    = Object.keys(animalItems).some(k => animalItems[k] > 0);
  const hasAnything = hasCoins || hasItems;

  const cropBreakdown = establishedCrops
    .map(t => CROPS[t.crop!.cropId]?.name)
    .filter(Boolean)
    .reduce<Record<string, number>>((acc, name) => {
      acc[name!] = (acc[name!] ?? 0) + 1;
      return acc;
    }, {});

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
      Animated.timing(fadeAnim,  { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start(() => {
      if (hasCoins) {
        Animated.timing(coinAnim, {
          toValue: 1, duration: 800,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }).start();
      }
    });
  }, []);

  const seasonLabel: Record<string, string> = {
    spring: 'Primavera', summer: 'Verano',
    fall: 'Otono',       winter: 'Invierno',
  };

  return (
    <Modal transparent animationType="none" visible>
      <View style={s.overlay}>
        <Animated.View style={[s.card, { transform: [{ scale: scaleAnim }], opacity: fadeAnim }]}>

          {/* Header fijo — siempre visible */}
          <Text style={s.greeting}>Bienvenido de vuelta!</Text>
          <View style={s.seasonRow}>
            {SEASON_SPRITES[season] && (
              <Image source={SEASON_SPRITES[season]} style={s.seasonSprite} resizeMode="contain" />
            )}
            <Text style={s.season}>{seasonLabel[season]}</Text>
          </View>
          {streak > 1 && (
            <Text style={s.streak}>Racha de {streak} dias{streak >= 7 ? ' (+50% ingresos)' : ''}</Text>
          )}

          {/* Contenido scrollable */}
          <ScrollView
            style={s.scroll}
            contentContainerStyle={s.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {hasAnything ? (
              <>
                <Text style={s.subtitle}>Tu granja ha estado trabajando:</Text>

                {hasCoins && (
                  <View style={s.coinBox}>
                    {ITEM_SPRITES.coin
                      ? <Image source={ITEM_SPRITES.coin} style={s.coinSprite} resizeMode="contain" />
                      : <View style={s.coinPlaceholder} />}
                    <Animated.Text style={[s.coinAmount, {
                      opacity: coinAnim,
                      transform: [{ scale: coinAnim.interpolate({ inputRange: [0,1], outputRange: [0.5,1] }) }],
                    }]}>
                      +{formatCoins(coinsEarned)}
                    </Animated.Text>
                  </View>
                )}

                {Object.keys(cropBreakdown).length > 0 && (
                  <View style={s.breakdown}>
                    <Text style={s.breakdownTitle}>Cultivos:</Text>
                    {Object.entries(cropBreakdown).map(([name, count]) => (
                      <Text key={name} style={s.breakdownItem}>· {count}x {name}</Text>
                    ))}
                  </View>
                )}

                {hasItems && (
                  <View style={s.breakdown}>
                    <Text style={s.breakdownTitle}>Animales:</Text>
                    {Object.entries(animalItems)
                      .filter(([, qty]) => qty > 0)
                      .map(([itemId, qty]) => (
                        <Text key={itemId} style={s.breakdownItem}>
                          · {qty}x {ITEM_DISPLAY_NAME[itemId] ?? itemId}
                        </Text>
                      ))}
                    <Text style={s.breakdownHint}>Vendelos en el Mercado o procesalos en el Taller.</Text>
                  </View>
                )}
              </>
            ) : (
              <View style={s.emptyBox}>
                <View style={s.emptyIcon} />
                <Text style={s.emptyText}>
                  Aun no tienes cultivos establecidos.{'\n'}
                  Haz tu primera sesion de enfoque para plantar!
                </Text>
              </View>
            )}
          </ScrollView>

          {/* Botón fijo — siempre al fondo */}
          <TouchableOpacity style={s.btn} onPress={onDismiss}>
            <Text style={s.btnText}>
              {hasAnything ? 'A seguir trabajando!' : 'Empezar'}
            </Text>
          </TouchableOpacity>

        </Animated.View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center', alignItems: 'center', padding: 24,
  },
  card: {
    backgroundColor: '#1e3d0f', borderRadius: 20, padding: 24,
    width: '100%', alignItems: 'center',
    maxHeight: SCREEN_H * 0.82,
    borderWidth: 2, borderColor: '#4a8a2a', gap: 8,
  },
  greeting: { color: '#f5d76e', fontSize: 22, fontWeight: 'bold', fontFamily: 'monospace' },
  seasonRow:    { flexDirection: 'row', alignItems: 'center', gap: 6 },
  seasonSprite: { width: 24, height: 24 },
  season:       { color: '#a8d8a8', fontSize: 14, fontFamily: 'monospace' },
  streak:       { color: '#e09a50', fontSize: 13, fontFamily: 'monospace' },
  scroll:       { width: '100%', flexShrink: 1 },
  scrollContent:{ gap: 8, paddingBottom: 4 },
  subtitle:     { color: '#a8d8a8', fontSize: 14, marginTop: 4, fontFamily: 'monospace' },
  coinBox: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#0f2206', borderRadius: 14,
    paddingHorizontal: 28, paddingVertical: 16,
  },
  coinSprite:     { width: 36, height: 36 },
  coinPlaceholder:{ width: 36, height: 36, backgroundColor: '#f5d76e', borderRadius: 18 },
  coinAmount:     { color: '#f5d76e', fontSize: 40, fontWeight: 'bold', fontFamily: 'monospace' },
  breakdown: {
    alignSelf: 'stretch', backgroundColor: '#0f2206',
    borderRadius: 10, padding: 12, gap: 3,
  },
  breakdownTitle: { color: '#7ec850', fontSize: 11, fontFamily: 'monospace', fontWeight: 'bold', marginBottom: 2 },
  breakdownItem:  { color: '#a8d8a8', fontSize: 13, fontFamily: 'monospace' },
  breakdownHint:  { color: '#5a8a3a', fontSize: 11, fontFamily: 'monospace', marginTop: 4 },
  emptyBox:       { alignItems: 'center', gap: 10, padding: 16 },
  emptyIcon:      { width: 48, height: 48, backgroundColor: '#2d5a1b', borderRadius: 8 },
  emptyText:      { color: '#a8d8a8', fontSize: 14, textAlign: 'center', lineHeight: 22, fontFamily: 'monospace' },
  btn: {
    backgroundColor: '#4a8a2a', borderRadius: 12,
    paddingHorizontal: 32, paddingVertical: 14,
    marginTop: 4, width: '100%', alignItems: 'center',
  },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold', fontFamily: 'monospace' },
});
