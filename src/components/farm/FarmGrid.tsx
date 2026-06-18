import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Dimensions } from 'react-native';
import { useFarmStore } from '../../store/farmStore';
import { TileComponent, TILE_SIZE } from './Tile';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface FarmGridProps {
  onTilePress: (row: number, col: number) => void;
  selectedTile?: { row: number; col: number } | null;
}

export function FarmGrid({ onTilePress, selectedTile }: FarmGridProps) {
  const tiles = useFarmStore(s => s.tiles);

  return (
    <ScrollView
      horizontal
      scrollEnabled={false}
      contentContainerStyle={styles.scrollContent}
    >
      <ScrollView
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
      >
        {tiles.map((row, rowIdx) => (
          <View key={rowIdx} style={styles.row}>
            {row.map((tile) => (
              <TileComponent
                key={tile.id}
                tile={tile}
                onPress={onTilePress}
                isSelected={
                  selectedTile?.row === tile.row &&
                  selectedTile?.col === tile.col
                }
              />
            ))}
          </View>
        ))}
      </ScrollView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  grid: {
    padding: 8,
  },
  row: {
    flexDirection: 'row',
  },
});
