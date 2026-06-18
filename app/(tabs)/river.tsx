import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  SafeAreaView, ScrollView, Modal, Pressable,
} from 'react-native';
import { PixelButton } from '../../src/components/ui/PixelButton';
import { HUD } from '../../src/components/ui/HUD';
import { FocusTimer } from '../../src/components/focus/FocusTimer';
import { useFocusTimer } from '../../src/hooks/useFocusTimer';
import { resolveFishingSession, FishingResult } from '../../src/engine/fishEngine';
import { FISH, RARITY_COLOR } from '../../src/constants/fish';
import { useCatalogStore } from '../../src/store/catalogStore';
import { usePlayerStore } from '../../src/store/playerStore';
import { formatCoins } from '../../src/utils/timeUtils';
import { SpriteImage } from '../../src/components/ui/SpriteImage';
import { FISH_SPRITES } from '../../src/constants/sprites';
import { ScreenBanner } from '../../src/components/ui/ScreenBanner';

const DURATION_OPTIONS = [
  { label: '15 min', ms: 15 * 60 * 1000 },
  { label: '30 min', ms: 30 * 60 * 1000 },
  { label: '45 min', ms: 45 * 60 * 1000 },
  { label: '1 hora', ms: 60 * 60 * 1000 },
  { label: 'Libre',  ms: 0 },
];

