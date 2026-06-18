import React from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';
import { Tile as TileData } from '../../store/farmStore';

const TILE_SIZE = 48;

const TILE_COLORS: Record<string, string> = {
  grass: '#5a8a2a',
  dirt:  '#8b5e3c',
  water: '#3a7abf',
  path:  '#b8975a',
};

const CROP_COLOR: Record<string, string> = {
  wheat:      '#c8b850',
  carrot:     '#e07830',
  potato:     '#a87840',
  strawberry: '#d83050',
  tomato:     '#e03020',
  corn:       '#e0c030',
  melon:      '#60a840',
  sunflower:  '#f0c020',
  pumpkin:    '#e07820',
  grape:      '#8050b0',
  beetroot:   '#c02060',
};

interface TileProps {
  tile: TileData;
  onPress: (row: number, col: number) => void;
  isSelected?: boolean;
}

export function TileComponent({ tile, onPress, isSelected }: TileProps) {
  const { crop } = tile;

  const getCropDisplay = () => {
    if (!crop) return null;
    if (crop.status === 'dead') {
      return <View style={[styles.cropDot, { backgroundColor: '#3c0000' }]} />;
    }
    if (crop.status === 'withered') {
      return <View style={[styles.cropDot, { backgroundColor: '#504020' }]} />;
    }
    const color = CROP_COLOR[crop.cropId] ?? '#7ec850';
    const opacity = crop.status === 'established' ? 1 : 0.5 + crop.stage * 0.12;
    return <View style={[styles.cropDot, { backgroundColor: color, opacity }]} />;
  };

  return (
    <TouchableOpacity
      style={[
        styles.tile,
        { backgroundColor: TILE_COLORS[tile.type] },
        isSelected && styles.selected,
        (crop?.status === 'dead' || crop?.status === 'withered') && styles.deadTile,
      ]}
      onPress={() => onPress(tile.row, tile.col)}
      activeOpacity={0.7}
    >
      {getCropDisplay()}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: TILE_SIZE,
    height: TILE_SIZE,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selected: {
    borderColor: '#f5d76e',
    borderWidth: 2,
  },
  deadTile: {
    opacity: 0.6,
  },
  cropDot: {
    width: 24,
    height: 24,
    borderRadius: 4,
  },
});

export { TILE_SIZE };
