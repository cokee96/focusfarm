import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal,
  ScrollView, Pressable, Image,
} from 'react-native';
import { useFarmStore } from '../../store/farmStore';
import { usePlayerStore } from '../../store/playerStore';
import { FocusActivity } from '../../store/focusStore';
import { getAvailableCrops } from '../../constants/crops';
import { formatDuration } from '../../utils/timeUtils';
import { CROP_SEQUENCE } from '../../constants/sprites';

const DURATION_OPTIONS = [
  { label: '15 min', ms: 15 * 60 * 1000 },
  { label: '30 min', ms: 30 * 60 * 1000 },
  { label: '45 min', ms: 45 * 60 * 1000 },
  { label: '1 hora', ms: 60 * 60 * 1000 },
  { label: '1.5 h',  ms: 90 * 60 * 1000 },
  { label: '2 horas', ms: 120 * 60 * 1000 },
  { label: 'Libre',  ms: 0 },
];

interface ActivityPickerProps {
  visible: boolean;
  onConfirm: (activity: FocusActivity, targetMs: number | null, row?: number, col?: number) => void;
  onCancel: () => void;
  selectedTile?: { row: number; col: number } | null;
}

export function ActivityPicker({ visible, onConfirm, onCancel, selectedTile }: ActivityPickerProps) {
  const season = useFarmStore(s => s.season);
  const level = usePlayerStore(s => s.level);
  const tiles = useFarmStore(s => s.tiles);

  const [tab, setTab] = useState<'farm' | 'mine' | 'forest' | 'river' | 'sea'>('farm');
  const [selectedCrop, setSelectedCrop] = useState<string | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<number>(30 * 60 * 1000);

  const availableCrops = getAvailableCrops(level, season);
  const selectedCropDef = selectedCrop ? availableCrops.find(c => c.id === selectedCrop) ?? null : null;

  const selectedTileData = selectedTile ? tiles[selectedTile.row][selectedTile.col] : null;
  const canPlant = selectedTileData?.type === 'dirt' && !selectedTileData?.crop;

  const handleConfirm = () => {
    if (tab === 'farm') {
      if (!selectedCrop || !selectedTile || !selectedCropDef) return;
      // La duración para cultivos siempre es la del propio cultivo, no la elección libre
      onConfirm(
        { type: 'crop', cropId: selectedCrop, targetRow: selectedTile.row, targetCol: selectedTile.col },
        selectedCropDef.sessionDurationMs,
      );
    } else {
      const targetMs = selectedDuration === 0 ? null : selectedDuration;
      onConfirm({ type: tab }, targetMs);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <Pressable style={styles.backdrop} onPress={onCancel}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <Text style={styles.title}>¿Qué hacemos hoy?</Text>

          {/* Tabs de actividad */}
          <View style={styles.tabs}>
            {(['farm', 'mine', 'forest', 'river', 'sea'] as const).map(t => (
              <TouchableOpacity
                key={t}
                style={[styles.tab, tab === t && styles.tabActive]}
                onPress={() => setTab(t)}
              >
                <Text style={[styles.tabLabel, tab === t && styles.tabLabelActive]}>
                  {t === 'farm' ? 'Granja' : t === 'mine' ? 'Mina' : t === 'forest' ? 'Bosque' : t === 'river' ? 'Rio' : 'Mar'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Selección de cultivo */}
            {tab === 'farm' && (
              <View>
                {!canPlant && (
                  <Text style={styles.hint}>
                    {selectedTile ? 'Selecciona un tile de tierra sin cultivo' : 'Primero selecciona un tile de tierra en la granja'}
                  </Text>
                )}
                <Text style={styles.sectionLabel}>Cultivos disponibles ({season})</Text>
                {availableCrops.map(crop => {
                  const stages = CROP_SEQUENCE[crop.id];
                  const sprite = stages ? stages[stages.length - 1] : null;
                  return (
                    <TouchableOpacity
                      key={crop.id}
                      style={[styles.cropRow, selectedCrop === crop.id && styles.cropRowSelected]}
                      onPress={() => setSelectedCrop(crop.id)}
                    >
                      {sprite
                        ? <Image source={sprite} style={styles.cropSprite} resizeMode="contain" />
                        : <View style={styles.cropSpriteFallback} />}
                      <View style={styles.cropInfo}>
                        <Text style={styles.cropName}>{crop.name}</Text>
                        <Text style={styles.cropMeta}>
                          {formatDuration(crop.sessionDurationMs)} · {crop.passiveIncomePerHour}/h
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {tab === 'mine' && (
              <Text style={styles.hint}>
                Iras a la mina a conseguir piedra, carbon, hierro y mas segun tu nivel. Cuanto mas tiempo, mas recursos.
              </Text>
            )}
            {tab === 'forest' && (
              <Text style={styles.hint}>
                Talaras arboles para conseguir madera. Cada 15 minutos de sesion = 1 tronco.
              </Text>
            )}
            {tab === 'river' && (
              <Text style={styles.hint}>
                Iras a pescar al rio. 1 pez base + 1 cada 30 min. +15 XP/pez.
              </Text>
            )}
            {tab === 'sea' && (
              <Text style={styles.hint}>
                Iras al mar. 2 peces base + 1 cada 20 min. Peces mas valiosos. +20 XP/pez.
              </Text>
            )}

            {/* Selección de duración — fija para cultivos, libre para el resto */}
            <Text style={styles.sectionLabel}>Duración de sesión</Text>
            {tab === 'farm' ? (
              <View style={styles.cropDurationBox}>
                <Text style={styles.cropDurationIcon}>·</Text>
                <Text style={styles.cropDurationText}>
                  {selectedCropDef
                    ? `${formatDuration(selectedCropDef.sessionDurationMs)} — requerido por ${selectedCropDef.name}`
                    : 'Selecciona un cultivo para ver la duración'}
                </Text>
              </View>
            ) : (
              <View style={styles.durationGrid}>
                {DURATION_OPTIONS.map(opt => (
                  <TouchableOpacity
                    key={opt.label}
                    style={[styles.durationBtn, selectedDuration === opt.ms && styles.durationBtnActive]}
                    onPress={() => setSelectedDuration(opt.ms)}
                  >
                    <Text style={[styles.durationLabel, selectedDuration === opt.ms && styles.durationLabelActive]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <Text style={styles.warning}>
              Si sales de la app durante la sesion, perderas todo el progreso.
            </Text>
          </ScrollView>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
              <Text style={styles.cancelText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.confirmBtn, (tab === 'farm' && (!selectedCrop || !canPlant)) && styles.confirmBtnDisabled]}
              onPress={handleConfirm}
              disabled={tab === 'farm' && (!selectedCrop || !canPlant)}
            >
              <Text style={styles.confirmText}>Empezar</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#1e3d0f',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '85%',
  },
  title: {
    color: '#f5d76e',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
    fontFamily: 'monospace',
  },
  tabs: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#0f2206',
    gap: 2,
  },
  tabActive: {
    backgroundColor: '#4a8a2a',
  },
  tabLabel: {
    color: '#7aaa5a',
    fontSize: 11,
    fontFamily: 'monospace',
  },
  tabLabelActive: {
    color: '#fff',
  },
  content: {
    maxHeight: 340,
  },
  sectionLabel: {
    color: '#a8d8a8',
    fontSize: 13,
    fontWeight: 'bold',
    marginTop: 12,
    marginBottom: 8,
    fontFamily: 'monospace',
  },
  hint: {
    color: '#a8d8a8',
    fontSize: 13,
    lineHeight: 20,
    marginVertical: 8,
  },
  cropRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#0f2206',
    borderRadius: 8,
    padding: 10,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  cropRowSelected: {
    borderColor: '#7ec850',
    backgroundColor: '#1a3a0a',
  },
  cropSprite: {
    width: 40,
    height: 40,
  },
  cropSpriteFallback: {
    width: 40,
    height: 40,
    backgroundColor: '#2a5a1a',
    borderRadius: 6,
  },
  cropInfo: {
    flex: 1,
    gap: 3,
  },
  cropName: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'monospace',
    fontWeight: 'bold',
  },
  cropMeta: {
    color: '#a8d8a8',
    fontSize: 11,
    fontFamily: 'monospace',
  },
  cropDurationBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f2206',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: '#4a8a2a',
  },
  cropDurationIcon: {
    fontSize: 18,
  },
  cropDurationText: {
    color: '#f5d76e',
    fontSize: 13,
    fontFamily: 'monospace',
    flex: 1,
  },
  durationGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  durationBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#0f2206',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  durationBtnActive: {
    borderColor: '#7ec850',
    backgroundColor: '#1a3a0a',
  },
  durationLabel: {
    color: '#a8d8a8',
    fontSize: 13,
    fontFamily: 'monospace',
  },
  durationLabelActive: {
    color: '#f5d76e',
  },
  warning: {
    color: '#e09a50',
    fontSize: 12,
    textAlign: 'center',
    marginVertical: 8,
    fontFamily: 'monospace',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  cancelBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    backgroundColor: '#0f2206',
    alignItems: 'center',
  },
  cancelText: {
    color: '#a8d8a8',
    fontSize: 15,
    fontFamily: 'monospace',
  },
  confirmBtn: {
    flex: 2,
    padding: 14,
    borderRadius: 10,
    backgroundColor: '#4a8a2a',
    alignItems: 'center',
  },
  confirmBtnDisabled: {
    opacity: 0.4,
  },
  confirmText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
});