export default function RiverScreen() {
  const [selectedDuration, setSelectedDuration] = useState(30 * 60 * 1000);
  const [result, setResult] = useState<FishingResult | null>(null);
  const { isActive, isDead, elapsedMs, session, startSession, endSession } = useFocusTimer();
  const level = usePlayerStore(s => s.level);
  const isDiscovered = useCatalogStore(s => s.isDiscovered);

  const handleStart = () => {
    startSession(
      selectedDuration === 0 ? 'free' : 'timed',
      { type: 'river' },
      selectedDuration === 0 ? undefined : selectedDuration,
    );
  };

  const handleEnd = () => {
    const { elapsedMs: earned, success } = endSession();
    if (success) {
      const fishResult = resolveFishingSession(earned);
      setResult(fishResult);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <HUD />
      <ScrollView contentContainerStyle={styles.body}>
        <ScreenBanner theme="river" subtitleOverride="Pesca y gana monedas" />

        {isActive && session?.activity.type !== 'river' ? (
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

            <Text style={styles.hint}>
              Más tiempo = más peces y mejores capturas.{'\n'}
              Si sales de la app, la sesión se cancela.
            </Text>

            <PixelButton label="Lanzar el sedal" onPress={handleStart} variant="primary" size="lg" fullWidth />

            {/* Catálogo de peces */}
            <Text style={styles.label}>Catálogo de peces</Text>
            <View style={styles.catalog}>
              {Object.values(FISH).map(fish => {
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
                      : <View style={[styles.fishPlaceholder, { backgroundColor: locked ? '#1a1a2a' : '#0f2a3a' }]} />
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
          /* Vista de sesión activa */
          <View style={styles.focusView}>
            <FocusTimer
              elapsedMs={elapsedMs}
              targetMs={session?.targetDurationMs ?? null}
              isDead={isDead}
              activitySprite={FISH_SPRITES['sardine']}
            />
            {!isDead && (
              <>
                <Text style={styles.focusHint}>El sedal está en el agua...{'\n'}¡No toques el móvil!</Text>
                <PixelButton label="Recoger el sedal" onPress={handleEnd} variant="secondary" size="lg" />
              </>
            )}
            {isDead && (
              <Text style={styles.deadText}>
                Saliste de la app. Se te escaparon los peces.
              </Text>
            )}
          </View>
        )}
      </ScrollView>

      {/* Modal de resultado */}
      {result && (
        <FishingResultModal result={result} onClose={() => setResult(null)} />
      )}
    </SafeAreaView>
  );
}

function FishingResultModal({ result, onClose }: { result: FishingResult; onClose: () => void }) {
  return (
    <Modal transparent animationType="slide">
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Pressable style={styles.modalCard} onPress={() => {}}>
          <Text style={styles.modalTitle}>Pesca del dia</Text>
          <Text style={styles.modalCoins}>+{formatCoins(result.totalCoins)}</Text>

          {result.catches.length === 0 ? (
            <Text style={styles.modalEmpty}>No picó nada esta vez... Prueba con más tiempo.</Text>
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
  card: { backgroundColor: '#0a1a2a', borderRadius: 14, padding: 20, gap: 8, borderWidth: 1, borderColor: '#e09a50', marginTop: 8 },
  title: { color: '#e09a50', fontSize: 15, fontWeight: 'bold', fontFamily: 'monospace' },
  desc: { color: '#f5d76e', fontSize: 16, fontFamily: 'monospace' },
  hint: { color: '#5a9ab8', fontSize: 12, fontFamily: 'monospace', lineHeight: 18 },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0a1f2e' },
  body: { paddingTop: 0, paddingHorizontal: 20, paddingBottom: 40, gap: 16 },
  title: { color: '#f5d76e', fontSize: 26, fontWeight: 'bold', fontFamily: 'monospace', textAlign: 'center' },
  subtitle: { color: '#a8c8d8', fontSize: 13, textAlign: 'center', lineHeight: 20, fontFamily: 'monospace' },
  label: { color: '#a8c8d8', fontSize: 13, fontWeight: 'bold', fontFamily: 'monospace', marginTop: 8 },
  hint: { color: '#6a9ab0', fontSize: 12, textAlign: 'center', lineHeight: 18, fontFamily: 'monospace' },
  durationRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  durationBtn: { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#0f2a3a', borderRadius: 8, borderWidth: 1, borderColor: 'transparent' },
  durationBtnActive: { borderColor: '#5b9cf6', backgroundColor: '#0f1e30' },
  durationText: { color: '#6a9ab0', fontFamily: 'monospace', fontSize: 13 },
  durationTextActive: { color: '#f5d76e' },
  catalog: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  fishCard: { width: 72, alignItems: 'center', padding: 8, borderRadius: 10, backgroundColor: '#0f2a3a', borderWidth: 1, gap: 2 },
  fishCardHidden: { opacity: 0.5 },
  fishPlaceholder: { width: 32, height: 32, borderRadius: 4 },
  fishName: { fontSize: 9, textAlign: 'center', fontFamily: 'monospace' },
  fishValue: { color: '#f5d76e', fontSize: 9, fontFamily: 'monospace' },
  focusView: { alignItems: 'center', gap: 24, paddingTop: 20 },
  focusHint: { color: '#a8c8d8', fontSize: 14, textAlign: 'center', lineHeight: 22, fontFamily: 'monospace' },
  deadText: { color: '#e09a50', fontSize: 14, textAlign: 'center', lineHeight: 22, fontFamily: 'monospace' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#0f2a3a', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, gap: 12, maxHeight: '80%' },
  modalTitle: { color: '#f5d76e', fontSize: 20, fontWeight: 'bold', textAlign: 'center', fontFamily: 'monospace' },
  modalCoins: { color: '#f5d76e', fontSize: 32, fontWeight: 'bold', textAlign: 'center', fontFamily: 'monospace' },
  modalEmpty: { color: '#6a9ab0', fontSize: 14, textAlign: 'center', fontFamily: 'monospace' },
  catchList: { maxHeight: 220 },
  catchRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#0f2206', gap: 12 },
  catchPlaceholder: { width: 36, height: 36, backgroundColor: '#1a3a50', borderRadius: 4 },
  catchInfo: { flex: 1 },
  catchName: { color: '#fff', fontSize: 15, fontFamily: 'monospace' },
  catchNew: { color: '#7ec850', fontSize: 11, fontFamily: 'monospace' },
  catchValue: { color: '#f5d76e', fontSize: 15, fontFamily: 'monospace' },
  collectionsBox: { backgroundColor: '#0f2206', borderRadius: 10, padding: 12, gap: 4 },
  collectionsTitle: { color: '#f5d76e', fontWeight: 'bold', fontFamily: 'monospace' },
  collectionItem: { color: '#a8d8a8', fontSize: 12, fontFamily: 'monospace' },
});
