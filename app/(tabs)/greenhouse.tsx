import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
  Image, ScrollView, Modal, Dimensions,
} from 'react-native';
import { PixelModal } from '../../src/components/ui/PixelModal';
import { PixelToast } from '../../src/components/ui/PixelToast';
import { router } from 'expo-router';
import { useFarmStore } from '../../src/store/farmStore';
import { usePlayerStore } from '../../src/store/playerStore';
import { useFocusTimer } from '../../src/hooks/useFocusTimer';
import { FocusTimer } from '../../src/components/focus/FocusTimer';
import { ScreenBanner } from '../../src/components/ui/ScreenBanner';
import { PixelButton } from '../../src/components/ui/PixelButton';
import { HUD } from '../../src/components/ui/HUD';
import { CROPS } from '../../src/constants/crops';
import { CROP_SEQUENCE, BUILDING_SPRITES } from '../../src/constants/sprites';
import { plantGreenhouseCrop } from '../../src/engine/cropEngine';
import { TILE_SPRITES, GRASS_TILES } from '../../src/constants/sprites';

function grassTileForCell(row: number, col: number): any {
  const h = (((row * 2053) ^ (col * 1949)) >>> 0);
  return GRASS_TILES[h % GRASS_TILES.length];
}

const GH_ROWS = 4;
const GH_COLS = 5;
const SCREEN_W = Dimensions.get('window').width;
const TILE_SIZE = Math.floor((SCREEN_W - 40) / GH_COLS);

function getCropSprite(cropId: string, elapsedMs: number, targetMs: number | null): any {
  const seq = CROP_SEQUENCE[cropId];
  if (!seq) return null;
  if (!targetMs) return seq[0];
  const progress = Math.min(elapsedMs / targetMs, 1);
  const stage = progress >= 1 ? 4 : progress >= 0.75 ? 3 : progress >= 0.5 ? 2 : progress >= 0.25 ? 1 : 0;
  return seq[stage] ?? seq[0];
}

type GhCropModal =
  | { type: 'established'; row: number; col: number; cropId: string }
  | { type: 'growing'; row: number; col: number; cropId: string };

