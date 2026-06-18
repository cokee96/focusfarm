import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal, Image,
} from 'react-native';
import { Season } from '../../constants/crops';
import { SEASON_SPRITES } from '../../constants/sprites';

const SEASON_INFO: Record<Season, {
  color: string; name: string; accent: string; bg: string; crops: string;
}> = {
  spring: {
    color: '#a8d8a8', name: 'Primavera', accent: '#a8d8a8', bg: '#0f2a0f',
    crops: 'Trigo · Zanahoria · Patata · Fresa',
  },
  summer: {
    color: '#f5d76e', name: 'Verano', accent: '#f5d76e', bg: '#2a2a0a',
    crops: 'Tomate · Maiz · Girasol · Melon',
  },
  fall: {
    color: '#e09a50', name: 'Otono', accent: '#e09a50', bg: '#2a1a0a',
    crops: 'Remolacha · Calabaza · Uva · Manzana',
  },
  winter: {
    color: '#a8c8e8', name: 'Invierno', accent: '#a8c8e8', bg: '#0a1520',
    crops: 'Ajo · Repollo · Seta · Aceituna',
  },
};

interface Props {
  from: Season;
  to: Season;
  year: number;
  witheredCropNames: string[];
  onAcknowledge: () => void;
}

export function SeasonChangeModal({ to, year, witheredCropNames, onAcknowledge }: Props) {
  const info = SEASON_INFO[to];

  return (
    <Modal transparent animationType="fade" statusBarTranslucent>
      <View style={styles.overlay}>
        <View style={[styles.card, { backgroundColor: info.bg, borderColor: info.accent }]}>
          <Image source={SEASON_SPRITES[to]} style={styles.seasonIcon} resizeMode="contain" />
          <Text style={[styles.title, { color: info.accent }]}>Ha llegado el {info.name}!</Text>
          <Text style={styles.year}>{year}</Text>

          <Text style={styles.sectionLabel}>Cultivos de temporada</Text>
          <Text style={[styles.crops, { color: info.accent }]}>{info.crops}</Text>

          {witheredCropNames.length > 0 && (
            <View style={styles.witheredBox}>
              <Text style={styles.witheredTitle}>Cultivos marchitados</Text>
              <Text style={styles.witheredList}>{witheredCropNames.join(', ')}</Text>
              <Text style={styles.witheredHint}>Limpia los tiles para volver a plantar</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.btn, { borderColor: info.accent }]}
            onPress={onAcknowledge}
          >
            <Text style={[styles.btnText, { color: info.accent }]}>
              Empezar temporada!
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.88)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 28,
  },
  card: {
    width: '100%',
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    gap: 14,
    borderWidth: 2,
  },
  seasonIcon: { width: 72, height: 72, borderRadius: 36, opacity: 0.85 },
  title: { fontSize: 24, fontWeight: 'bold', fontFamily: 'monospace', textAlign: 'center' },
  year: { color: '#5a5a5a', fontSize: 13, fontFamily: 'monospace' },
  sectionLabel: { color: '#6a6a6a', fontSize: 12, fontFamily: 'monospace' },
  crops: { fontSize: 13, fontFamily: 'monospace', textAlign: 'center', lineHeight: 20 },
  witheredBox: {
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderRadius: 10,
    padding: 14,
    width: '100%',
    alignItems: 'center',
    gap: 4,
  },
  witheredTitle: { color: '#e09a50', fontSize: 13, fontWeight: 'bold', fontFamily: 'monospace' },
  witheredList: { color: '#b8a878', fontSize: 12, fontFamily: 'monospace', textAlign: 'center' },
  witheredHint: { color: '#6a5a3a', fontSize: 11, fontFamily: 'monospace' },
  btn: {
    marginTop: 4,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
    width: '100%',
    alignItems: 'center',
  },
  btnText: { fontSize: 16, fontWeight: 'bold', fontFamily: 'monospace' },
});
