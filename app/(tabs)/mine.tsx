import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  SafeAreaView, ScrollView, Image,
} from 'react-native';
import { PixelButton } from '../../src/components/ui/PixelButton';
import { HUD } from '../../src/components/ui/HUD';
import { FocusTimer } from '../../src/components/focus/FocusTimer';
import { useFocusTimer } from '../../src/hooks/useFocusTimer';
import { useInventoryStore } from '../../src/store/inventoryStore';
import { usePlayerStore } from '../../src/store/playerStore';
import { calcMineDrops, applyResourceRewards } from '../../src/engine/resourceEngine';
import { RESOURCES } from '../../src/constants/resources';
import { COSMETICS } from '../../src/constants/cosmetics';
import { ITEM_SPRITES, MINE_SPRITES } from '../../src/constants/sprites';
import { ScreenBanner } from '../../src/components/ui/ScreenBanner';

const DURATION_OPTIONS = [
  { label: '20 min', ms: 20 * 60 * 1000 },
  { label: '40 min', ms: 40 * 60 * 1000 },
  { label: '1 hora', ms: 60 * 60 * 1000 },
  { label: '1.5 h',  ms: 90 * 60 * 1000 },
  { label: 'Libre',  ms: 0 },
];

const ALL_FLOORS = [5, 10, 15, 20, 25, 30] as const;

const FLOOR_RESOURCES: Record<number, string> = {
  5:  'Piedra, Carbon',
  10: 'Piedra, Carbon, Hierro, Cobre',
  15: 'Hierro, Cobre, Carbon',
  20: 'Hierro, Oro, Carbon',
  25: 'Oro, Gemas',
  30: 'Oro, Gemas, Cristal',
};

// Nivel de mina desbloqueado según nivel del jugador
function mineDepthForLevel(playerLevel: number): number {
  if (playerLevel >= 20) return 30;
  if (playerLevel >= 15) return 20;
  if (playerLevel >= 10) return 15;
  if (playerLevel >= 5)  return 10;
  return 5;
}

