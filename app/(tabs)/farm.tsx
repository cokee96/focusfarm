import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView,
  Modal, Pressable, Image,
} from 'react-native';
import { PixelButton } from '../../src/components/ui/PixelButton';
import { PixelModal } from '../../src/components/ui/PixelModal';
import { PixelToast } from '../../src/components/ui/PixelToast';
import { HUD } from '../../src/components/ui/HUD';
import { FarmMapView } from '../../src/components/farm/FarmMapView';
import { FocusTimer } from '../../src/components/focus/FocusTimer';
import { ActivityPicker } from '../../src/components/focus/ActivityPicker';
import { useFocusTimer } from '../../src/hooks/useFocusTimer';
import { useFarmStore } from '../../src/store/farmStore';
import { killActiveCrop, plantCrop } from '../../src/engine/cropEngine';
import { FocusActivity } from '../../src/store/focusStore';
import { CROPS } from '../../src/constants/crops';
import { formatCoins, formatDuration } from '../../src/utils/timeUtils';
import { CROP_SEQUENCE } from '../../src/constants/sprites';

type CropModal =
  | { type: 'established'; row: number; col: number; cropId: string }
  | { type: 'growing'; row: number; col: number; cropId: string; elapsedMs: number; targetMs: number | null };

export default function FarmScreen() {
  const [selectedTile, setSelectedTile] = useState<{ row: number; col: number } | null>(null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [cropModal, setCropModal] = useState<CropModal | null>(null);
  const [endSessionModal, setEndSessionModal] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' | 'info' } | null>(null);

  const tillTile = useFarmStore(s => s.tillTile);
  const tiles = useFarmStore(s => s.tiles);

  const {
    isActive, isDead, elapsedMs, session,
    streak, todayFocusMs, startSession, endSession,
  } = useFocusTimer();

  const handleTilePress = (row: number, col: number) => {
    if (isActive) return; // No se puede interactuar con la granja durante una sesión

    const tile = tiles[row][col];

    // Si hay cultivo establecido → mostrar info
    if (tile.crop?.status === 'established') {
      setCropModal({ type: 'established', row, col, cropId: tile.crop.cropId });
      return;
    }

    // Si hay cultivo muerto, marchito o creciendo sin sesión → limpiar
    if (tile.crop?.status === 'dead' || tile.crop?.status === 'withered') {
      useFarmStore.getState().clearCrop(row, col);
      return;
    }
    if (tile.crop?.status === 'growing') {
      setCropModal({ type: 'growing', row, col, cropId: tile.crop.cropId, elapsedMs: tile.crop.sessionElapsedMs, targetMs: tile.crop.sessionDurationMs });
      return;
    }

    // Si es hierba → labrar
    if (tile.type === 'grass') {
      tillTile(row, col);
      setSelectedTile({ row, col });
      return;
    }

    // Si es tierra → seleccionar para plantar
    if (tile.type === 'dirt' && !tile.crop) {
      setSelectedTile({ row, col });
      setPickerVisible(true);
    }
  };

  const handleActivityConfirm = (activity: FocusActivity, targetMs: number | null) => {
    setPickerVisible(false);

    if (activity.type === 'crop' && activity.cropId && activity.targetRow !== undefined && activity.targetCol !== undefined) {
      const season = useFarmStore.getState().season;
      const ok = plantCrop(activity.targetRow, activity.targetCol, activity.cropId, season);
      if (!ok) {
        setToast({ msg: 'Comprueba la estacion y tu nivel.', type: 'error' });
        return;
      }
    }

    startSession(
      targetMs ? 'timed' : 'free',
      activity,
      targetMs ?? undefined,
    );
  };

  const handleEndSession = () => setEndSessionModal(true);

  const confirmEndSession = () => {
    setEndSessionModal(false);
    const { success } = endSession();
    if (!success) {
      setToast({ msg: 'No alcanzaste el objetivo, pero el progreso se guarda.', type: 'info' });
    }
  };

  const activeCropId = session?.activity.type === 'crop' ? session.activity.cropId : undefined;
  const activeCropSprite = activeCropId ? getCropSprite(activeCropId, elapsedMs, session?.targetDurationMs ?? null) : undefined;

  return (
    <SafeAreaView style={styles.safe}>
      <HUD />

      <View style={styles.body}>
        {isDead ? (
          <View style={styles.focusView}>
            <Text style={styles.deadMessage}>
              Saliste de la app. El cultivo ha muerto.{'\n'}Limpia el tile para volver a plantar.
            </Text>
          </View>
        ) : isActive && session?.activity.type !== 'crop' ? (
          /* Otra actividad activa — redirigir a su pestaña */
          <View style={styles.focusView}>
            {(() => {
              const labels: Record<string, string> = {
                mine: 'Minando', forest: 'Talando', river: 'Pescando',
              };
              const tab: Record<string, string> = {
                mine: 'Mina', forest: 'Bosque', river: 'Río / Mar',
              };
              const t = session?.activity.type ?? '';
              return (
                <>
                  <Text style={styles.otherSessionText}>{labels[t] ?? 'Sesion activa'}</Text>
                  <Text style={styles.otherSessionHint}>
                    Tienes una sesión en curso.{'\n'}Ve a la pestaña {tab[t] ?? ''} para terminarla.
                  </Text>
                </>
              );
            })()}
          </View>
        ) : isActive ? (
          /* Sesión de cultivo activa */
          <View style={styles.focusView}>
            <FocusTimer
              elapsedMs={elapsedMs}
              targetMs={session?.targetDurationMs ?? null}
              isDead={false}
              activitySprite={activeCropSprite}
            />
            <View style={styles.focusInfo}>
              <Text style={styles.focusInfoText}>Cultivando...</Text>
              <Text style={styles.focusInfoText}>Racha: {streak} dia{streak !== 1 ? 's' : ''}</Text>
            </View>
            <PixelButton
              label="Terminar sesion"
              onPress={handleEndSession}
              variant="danger"
              size="lg"
            />
          </View>
        ) : (
          /* Vista de granja */
          <View style={styles.farmView}>
            <FarmMapView
              onCropTilePress={handleTilePress}
              selectedTile={selectedTile}
            />
            {/* Floating action button */}
            <PixelButton
              label="Empezar sesion"
              onPress={() => {
                setSelectedTile(null);
                setPickerVisible(true);
              }}
              variant="primary"
              size="lg"
              style={styles.focusBtn}
            />
          </View>
        )}
      </View>

      <ActivityPicker
        visible={pickerVisible}
        onConfirm={handleActivityConfirm}
        onCancel={() => setPickerVisible(false)}
        selectedTile={selectedTile}
      />

      <PixelModal
        visible={endSessionModal}
        title="Terminar sesion"
        message="Si tienes cultivos en marcha quedaran listos para cosechar."
        onDismiss={() => setEndSessionModal(false)}
        buttons={[
          { label: 'Cancelar', variant: 'cancel', onPress: () => setEndSessionModal(false) },
          { label: 'Terminar', variant: 'danger', onPress: confirmEndSession },
        ]}
      />

      <PixelToast
        visible={!!toast}
        message={toast?.msg ?? ''}
        type={toast?.type ?? 'info'}
        onDismiss={() => setToast(null)}
      />

      {/* Crop info modal */}
      {cropModal && (() => {
        const def = CROPS[cropModal.cropId];
        const stages = CROP_SEQUENCE[cropModal.cropId];
        const sprite = stages ? stages[stages.length - 1] : null;

        if (cropModal.type === 'established') {
          return (
            <Modal transparent animationType="fade">
              <Pressable style={cm.overlay} onPress={() => setCropModal(null)}>
                <Pressable style={cm.card} onPress={() => {}}>
                  <View style={cm.header}>
                    {sprite && <Image source={sprite} style={cm.sprite} resizeMode="contain" />}
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={cm.title}>{def?.name ?? cropModal.cropId}</Text>
                      <Text style={cm.badge}>Establecido</Text>
                    </View>
                  </View>
                  <View style={cm.row}>
                    <Text style={cm.label}>Ingresos pasivos</Text>
                    <Text style={cm.value}>{formatCoins(def?.passiveIncomePerHour ?? 0)}/h</Text>
                  </View>
                  <Text style={cm.hint}>Este cultivo genera monedas automaticamente.</Text>
                  <TouchableOpacity style={cm.closeBtn} onPress={() => setCropModal(null)}>
                    <Text style={cm.closeBtnText}>Cerrar</Text>
                  </TouchableOpacity>
                </Pressable>
              </Pressable>
            </Modal>
          );
        }

        const targetMs = cropModal.targetMs ?? 0;
        const progress = targetMs > 0 ? Math.min(cropModal.elapsedMs / targetMs, 1) : 0;
        const progressPct = Math.round(progress * 100);
        return (
          <Modal transparent animationType="fade">
            <Pressable style={cm.overlay} onPress={() => setCropModal(null)}>
              <Pressable style={cm.card} onPress={() => {}}>
                <View style={cm.header}>
                  {sprite && <Image source={sprite} style={[cm.sprite, { opacity: 0.6 }]} resizeMode="contain" />}
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={cm.title}>{def?.name ?? cropModal.cropId}</Text>
                    <Text style={cm.badge}>Creciendo</Text>
                  </View>
                </View>
                <View style={cm.row}>
                  <Text style={cm.label}>Progreso</Text>
                  <Text style={cm.value}>{progressPct}%</Text>
                </View>
                <View style={cm.progressBarBg}>
                  <View style={[cm.progressBarFill, { width: `${progressPct}%` }]} />
                </View>
                <View style={cm.row}>
                  <Text style={cm.label}>Objetivo</Text>
                  <Text style={cm.value}>{formatDuration(targetMs)}</Text>
                </View>
                <View style={cm.actions}>
                  <TouchableOpacity style={cm.closeBtn} onPress={() => setCropModal(null)}>
                    <Text style={cm.closeBtnText}>Cerrar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={cm.deleteBtn}
                    onPress={() => {
                      useFarmStore.getState().clearCrop(cropModal.row, cropModal.col);
                      setCropModal(null);
                    }}
                  >
                    <Text style={cm.deleteBtnText}>Eliminar</Text>
                  </TouchableOpacity>
                </View>
              </Pressable>
            </Pressable>
          </Modal>
        );
      })()}
    </SafeAreaView>
  );
}

function getCropSprite(cropId: string, elapsedMs: number, targetMs: number | null): any {
  const seq = CROP_SEQUENCE[cropId];
  if (!seq) return null;
  if (!targetMs) return seq[0];
  const progress = Math.min(elapsedMs / targetMs, 1);
  const stage = progress >= 1 ? 4 : progress >= 0.75 ? 3 : progress >= 0.5 ? 2 : progress >= 0.25 ? 1 : 0;
  return seq[stage];
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#0f2206',
  },
  body: {
    flex: 1,
  },
  farmView: {
    flex: 1,
  },
  focusView: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    padding: 24,
  },
  focusInfo: {
    flexDirection: 'row',
    gap: 20,
  },
  focusInfoText: {
    color: '#a8d8a8',
    fontSize: 14,
    fontFamily: 'monospace',
  },
  deadMessage: {
    color: '#e09a50',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    fontFamily: 'monospace',
  },
  otherSessionText: {
    color: '#f5d76e',
    fontSize: 22,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  otherSessionHint: {
    color: '#a8d8a8',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    fontFamily: 'monospace',
  },
  focusBtn: {
    position: 'absolute',
    bottom: 16,
    alignSelf: 'center',
  },
});

