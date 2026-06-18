import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useInventoryStore } from '../../store/inventoryStore';
import { usePlayerStore } from '../../store/playerStore';
import { useFarmStore } from '../../store/farmStore';
import { formatCoins } from '../../utils/timeUtils';
import { ITEM_SPRITES } from '../../constants/sprites';

interface HUDProps {
  onOpenInventory?: () => void;
}

const SEASON_LABEL: Record<string, string> = {
  spring: 'Primavera',
  summer: 'Verano',
  fall:   'Otono',
  winter: 'Invierno',
};

export function HUD({ onOpenInventory }: HUDProps) {
  const coins  = useInventoryStore(s => s.coins);
  const level  = usePlayerStore(s => s.level);
  const xp     = usePlayerStore(s => s.xp);
  const season = useFarmStore(s => s.season);
  const day    = useFarmStore(s => s.day);
  const year   = useFarmStore(s => s.year);

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <View style={styles.coinsRow}>
          {ITEM_SPRITES.coin
            ? <Image source={ITEM_SPRITES.coin} style={styles.coinSprite} resizeMode="contain" />
            : <View style={styles.coinDot} />}
          <Text style={styles.coins}>{formatCoins(coins)}</Text>
        </View>
        <Text style={styles.date}>{SEASON_LABEL[season]} · Dia {day} · Ano {year}</Text>
      </View>
      <TouchableOpacity style={styles.levelBadge} onPress={onOpenInventory}>
        <Text style={styles.levelText}>Nv.{level}</Text>
        <View style={styles.xpBarBg}>
          <View style={[styles.xpBarFill, { width: `${Math.min((xp / xpForLevel(level)) * 100, 100)}%` }]} />
        </View>
      </TouchableOpacity>
    </View>
  );
}

function xpForLevel(level: number): number {
  return Math.floor(100 * Math.pow(1.4, level - 1));
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#2d5a1b',
    paddingHorizontal: 16,
    paddingVertical: 10,
    paddingTop: 50,
  },
  left: { gap: 2 },
  coinsRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  coinSprite: { width: 20, height: 20 },
  coinDot: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#f5d76e' },
  coins: { color: '#f5d76e', fontSize: 18, fontWeight: 'bold', fontFamily: 'monospace' },
  date: { color: '#a8d8a8', fontSize: 12, fontFamily: 'monospace' },
  levelBadge: {
    alignItems: 'center', backgroundColor: '#1a3a0a',
    borderRadius: 8, padding: 8, minWidth: 64,
  },
  levelText: { color: '#f5d76e', fontSize: 14, fontWeight: 'bold', fontFamily: 'monospace' },
  xpBarBg: { width: 48, height: 4, backgroundColor: '#0a1f05', borderRadius: 2, marginTop: 4, overflow: 'hidden' },
  xpBarFill: { height: '100%', backgroundColor: '#7ec850', borderRadius: 2 },
});
