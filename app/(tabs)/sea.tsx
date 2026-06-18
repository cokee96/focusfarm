import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  SafeAreaView, ScrollView, Modal, Pressable,
} from 'react-native';
import { PixelButton } from '../../src/components/ui/PixelButton';
import { HUD } from '../../src/components/ui/HUD';
import { FocusTimer } from '../../src/components/focus/FocusTimer';
import { useFocusTimer } from '../../src/hooks/useFocusTimer';
import { resolveSeaSession } from '../../src/engine/seaEngine';
import { SEA_FISH, seaFishCountFromSession } from '../../src/constants/seaFish';
import { RARITY_COLOR } from '../../src/constants/fish';
import { useCatalogStore } from '../../src/store/catalogStore';
import { usePlayerStore } from '../../src/store/playerStore';
import { formatCoins } from '../../src/utils/timeUtils';
import { FishingResult } from '../../src/engine/fishEngine';
import { SpriteImage } from '../../src/components/ui/SpriteImage';
import { FISH_SPRITES } from '../../src/constants/sprites';
import { ScreenBanner } from '../../src/components/ui/ScreenBanner';

const DURATION_OPTIONS = [
  { label: '15 min', ms: 15 * 60 * 1000 },
  { label: '30 min', ms: 30 * 60 * 1000 },
  { label: '45 min', ms: 45 * 60 * 1000 },
  { label: '1 hora', ms: 60 * 60 * 1000 },
  { label: '1.5 h',  ms: 90 * 60 * 1000 },
  { label: 'Libre',  ms: 0 },
];

export default function SeaScreen() {
  const [selectedDuration, setSelectedDuration] = useState(30 * 60 * 1000);
  const [result, setResult] = useState<FishingResult | null>(null);
  const { isActive, isDead, elapsedMs, session, startSession, endSession } = useFocusTimer();
  const level = usePlayerStore(s => s.level);
  const isDiscovered = useCatalogStore(s => s.isDiscovered);

  const handleStart = () => {
    startSession(
      selectedDuration === 0 ? 'free' : 'timed',
      { type: 'sea' },
      selectedDuration === 0 ? undefined : selectedDuration,
    );
  };

  const handleEnd = () => {
    const { elapsedMs: earned, success } = endSession();
    if (success) {
      const seaResult = resolveSeaSession(earned);
      setResult(seaResult);
    }
  };

  const previewCount = selectedDuration > 0 ? seaFishCountFromSession(selectedDuration) : '?';

  return (
    <SafeAreaView style={styles.safe}>
      <HUD />
      <ScrollView contentContainerStyle={styles.body}>
        <ScreenBanner theme="sea" subtitleOverride="Aguas profundas, peces valiosos" />

        {/* Comparativa río vs mar */}
        <View style={styles.compareCard}>
          <View style={styles.compareCol}>
            <Text style={styles.compareTitle}>Rio</Text>
            <Text style={styles.compareText}>1 pez base</Text>
            <Text style={styles.compareText}>+1 cada 30 min</Text>
            <Text style={styles.compareText}>+15 XP/pez</Text>
          </View>
          <View style={styles.compareDivider} />
          <View style={styles.compareCol}>
            <Text style={[styles.compareTitle, styles.compareActive]}>Mar</Text>
            <Text style={[styles.compareText, styles.compareActive]}>2 peces base</Text>
            <Text style={[styles.compareText, styles.compareActive]}>+1 cada 20 min</Text>
            <Text style={[styles.compareText, styles.compareActive]}>+20 XP/pez</Text>
          </View>
        </View>

        {isActive && session?.activity.type !== 'sea' ? (
          <OtherSessionBanner type={session?.activity.type} />
        ) : !isActive && !isDead ? (
          <>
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
                Estimado: ~{previewCount} peces de mar
              </Text>
            )}

            <PixelButton label="Zarpar" onPress={handleStart} variant="primary" size="lg" fullWidth />

            {/* Catálogo del mar */}
            <Text style={styles.label}>Criaturas del mar</Text>
            <View style={styles.catalog}>
              {Object.values(SEA_FISH).map(fish => {
                const discovered = isDiscovered(fish.id);
                const locked = fish.unlockLevel > level;
                return (
                  <View
                    key={fish.id}
                    style={[
                      styles.fishCard,
                      !discovered && styles.fishCardHidden,
                      { borderColor: RARITY_COLOR[fish.rarity] },
                    ]}
                  >
                    {(!locked && discovered && FISH_SPRITES[fish.id])
                      ? <SpriteImage source={FISH_SPRITES[fish.id]} size={32} />
                      : <View style={[styles.fishPlaceholder, { backgroundColor: locked ? '#0a0a1a' : '#0a1e30' }]} />
                    }
                    <Text style={[styles.fishName, { color: RARITY_COLOR[fish.rarity] }]}>
                      {discovered ? fish.name : locked ? `Nv.${fish.unlockLevel}` : '???'}
                    </Text>
                    {discovered && (
                      <Text style={styles.fishValue}>{fish.baseValue}</Text>
                    )}
                  </View>
                );
              })}
            </View>
          </>
        ) : (
          <View style={styles.focusView}>
            <FocusTimer
              elapsedMs={elapsedMs}
              targetMs={session?.targetDurationMs ?? null}
              isDead={isDead}
              activitySprite={FISH_SPRITES['mackerel']}
            />
            {!isDead && (
              <>
                <Text style={styles.focusHint}>
                  Navegando mar adentro...{'\n'}
                  ~{seaFishCountFromSession(elapsedMs)} peces hasta ahora
                </Text>
                <PixelButton label="Regresar al puerto" onPress={handleEnd} variant="secondary" size="lg" />
              </>
            )}
            {isDead && (
              <Text style={styles.deadText}>
                Te fuiste del barco. Los peces se escaparon.
              </Text>
            )}
          </View>
        )}
      </ScrollView>

      {result && <SeaResultModal result={result} onClose={() => setResult(null)} />}
    </SafeAreaView>
  );
}