const cm = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#1a3010',
    borderRadius: 18,
    padding: 20,
    gap: 12,
    borderWidth: 2,
    borderColor: '#3a6a1a',
    minWidth: 260,
    maxWidth: 320,
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  sprite: { width: 52, height: 52 },
  title: {
    color: '#f5d76e',
    fontSize: 17,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  badge: {
    color: '#7ec850',
    fontSize: 11,
    fontFamily: 'monospace',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#2a4a1a',
    paddingTop: 8,
  },
  label: { color: '#8ab870', fontSize: 12, fontFamily: 'monospace' },
  value: { color: '#f5d76e', fontSize: 13, fontFamily: 'monospace', fontWeight: 'bold' },
  hint: {
    color: '#5a8a3a',
    fontSize: 11,
    fontFamily: 'monospace',
    textAlign: 'center',
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#0f2206',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#7ec850',
    borderRadius: 4,
  },
  actions: { flexDirection: 'row', gap: 8, marginTop: 4 },
  closeBtn: {
    flex: 1,
    backgroundColor: '#0f2206',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  closeBtnText: { color: '#5a8a3a', fontSize: 13, fontFamily: 'monospace' },
  deleteBtn: {
    flex: 1,
    backgroundColor: '#3a1010',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  deleteBtnText: { color: '#e07070', fontSize: 13, fontFamily: 'monospace' },
});