export default function MineScreen() {
  const [selectedDuration, setSelectedDuration] = useState(40 * 60 * 1000);
  const [lastDrops, setLastDrops] = useState<Record<string, number> | null>(null);
  const [chestFound, setChestFound] = useState<string | null>(null);
  const { isActive, isDead, elapsedMs, session, startSession, endSession } = useFocusTimer();
  const items = useInventoryStore(s => s.items);
  const playerLevel = usePlayerStore(s => s.level);
  const maxDepth = mineDepthForLevel(playerLevel);
  const availableFloors = ALL_FLOORS.filter(f => f <= maxDepth);
  const [selectedFloor, setSelectedFloor] = useState<number>(maxDepth);

  const handleStart = () => {
    setLastDrops(null);
    setChestFound(null);
    startSession(
      selectedDuration === 0 ? 'free' : 'timed',
      { type: 'mine' },
      selectedDuration === 0 ? undefined : selectedDuration,
    );
  };

  const handleEnd = () => {
    const { elapsedMs: earned, success } = endSession();
    if (success) {
      const drops = calcMineDrops(earned, selectedFloor);
      if (Object.keys(drops).length > 0) applyResourceRewards(drops);
      usePlayerStore.getState().incrementMissionProgress('mine_2', 1);
      usePlayerStore.getState().incrementSkill('mining');

      // 20% de probabilidad de encontrar un cofre con cosmético
      if (Math.random() < 0.2) {
        const { appearance, unlockCosmetic } = usePlayerStore.getState();
        const locked = COSMETICS.filter(
          c => typeof c.unlockedBy === 'object' &&
               c.unlockedBy.type === 'chest' &&
               !appearance.unlockedCosmetics.includes(c.id)
        );
        if (locked.length > 0) {
          const pick = locked[Math.floor(Math.random() * locked.length)];
          unlockCosmetic(pick.id);
          setChestFound(pick.name);
        }
      }

      setLastDrops(drops);
    }
  };

  const previewDrops = selectedDuration > 0 ? calcMineDrops(selectedDuration, selectedFloor) : {};

  return (
    <SafeAreaView style={styles.safe}>
      <HUD />
      <ScrollView contentContainerStyle={styles.body}>
        <ScreenBanner theme="mine" subtitleOverride="Piedra, carbon, hierro y mas" />

        {/* Profundidad actual */}
        <View style={styles.depthCard}>
          {MINE_SPRITES.entrance
            ? <Image source={MINE_SPRITES.entrance} style={styles.depthSprite} resizeMode="contain" />
            : <View style={styles.depthSprite} />}
          <View>
            <Text style={styles.depthLabel}>Profundidad máxima</Text>
            <Text style={styles.depthValue}>Nivel {maxDepth}</Text>
          </View>
          {playerLevel < 20 && (
            <Text style={styles.depthNext}>
              Nv.{playerLevel < 5 ? 5 : playerLevel < 10 ? 10 : playerLevel < 15 ? 15 : 20} para más
            </Text>
          )}
        </View>

        {/* Inventario de recursos */}
        <View style={styles.inventory}>
          {Object.values(RESOURCES).map(res => (
            <View key={res.id} style={styles.resCard}>
              {ITEM_SPRITES[res.id]
                ? <Image source={ITEM_SPRITES[res.id]} style={styles.resSprite} resizeMode="contain" />
                : <View style={styles.resSpritePlaceholder} />}
              <Text style={styles.resName}>{res.name}</Text>
              <Text style={styles.resQty}>{items[res.id] ?? 0}</Text>
            </View>
          ))}
        </View>

        {isActive && session?.activity.type !== 'mine' ? (
          <OtherSessionBanner type={session?.activity.type} />
        ) : !isActive && !isDead ? (
          <>
            <Text style={styles.label}>Piso de la mina</Text>
            <View style={styles.durationRow}>
              {availableFloors.map(floor => (
                <TouchableOpacity
                  key={floor}
                  style={[styles.durationBtn, selectedFloor === floor && styles.durationBtnActive]}
                  onPress={() => setSelectedFloor(floor)}
                >
                  <Text style={[styles.durationText, selectedFloor === floor && styles.durationTextActive]}>
                    {floor}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.floorHint}>{FLOOR_RESOURCES[selectedFloor]}</Text>

            <Text style={styles.label}>Duración de sesión</Text>
            <View style={styles.durationRow}>
              {DURATION_OPTIONS.map(opt => (
                <TouchableOpacity
                  key={opt.label}
                  style={[styles.durationBtn, selectedDuration === opt.ms && styles.durationBtnActive]}
                  onPress={() => setSelectedDuration(opt.ms)}
                >
                  <Text style={[styles.durationText, selectedDuration === opt.ms && styles.durationTextActive]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Preview de drops */}
            {selectedDuration > 0 && Object.keys(previewDrops).length > 0 && (
              <View style={styles.previewBox}>
                <Text style={styles.previewLabel}>Recursos estimados:</Text>
                {Object.entries(previewDrops).map(([id, qty]) => (
                  <View key={id} style={styles.previewRow}>
                    {ITEM_SPRITES[id]
                      ? <Image source={ITEM_SPRITES[id]} style={styles.previewSprite} resizeMode="contain" />
                      : <View style={styles.previewSpritePlaceholder} />}
                    <Text style={styles.previewItem}>{RESOURCES[id]?.name}: ~{qty}</Text>
                  </View>
                ))}
                <View style={[styles.previewRow, { marginTop: 6, opacity: 0.7 }]}>
                  {MINE_SPRITES.chest
                    ? <Image source={MINE_SPRITES.chest} style={styles.previewSprite} resizeMode="contain" />
                    : null}
                  <Text style={styles.previewItem}>20% de encontrar un cofre con cosmetico raro</Text>
                </View>
              </View>
            )}

            {(lastDrops || chestFound) && (
              <View style={styles.resultCard}>
                <Text style={styles.resultTitle}>Última sesión</Text>
                {chestFound && (
                  <View style={styles.chestRow}>
                    {MINE_SPRITES.chest
                      ? <Image source={MINE_SPRITES.chest} style={{ width: 32, height: 32 }} resizeMode="contain" />
                      : null}
                    <View>
                      <Text style={styles.chestTitle}>Cofre encontrado</Text>
                      <Text style={styles.chestText}>Desbloqueado: {chestFound}</Text>
                    </View>
                  </View>
                )}
                {lastDrops && Object.entries(lastDrops).map(([id, qty]) => (
                  <View key={id} style={styles.previewRow}>
                    {ITEM_SPRITES[id]
                      ? <Image source={ITEM_SPRITES[id]} style={styles.previewSprite} resizeMode="contain" />
                      : <View style={styles.previewSpritePlaceholder} />}
                    <Text style={styles.resultItem}>+{qty} {RESOURCES[id]?.name}</Text>
                  </View>
                ))}
              </View>
            )}

            <PixelButton label="Bajar a la mina" onPress={handleStart} variant="primary" size="lg" fullWidth />
          </>
        ) : (
          <View style={styles.focusView}>
            <FocusTimer
              elapsedMs={elapsedMs}
              targetMs={session?.targetDurationMs ?? null}
              isDead={isDead}
              activitySprite={MINE_SPRITES.entrance}
            />
            {!isDead && (
              <>
                <Text style={styles.focusHint}>
                  Picando en el piso {selectedFloor}...{'\n'}
                  ¡No salgas o perderas todo!
                </Text>
                <PixelButton
                  label="Subir a la superficie"
                  onPress={handleEnd}
                  variant="secondary"
                  size="lg"
                />
              </>
            )}
            {isDead && (
              <Text style={styles.deadText}>
                Saliste de la mina sin tus recursos.
              </Text>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const ACTIVITY_LABELS: Record<string, string> = {
  crop: 'Cultivando en la granja',
  forest: 'Talando en el bosque',
  river: 'Pescando',
  sea: 'Pescando en el mar',
};

function OtherSessionBanner({ type }: { type?: string }) {
  return (
    <View style={otherStyles.card}>
      <Text style={otherStyles.title}>Sesión activa</Text>
      <Text style={otherStyles.desc}>{ACTIVITY_LABELS[type ?? ''] ?? 'Sesion en curso'}</Text>
      <Text style={otherStyles.hint}>Termina la sesión actual desde su pestaña para empezar aquí.</Text>
    </View>
  );
}

const otherStyles = StyleSheet.create({
  card: { backgroundColor: '#2a1a00', borderRadius: 14, padding: 20, gap: 8, borderWidth: 1, borderColor: '#e09a50', marginTop: 8 },
  title: { color: '#e09a50', fontSize: 15, fontWeight: 'bold', fontFamily: 'monospace' },
  desc: { color: '#f5d76e', fontSize: 16, fontFamily: 'monospace' },
  hint: { color: '#b8a878', fontSize: 12, fontFamily: 'monospace', lineHeight: 18 },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#12100a' },
  body: { paddingTop: 0, paddingHorizontal: 20, paddingBottom: 40, gap: 16 },
  title: { color: '#f5d76e', fontSize: 26, fontWeight: 'bold', fontFamily: 'monospace', textAlign: 'center' },
  subtitle: { color: '#b8a878', fontSize: 13, textAlign: 'center', lineHeight: 20, fontFamily: 'monospace' },
  depthCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#1e1a10', borderRadius: 12, padding: 16 },
  depthSprite: { width: 36, height: 36 },
  depthLabel: { color: '#b8a878', fontSize: 12, fontFamily: 'monospace' },
  depthValue: { color: '#f5d76e', fontSize: 20, fontWeight: 'bold', fontFamily: 'monospace' },
  depthNext: { color: '#6a5a3a', fontSize: 11, fontFamily: 'monospace', marginLeft: 'auto' },
  inventory: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  resCard: { alignItems: 'center', backgroundColor: '#1e1a10', borderRadius: 10, padding: 10, minWidth: 70, gap: 2 },
  resSprite: { width: 28, height: 28 },
  resSpritePlaceholder: { width: 28, height: 28, backgroundColor: '#3a2800', borderRadius: 4 },
  resName: { color: '#b8a878', fontSize: 9, fontFamily: 'monospace' },
  resQty: { color: '#f5d76e', fontSize: 16, fontWeight: 'bold', fontFamily: 'monospace' },
  label: { color: '#b8a878', fontSize: 13, fontWeight: 'bold', fontFamily: 'monospace', marginTop: 4 },
  durationRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  durationBtn: { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#1e1a10', borderRadius: 8, borderWidth: 1, borderColor: 'transparent' },
  durationBtnActive: { borderColor: '#f5d76e', backgroundColor: '#2a2010' },
  durationText: { color: '#6a5a3a', fontFamily: 'monospace', fontSize: 13 },
  durationTextActive: { color: '#f5d76e' },
  previewBox: { backgroundColor: '#1e1a10', borderRadius: 10, padding: 12, gap: 6 },
  previewLabel: { color: '#b8a878', fontSize: 12, fontFamily: 'monospace', marginBottom: 4 },
  previewRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  previewSprite: { width: 22, height: 22 },
  previewSpritePlaceholder: { width: 22, height: 22, backgroundColor: '#3a2800', borderRadius: 3 },
  previewItem: { color: '#f5d76e', fontSize: 13, fontFamily: 'monospace' },
  floorHint: { color: '#6a5a3a', fontSize: 11, fontFamily: 'monospace', marginBottom: 4 },
  resultCard: { backgroundColor: '#2a2010', borderRadius: 10, padding: 16, gap: 6 },
  resultTitle: { color: '#b8a878', fontSize: 12, fontFamily: 'monospace' },
  resultItem: { color: '#f5d76e', fontSize: 15, fontFamily: 'monospace' },
  chestRow: { backgroundColor: '#3a2800', borderRadius: 8, padding: 10, borderWidth: 1, borderColor: '#e09a50', flexDirection: 'row', alignItems: 'center', gap: 10 },
  chestTitle: { color: '#f5d76e', fontSize: 13, fontFamily: 'monospace', fontWeight: 'bold' },
  chestText: { color: '#e09a50', fontSize: 11, fontFamily: 'monospace' },
  focusView: { alignItems: 'center', gap: 24, paddingTop: 20 },
  focusHint: { color: '#b8a878', fontSize: 14, textAlign: 'center', lineHeight: 22, fontFamily: 'monospace' },
  deadText: { color: '#e09a50', fontSize: 14, textAlign: 'center', lineHeight: 22, fontFamily: 'monospace' },
});