function SeaResultModal({ result, onClose }: { result: FishingResult; onClose: () => void }) {
  return (
    <Modal transparent animationType="slide">
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Pressable style={styles.modalCard} onPress={() => {}}>
          <Text style={styles.modalTitle}>Pesca del mar</Text>
          <Text style={styles.modalCoins}>+{formatCoins(result.totalCoins)}</Text>

          {result.catches.length === 0 ? (
            <Text style={styles.modalEmpty}>El mar estaba tranquilo hoy... Prueba más tiempo.</Text>
          ) : (
            <ScrollView style={styles.catchList}>
              {result.catches.map((c, i) => (
                <View key={i} style={styles.catchRow}>
                  {FISH_SPRITES[c.fishId]
                    ? <SpriteImage source={FISH_SPRITES[c.fishId]} size={36} />
                    : <View style={styles.catchPlaceholder} />
                  }
                  <View style={styles.catchInfo}>
                    <Text style={styles.catchName}>{c.name}</Text>
                    {c.isNew && <Text style={styles.catchNew}>Primera captura</Text>}
                  </View>
                  <Text style={styles.catchValue}>{formatCoins(c.value)}</Text>
                </View>
              ))}
            </ScrollView>
          )}

          {result.completedCollections.length > 0 && (
            <View style={styles.collectionsBox}>
              <Text style={styles.collectionsTitle}>Colecciones completadas</Text>
              {result.completedCollections.map(id => (
                <Text key={id} style={styles.collectionItem}>{id}</Text>
              ))}
            </View>
          )}

          <PixelButton label="Perfecto!" onPress={onClose} variant="primary" size="lg" fullWidth />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const ACTIVITY_LABELS: Record<string, string> = {
  crop: 'Cultivando en la granja',
  mine: 'Minando',
  forest: 'Talando en el bosque',
  river: 'Pescando en el rio',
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
  card: { backgroundColor: '#050d1a', borderRadius: 14, padding: 20, gap: 8, borderWidth: 1, borderColor: '#e09a50', marginTop: 8 },
  title: { color: '#e09a50', fontSize: 15, fontWeight: 'bold', fontFamily: 'monospace' },
  desc: { color: '#f5d76e', fontSize: 16, fontFamily: 'monospace' },
  hint: { color: '#5a9ab8', fontSize: 12, fontFamily: 'monospace', lineHeight: 18 },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#050d1a' },
  body: { paddingTop: 0, paddingHorizontal: 20, paddingBottom: 40, gap: 16 },
  title: { color: '#7dd8f8', fontSize: 26, fontWeight: 'bold', fontFamily: 'monospace', textAlign: 'center' },
  subtitle: { color: '#5a9ab8', fontSize: 13, textAlign: 'center', lineHeight: 20, fontFamily: 'monospace' },
  compareCard: { flexDirection: 'row', backgroundColor: '#0a1e30', borderRadius: 12, padding: 16, alignItems: 'center' },
  compareCol: { flex: 1, alignItems: 'center', gap: 4 },
  compareDivider: { width: 1, height: 60, backgroundColor: '#1a3a50', marginHorizontal: 8 },
  compareTitle: { color: '#5a9ab8', fontSize: 14, fontWeight: 'bold', fontFamily: 'monospace' },
  compareText: { color: '#3a6a88', fontSize: 12, fontFamily: 'monospace' },
  compareActive: { color: '#7dd8f8' },
  label: { color: '#5a9ab8', fontSize: 13, fontWeight: 'bold', fontFamily: 'monospace', marginTop: 4 },
  preview: { color: '#7dd8f8', fontSize: 13, textAlign: 'center', fontFamily: 'monospace' },
  durationRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  durationBtn: { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#0a1e30', borderRadius: 8, borderWidth: 1, borderColor: 'transparent' },
  durationBtnActive: { borderColor: '#7dd8f8', backgroundColor: '#0f2a40' },
  durationText: { color: '#3a6a88', fontFamily: 'monospace', fontSize: 13 },
  durationTextActive: { color: '#7dd8f8' },
  catalog: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  fishCard: { width: 72, alignItems: 'center', padding: 8, borderRadius: 10, backgroundColor: '#0a1e30', borderWidth: 1, gap: 2 },
  fishCardHidden: { opacity: 0.5 },
  fishPlaceholder: { width: 32, height: 32, borderRadius: 4 },
  fishName: { fontSize: 9, textAlign: 'center', fontFamily: 'monospace' },
  fishValue: { color: '#f5d76e', fontSize: 9, fontFamily: 'monospace' },
  focusView: { alignItems: 'center', gap: 24, paddingTop: 20 },
  focusHint: { color: '#5a9ab8', fontSize: 14, textAlign: 'center', lineHeight: 22, fontFamily: 'monospace' },
  deadText: { color: '#e09a50', fontSize: 14, textAlign: 'center', lineHeight: 22, fontFamily: 'monospace' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#0a1e30', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, gap: 12, maxHeight: '80%' },
  modalTitle: { color: '#7dd8f8', fontSize: 20, fontWeight: 'bold', textAlign: 'center', fontFamily: 'monospace' },
  modalCoins: { color: '#f5d76e', fontSize: 32, fontWeight: 'bold', textAlign: 'center', fontFamily: 'monospace' },
  modalEmpty: { color: '#3a6a88', fontSize: 14, textAlign: 'center', fontFamily: 'monospace' },
  catchList: { maxHeight: 220 },
  catchRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#0a1e30', gap: 12 },
  catchPlaceholder: { width: 36, height: 36, backgroundColor: '#0a1e30', borderRadius: 4 },
  catchInfo: { flex: 1 },
  catchName: { color: '#fff', fontSize: 15, fontFamily: 'monospace' },
  catchNew: { color: '#7dd8f8', fontSize: 11, fontFamily: 'monospace' },
  catchValue: { color: '#f5d76e', fontSize: 15, fontFamily: 'monospace' },
  collectionsBox: { backgroundColor: '#050d1a', borderRadius: 10, padding: 12, gap: 4 },
  collectionsTitle: { color: '#f5d76e', fontWeight: 'bold', fontFamily: 'monospace' },
  collectionItem: { color: '#7dd8f8', fontSize: 12, fontFamily: 'monospace' },
});
