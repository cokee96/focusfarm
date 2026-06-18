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
import { formatCoins } from '../../src/utils/timeUtils';
import { calcWoodFromSession, applyResourceRewards } from '../../src/engine/resourceEngine';
import { usePlayerStore } from '../../src/store/playerStore';
import { ITEM_SPRITES, BUILDING_SPRITES, MINE_SPRITES } from '../../src/constants/sprites';
import { COSMETICS } from '../../src/constants/cosmetics';
import { ScreenBanner } from '../../src/components/ui/ScreenBanner';

const DURATION_OPTIONS = [
  { label: '15 min', ms: 15 * 60 * 1000 },
  { label: '30 min', ms: 30 * 60 * 1000 },
  { label: '45 min', ms: 45 * 60 * 1000 },
  { label: '1 hora', ms: 60 * 60 * 1000 },
  { label: 'Libre',  ms: 0 },
];

export default function ForestScreen() {
  const [selectedDuration, setSelectedDuration] = useState(30 * 60 * 1000);
  const [lastResult, setLastResult] = useState<{ wood: number } | null>(null);
  const [chestFound, setChestFound] = useState<string | null>(null);
  const { isActive, isDead, elapsedMs, session, startSession, endSession } = useFocusTimer();
  const wood = useInventoryStore(s => s.items['wood'] ?? 0);

  const handleStart = () => {
    setLastResult(null);
    startSession(
      selectedDuration === 0 ? 'free' : 'timed',
      { type: 'forest' },
      selectedDuration === 0 ? undefined : selectedDuration,
    );
  };

  const handleEnd = () => {
    const { elapsedMs: earned, success } = endSession();
    if (success) {
      const woodGained = calcWoodFromSession(earned);
      if (woodGained > 0) applyResourceRewards({ wood: woodGained });
      usePlayerStore.getState().incrementMissionProgress('chop_3', woodGained);
      setChestFound(null);
      if (Math.random() < 0.15) {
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
      setLastResult({ wood: woodGained });
    }
  };

  // Cuánta madera sacarías con la duración seleccionada
  const previewWood = calcWoodFromSession(selectedDuration);

  return (
    <SafeAreaView style={styles.safe}>
      <HUD />
      <ScrollView contentContainerStyle={styles.body}>
        <ScreenBanner theme="forest" subtitleOverride="Madera para construir" />

        {/* Inventario de madera */}
        <View style={styles.stockCard}>
          {ITEM_SPRITES['wood']
            ? <Image source={ITEM_SPRITES['wood']} style={styles.stockSprite} resizeMode="contain" />
            : <View style={styles.stockSpritePlaceholder} />}
          <View>
            <Text style={styles.stockLabel}>Madera en inventario</Text>
            <Text style={styles.stockValue}>{wood} troncos</Text>
          </View>
        </View>

        {isActive && session?.activity.type !== 'forest' ? (
          <OtherSessionBanner type={session?.activity.type} />
        ) : !isActive && !isDead ? (
          <>
            {/* Selector de duración */}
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

            {selectedDuration > 0 && (
              <Text style={styles.preview}>
                Con {DURATION_OPTIONS.find(o => o.ms === selectedDuration)?.label} obtendrás{' '}
                ~{previewWood} tronco{previewWood !== 1 ? 's' : ''}
              </Text>
            )}

            <Text style={styles.hint}>
              15min=1 · 30min=3 · 45min=5 · 60min=7 troncos.{'\n'}
              15% de encontrar un cofre con cosmetico raro.{'\n'}
              Si sales de la app, no recibes nada.
            </Text>

            {(lastResult || chestFound) && (
              <View style={styles.resultCard}>
                <Text style={styles.resultTitle}>Última sesión</Text>
                {lastResult && (
                  <View style={styles.resultRow}>
                    {ITEM_SPRITES['wood']
                      ? <Image source={ITEM_SPRITES['wood']} style={styles.resultSprite} resizeMode="contain" />
                      : <View style={styles.resultSpritePlaceholder} />}
                    <Text style={styles.resultValue}>+{lastResult.wood} tronco{lastResult.wood !== 1 ? 's' : ''}</Text>
                  </View>
                )}
                {chestFound && (
                  <View style={styles.chestRow}>
                    {MINE_SPRITES.chest
                      ? <Image source={MINE_SPRITES.chest} style={{ width: 28, height: 28 }} resizeMode="contain" />
                      : null}
                    <View>
                      <Text style={styles.chestTitle}>Cofre encontrado</Text>
                      <Text style={styles.chestText}>Desbloqueado: {chestFound}</Text>
                    </View>
                  </View>
                )}
              </View>
            )}

            <PixelButton label="Entrar al bosque" onPress={handleStart} variant="primary" size="lg" fullWidth />

            {/* Info de usos de la madera */}
            <Text style={styles.label}>¿Para qué sirve la madera?</Text>
            <View style={styles.usageList}>
              {[
                { id: 'chicken_coop', text: 'Gallinero — 50 troncos',  need: 50 },
                { id: 'stable',       text: 'Establo — 80 troncos',    need: 80 },
                { id: 'pigsty',       text: 'Pocilga — 60 troncos',    need: 60 },
                { id: 'forge',        text: 'Herrería — 40 troncos',   need: 40 },
                { id: 'dairy',        text: 'Quesería — 50 troncos',   need: 50 },
                { id: 'greenhouse',   text: 'Invernadero — 100 troncos', need: 100 },
              ].map(item => (
                <View key={item.id} style={styles.usageRow}>
                  {BUILDING_SPRITES[item.id]
                    ? <Image source={BUILDING_SPRITES[item.id]} style={styles.usageSprite} resizeMode="contain" />
                    : <View style={styles.usageSpritePlaceholder} />}
                  <Text style={styles.usageText}>{item.text}</Text>
                  <Text style={[styles.usageStatus, wood >= item.need ? styles.usageOk : styles.usageNok]}>
                    {wood >= item.need ? '[OK]' : `${wood}/${item.need}`}
                  </Text>
                </View>
              ))}
            </View>
          </>
        ) : (
          <View style={styles.focusView}>
            <FocusTimer
              elapsedMs={elapsedMs}
              targetMs={session?.targetDurationMs ?? null}
              isDead={isDead}
              activitySprite={ITEM_SPRITES['wood']}
            />
            {!isDead && (
              <>
                <Text style={styles.focusHint}>
                  Talando arboles...{'\n'}
                  ~{calcWoodFromSession(elapsedMs)} troncos hasta ahora
                </Text>
                <PixelButton label="Salir del bosque" onPress={handleEnd} variant="secondary" size="lg" />
              </>
            )}
            {isDead && (
              <Text style={styles.deadText}>
                Saliste de la app. Los arboles se escaparon.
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
  mine: 'Minando',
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
  card: { backgroundColor: '#1a2a0a', borderRadius: 14, padding: 20, gap: 8, borderWidth: 1, borderColor: '#e09a50', marginTop: 8 },
  title: { color: '#e09a50', fontSize: 15, fontWeight: 'bold', fontFamily: 'monospace' },
  desc: { color: '#f5d76e', fontSize: 16, fontFamily: 'monospace' },
  hint: { color: '#8ab870', fontSize: 12, fontFamily: 'monospace', lineHeight: 18 },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0f1e0a' },
  body: { paddingTop: 0, paddingHorizontal: 20, paddingBottom: 40, gap: 16 },
  title: { color: '#f5d76e', fontSize: 26, fontWeight: 'bold', fontFamily: 'monospace', textAlign: 'center' },
  subtitle: { color: '#8ab870', fontSize: 13, textAlign: 'center', lineHeight: 20, fontFamily: 'monospace' },
  stockCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#1a3010', borderRadius: 12, padding: 16 },
  stockSprite: { width: 40, height: 40 },
  stockSpritePlaceholder: { width: 40, height: 40, backgroundColor: '#2a4a10', borderRadius: 6 },
  stockLabel: { color: '#8ab870', fontSize: 12, fontFamily: 'monospace' },
  stockValue: { color: '#f5d76e', fontSize: 20, fontWeight: 'bold', fontFamily: 'monospace' },
  label: { color: '#8ab870', fontSize: 13, fontWeight: 'bold', fontFamily: 'monospace', marginTop: 4 },
  hint: { color: '#4a7a3a', fontSize: 12, textAlign: 'center', lineHeight: 18, fontFamily: 'monospace' },
  preview: { color: '#f5d76e', fontSize: 13, textAlign: 'center', fontFamily: 'monospace' },
  durationRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  durationBtn: { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#1a3010', borderRadius: 8, borderWidth: 1, borderColor: 'transparent' },
  durationBtnActive: { borderColor: '#7ec850', backgroundColor: '#0f2206' },
  durationText: { color: '#4a7a3a', fontFamily: 'monospace', fontSize: 13 },
  durationTextActive: { color: '#f5d76e' },
  resultCard: { backgroundColor: '#1a3010', borderRadius: 10, padding: 16, alignItems: 'center', gap: 4 },
  resultTitle: { color: '#8ab870', fontSize: 12, fontFamily: 'monospace' },
  resultRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  resultSprite: { width: 28, height: 28 },
  resultSpritePlaceholder: { width: 28, height: 28, backgroundColor: '#2a4a10', borderRadius: 4 },
  resultValue: { color: '#f5d76e', fontSize: 20, fontWeight: 'bold', fontFamily: 'monospace' },
  chestRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#3a2800', borderRadius: 8, padding: 8, borderWidth: 1, borderColor: '#e09a50', marginTop: 4 },
  chestTitle: { color: '#f5d76e', fontSize: 12, fontFamily: 'monospace', fontWeight: 'bold' },
  chestText: { color: '#e09a50', fontSize: 11, fontFamily: 'monospace' },
  usageList: { backgroundColor: '#1a3010', borderRadius: 12, padding: 12, gap: 8 },
  usageRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  usageSprite: { width: 28, height: 28 },
  usageSpritePlaceholder: { width: 28, height: 28, backgroundColor: '#2a4a10', borderRadius: 4 },
  usageText: { flex: 1, color: '#8ab870', fontSize: 13, fontFamily: 'monospace' },
  usageStatus: { fontSize: 12, fontFamily: 'monospace' },
  usageOk: { color: '#7ec850' },
  usageNok: { color: '#6a9ab0' },
  focusView: { alignItems: 'center', gap: 24, paddingTop: 20 },
  focusHint: { color: '#8ab870', fontSize: 14, textAlign: 'center', lineHeight: 22, fontFamily: 'monospace' },
  deadText: { color: '#e09a50', fontSize: 14, textAlign: 'center', lineHeight: 22, fontFamily: 'monospace' },
});