export default function GreenhouseScreen() {
  const [selectedTile, setSelectedTile] = useState<{ row: number; col: number } | null>(null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [cropModal, setCropModal] = useState<GhCropModal | null>(null);
  const [endSessionModal, setEndSessionModal] = useState(false);

  const greenhouseTiles = useFarmStore(s => s.greenhouseTiles);
  const level = usePlayerStore(s => s.level);

  const {
    isActive, isDead, elapsedMs, session,
    startSession, endSession,
  } = useFocusTimer();

  const isGreenhouseSession = isActive && session?.activity.isGreenhouse;
  const isOtherSession = isActive && !isGreenhouseSession;

  const allCrops = Object.values(CROPS)
    .filter(c => c.unlockLevel <= level)
    .sort((a, b) => a.unlockLevel - b.unlockLevel);

  const handleTilePress = (row: number, col: number) => {
    if (isActive) return;
    const tile = greenhouseTiles[row]?.[col];
    if (!tile) return;

    if (tile.crop?.status === 'established') {
      setCropModal({ type: 'established', row, col, cropId: tile.crop.cropId });
      return;
    }
    if (tile.crop?.status === 'dead' || tile.crop?.status === 'withered') {
      useFarmStore.getState().clearGreenhouseCrop(row, col);
      return;
    }
    if (tile.crop?.status === 'growing') {
      setCropModal({ type: 'growing', row, col, cropId: tile.crop.cropId });
      return;
    }
    if (tile.type === 'grass') {
      useFarmStore.getState().tillGreenhouseTile(row, col);
      return;
    }
    if (tile.type === 'dirt' && !tile.crop) {
      setSelectedTile({ row, col });
      setPickerVisible(true);
    }
  };

  const handlePickCrop = (cropId: string) => {
    if (!selectedTile) return;
    setPickerVisible(false);
    const crop = CROPS[cropId];
    if (!crop) return;
    const ok = plantGreenhouseCrop(selectedTile.row, selectedTile.col, cropId);
    if (!ok) return;
    startSession(
      'timed',
      { type: 'crop', cropId, targetRow: selectedTile.row, targetCol: selectedTile.col, isGreenhouse: true },
      crop.sessionDurationMs,
    );
  };

  const handleEndSession = () => setEndSessionModal(true);
  const confirmEndSession = () => { setEndSessionModal(false); endSession(); };

  const activeCropId = session?.activity.cropId;
  const activeCropSprite = (isGreenhouseSession && activeCropId)
    ? getCropSprite(activeCropId, elapsedMs, session?.targetDurationMs ?? null)
    : undefined;

  return (
    <SafeAreaView style={s.safe}>
      <HUD />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.page}>
        <ScreenBanner theme="greenhouse" />

        {isGreenhouseSession ? (
          <View style={s.focusView}>
            <FocusTimer
              elapsedMs={elapsedMs}
              targetMs={session?.targetDurationMs ?? null}
              isDead={false}
              activitySprite={activeCropSprite}
            />
            <Text style={s.focusLabel}>Cultivando en el invernadero...</Text>
            <PixelButton label="Terminar sesion" onPress={handleEndSession} variant="danger" size="lg" />
          </View>
        ) : isOtherSession ? (
          <View style={s.focusView}>
            <Text style={s.infoText}>Hay una sesion activa en otra actividad.</Text>
          </View>
        ) : isDead ? (
          <View style={s.focusView}>
            <Text style={s.infoText}>Saliste de la app. El cultivo ha muerto.{'\n'}Toca el tile para limpiarlo.</Text>
          </View>
        ) : (
          <View style={s.gridWrap}>
            <Text style={s.hint}>
              Cultivos de cualquier estacion. Toca un tile para labrar y plantar.
            </Text>
            <View style={s.grid}>
              {Array.from({ length: GH_ROWS }, (_, r) => (
                <View key={r} style={s.gridRow}>
                  {Array.from({ length: GH_COLS }, (_, c) => {
                    const tile   = greenhouseTiles[r]?.[c];
                    const crop   = tile?.crop;
                    const stages = crop?.cropId ? CROP_SEQUENCE[crop.cropId] : null;
                    const stageIdx = crop
                      ? Math.min(crop.stage, (stages?.length ?? 1) - 1)
                      : 0;
                    const cropSprite  = stages ? stages[stageIdx] : null;
                    const isDirt      = tile?.type === 'dirt';
                    const floorSprite = isDirt ? TILE_SPRITES.dirt : grassTileForCell(r, c);

                    let bgColor = '#3a6a22';
                    if (isDirt) bgColor = '#6b4318';
                    if (crop?.status === 'dead' || crop?.status === 'withered') bgColor = '#3a2e18';

                    return (
                      <TouchableOpacity
                        key={c}
                        style={[s.tile, { width: TILE_SIZE, height: TILE_SIZE, backgroundColor: bgColor }]}
                        onPress={() => handleTilePress(r, c)}
                        activeOpacity={0.75}
                      >
                        {/* Suelo */}
                        <Image
                          source={floorSprite}
                          style={{ position: 'absolute', width: TILE_SIZE, height: TILE_SIZE }}
                          resizeMode="stretch"
                        />
                        {/* Cultivo */}
                        {cropSprite && (
                          <Image
                            source={cropSprite}
                            style={{ width: TILE_SIZE - 6, height: TILE_SIZE - 6 }}
                            resizeMode="contain"
                          />
                        )}
                        {(crop?.status === 'dead' || crop?.status === 'withered') && (
                          <Text style={s.deadMark}>✕</Text>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ))}
            </View>
          </View>
        )}

        <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
          <Text style={s.backBtnText}>← Volver a la granja</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Selector de cultivo */}
      <Modal visible={pickerVisible} transparent animationType="fade">
        <View style={s.overlay}>
          <View style={s.pickerCard}>
            <Text style={s.pickerTitle}>Elige cultivo</Text>
            <Text style={s.pickerSub}>Todas las estaciones disponibles</Text>
            <ScrollView style={{ maxHeight: 340 }} showsVerticalScrollIndicator={false}>
              {allCrops.map(crop => {
                const stages = CROP_SEQUENCE[crop.id];
                const sprite = stages ? stages[stages.length - 1] : null;
                return (
                  <TouchableOpacity key={crop.id} style={s.cropRow} onPress={() => handlePickCrop(crop.id)}>
                    {sprite
                      ? <Image source={sprite} style={s.cropSprite} resizeMode="contain" />
                      : <View style={s.cropSpriteFallback} />}
                    <View style={s.cropInfo}>
                      <Text style={s.cropName}>{crop.name}</Text>
                      <Text style={s.cropMeta}>
                        {crop.sessionDurationMs / 60000}min · {crop.passiveIncomePerHour} monedas/h
                        {' '}· Estaciones: {crop.seasons.join(', ')}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <TouchableOpacity style={s.cancelBtn} onPress={() => setPickerVisible(false)}>
              <Text style={s.cancelBtnText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Crop info modal */}
      {cropModal && (() => {
        const def = CROPS[cropModal.cropId];
        const stages = CROP_SEQUENCE[cropModal.cropId];
        const sprite = stages ? stages[stages.length - 1] : null;
        if (cropModal.type === 'established') {
          return (
            <PixelModal
              visible
              title={def?.name ?? 'Cultivo'}
              onDismiss={() => setCropModal(null)}
              buttons={[{ label: 'Cerrar', variant: 'cancel', onPress: () => setCropModal(null) }]}
            >
              <View style={{ alignItems: 'center', gap: 8 }}>
                {sprite && <Image source={sprite} style={{ width: 52, height: 52 }} resizeMode="contain" />}
                <Text style={{ color: '#f5d76e', fontFamily: 'monospace', fontSize: 15, fontWeight: 'bold' }}>
                  {def?.passiveIncomePerHour ?? 0} monedas/h
                </Text>
                <Text style={{ color: '#5a8a3a', fontFamily: 'monospace', fontSize: 12 }}>
                  Produciendo pasivamente
                </Text>
              </View>
            </PixelModal>
          );
        }
        return (
          <PixelModal
            visible
            title="Eliminar cultivo"
            message="El cultivo en progreso se perdera."
            onDismiss={() => setCropModal(null)}
            buttons={[
              { label: 'Cancelar', variant: 'cancel', onPress: () => setCropModal(null) },
              { label: 'Eliminar', variant: 'danger', onPress: () => { useFarmStore.getState().clearGreenhouseCrop(cropModal.row, cropModal.col); setCropModal(null); } },
            ]}
          />
        );
      })()}

      <PixelModal
        visible={endSessionModal}
        title="Terminar sesion"
        message="El cultivo quedara listo para cosechar."
        onDismiss={() => setEndSessionModal(false)}
        buttons={[
          { label: 'Cancelar', variant: 'cancel', onPress: () => setEndSessionModal(false) },
          { label: 'Terminar', variant: 'danger', onPress: confirmEndSession },
        ]}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: '#0a180a' },
  page:       { paddingBottom: 32 },

  focusView:  { alignItems: 'center', padding: 24, gap: 16 },
  focusLabel: { color: '#a8d8a8', fontFamily: 'monospace', fontSize: 14, textAlign: 'center' },
  infoText:   { color: '#a8d8a8', fontFamily: 'monospace', fontSize: 14, textAlign: 'center', padding: 24 },

  gridWrap: { padding: 20, gap: 12 },
  hint:     { color: '#5a9a3a', fontFamily: 'monospace', fontSize: 12, textAlign: 'center' },
  grid:     { gap: 3 },
  gridRow:  { flexDirection: 'row', gap: 3 },
  tile: {
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.25)',
  },
  deadMark: { color: '#c04040', fontSize: 16, fontFamily: 'monospace' },

  backBtn: {
    margin: 20, marginTop: 8,
    backgroundColor: '#1a3a1a', borderRadius: 10,
    padding: 12, alignItems: 'center',
    borderWidth: 1, borderColor: '#2a5a2a',
  },
  backBtnText: { color: '#7ec850', fontFamily: 'monospace', fontSize: 14 },

  overlay:    { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  pickerCard: {
    backgroundColor: '#0f2206', borderRadius: 16, padding: 20,
    width: '100%', gap: 10,
    borderWidth: 2, borderColor: '#2a5a1a',
  },
  pickerTitle: { color: '#f5d76e', fontFamily: 'monospace', fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
  pickerSub:   { color: '#5a9a3a', fontFamily: 'monospace', fontSize: 12, textAlign: 'center' },
  cropRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#1a3a0a', borderRadius: 10,
    padding: 10,
  },
  cropSprite:        { width: 36, height: 36 },
  cropSpriteFallback:{ width: 36, height: 36, backgroundColor: '#2a5a1a', borderRadius: 6 },
  cropInfo:   { flex: 1, gap: 3 },
  cropName:   { color: '#e8f8d0', fontFamily: 'monospace', fontSize: 14, fontWeight: 'bold' },
  cropMeta:   { color: '#5a8a3a', fontFamily: 'monospace', fontSize: 11 },
  cancelBtn:  {
    backgroundColor: '#3a1a1a', borderRadius: 10, padding: 12, alignItems: 'center',
  },
  cancelBtnText: { color: '#e07070', fontFamily: 'monospace', fontSize: 14 },
});
