import React, { useMemo, useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet,
  Pressable, TouchableOpacity, Modal,
  Animated, PanResponder, Image, useWindowDimensions,
} from 'react-native';
import { router } from 'expo-router';
import { useFarmStore, PlantedCrop, TileType } from '../../store/farmStore';
import { useBuildingsStore } from '../../store/buildingsStore';
import { useAnimalsStore, OwnedAnimal } from '../../store/animalsStore';
import { usePlayerStore } from '../../store/playerStore';
import { useFocusStore } from '../../store/focusStore';
import { useIdleWalker } from '../../hooks/useIdleWalker';
import { IdleCharacter } from './IdleCharacter';
import { BUILDINGS } from '../../constants/buildings';
import { ANIMALS } from '../../constants/animals';
import { CROPS } from '../../constants/crops';
import {
  T, MAP_COLS, MAP_ROWS,
  HOUSE_ROW, HOUSE_COL, HOUSE_ROWS, HOUSE_COLS,
  PATH_COL, CROP_ROW_START, CROP_ROWS, CROP_COLS,
  BUILDING_SPOTS, BuildingSpot, HOUSE_STYLES, HouseStyleId,
  HOUSE_UNLOCK_HINT, isHouseUnlocked,
} from '../../constants/farmLayout';
import { formatCoins } from '../../utils/timeUtils';
import { SpriteImage } from '../ui/SpriteImage';
import { PixelToast } from '../ui/PixelToast';
import { AnimatedAnimalSprite } from './AnimatedAnimalSprite';
import { AnimatedWaterTile } from './AnimatedWaterTile';
import {
  CROP_SEQUENCE,
  SPRITE_HOUSE, SPRITE_FARMHOUSE, SPRITE_COTTAGE, SPRITE_CABIN, SPRITE_MANOR, SPRITE_HACIENDA,
  BUILDING_SPRITES, ANIMAL_SPRITES, TILE_SPRITES, GRASS_TILES, ITEM_SPRITES,
} from '../../constants/sprites';

const MAP_W = MAP_COLS * T;
const MAP_H = MAP_ROWS * T;

// ─── Tile background colours ─────────────────────────────────────────────────
const C = {
  border:       '#1e380a',
  grass:        '#4a7a2a',
  grassLight:   '#567a30',
  dirt:         '#7a4a2a',
  path:         '#9a7a5a',
  river:        '#2a5a9a',
  riverLight:   '#3a6aaa',
  fence:        '#6a4a2a',
  buildingBg:   '#2a4a1a',
  yardBg:       '#3a5a2a',
  houseArea:    '#1a3a0a',
};

// Variación de color de hierba (fallback bajo sprite)
const GRASS_VARIANTS = ['#4a7a2a', '#527e30', '#426824', '#4e7c2c'];
function grassColor(row: number, col: number): string {
  return GRASS_VARIANTS[(row * 7 + col * 13) % GRASS_VARIANTS.length];
}
function grassTile(row: number, col: number): any {
  const h = (((row * 2053) ^ (col * 1949)) >>> 0);
  return GRASS_TILES[h % GRASS_TILES.length];
}

// ─── Props ────────────────────────────────────────────────────────────────────
interface Props {
  onCropTilePress: (row: number, col: number) => void;
  selectedTile: { row: number; col: number } | null;
}

export function FarmMapView({ onCropTilePress, selectedTile }: Props) {
  const tiles      = useFarmStore(s => s.tiles);
  const built      = useBuildingsStore(s => s.built);
  const animals    = useAnimalsStore(s => s.animals);
  const name          = usePlayerStore(s => s.name);
  const houseStyle    = usePlayerStore(s => s.houseStyle);
  const setHouseStyle = usePlayerStore(s => s.setHouseStyle);
  const appearance    = usePlayerStore(s => s.appearance);
  const playerLevel   = usePlayerStore(s => s.level);
  const playerSkills  = usePlayerStore(s => s.skills);
  const longestStreak = useFocusStore(s => s.longestStreak);

  const isSessionActive = useFocusStore(s => s.isActive);

  const { farmerPos, petPos, petDir, charState } = useIdleWalker(!isSessionActive);

  const [housePicker, setHousePicker] = useState(false);
  const [buildingModal, setBuildingModal] = useState<{ spot: BuildingSpot; animalList: OwnedAnimal[] } | null>(null);
  const [houseToast, setHouseToast] = useState<string | null>(null);

  // ── Pan + Pinch-to-zoom ───────────────────────────────────────────────────────
  const { width: screenW } = useWindowDimensions();
  const maxScale     = 2.0;
  const initialScale = screenW / MAP_W;
  const minScaleRef  = useRef(initialScale);

  const scaleAnim    = useRef(new Animated.Value(initialScale)).current;
  const offsetX      = useRef(new Animated.Value(0)).current;
  const offsetY      = useRef(new Animated.Value(0)).current;
  const currentScale = useRef(initialScale);
  const curOffset    = useRef({ x: 0, y: 0 });
  const containerSz  = useRef({ width: screenW, height: 600 });
  const pinchRef     = useRef({ dist: 0, scale: initialScale });
  const panStart     = useRef({ x: 0, y: 0 });

  function clampOffset(x: number, y: number, scale: number) {
    const { width: cW, height: cH } = containerSz.current;
    const sW = MAP_W * scale;
    const sH = MAP_H * scale;
    const nx = sW <= cW ? (cW - sW) / 2 : Math.min(0, Math.max(cW - sW, x));
    const ny = sH <= cH ? (cH - sH) / 2 : Math.min(0, Math.max(cH - sH, y));
    return { x: nx, y: ny };
  }

  function applyOffset(x: number, y: number, scale: number) {
    const c = clampOffset(x, y, scale);
    curOffset.current = c;
    offsetX.setValue(c.x);
    offsetY.setValue(c.y);
  }

  // Cuando rota la pantalla, recalcular minScale y re-clampear
  useEffect(() => {
    const newMin = screenW / MAP_W;
    minScaleRef.current = newMin;
    const newScale = Math.max(newMin, currentScale.current);
    if (newScale !== currentScale.current) {
      currentScale.current = newScale;
      scaleAnim.setValue(newScale);
    }
    applyOffset(curOffset.current.x, curOffset.current.y, newScale);
  }, [screenW]); // eslint-disable-line react-hooks/exhaustive-deps

  function touchDist(touches: any[]) {
    const dx = touches[0].pageX - touches[1].pageX;
    const dy = touches[0].pageY - touches[1].pageY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  const mapResponder = useRef(
    PanResponder.create({
      // No capturar taps — sólo actuar cuando hay movimiento o 2 dedos
      onStartShouldSetPanResponder:        () => false,
      onStartShouldSetPanResponderCapture: (e) => e.nativeEvent.touches.length >= 2,
      onMoveShouldSetPanResponder:         (_, gs) => Math.abs(gs.dx) > 3 || Math.abs(gs.dy) > 3,
      onMoveShouldSetPanResponderCapture:  (e) => e.nativeEvent.touches.length >= 2,

      onPanResponderGrant: (e, gs) => {
        if (e.nativeEvent.touches.length >= 2) {
          pinchRef.current = { dist: touchDist(e.nativeEvent.touches), scale: currentScale.current };
        } else {
          // gs ya acumula el delta desde el inicio del toque
          panStart.current = { x: curOffset.current.x - gs.dx, y: curOffset.current.y - gs.dy };
        }
      },

      onPanResponderMove: (e, gs) => {
        if (e.nativeEvent.touches.length >= 2) {
          const d     = touchDist(e.nativeEvent.touches);
          const scale = Math.min(maxScale, Math.max(minScaleRef.current, pinchRef.current.scale * d / pinchRef.current.dist));
          currentScale.current = scale;
          scaleAnim.setValue(scale);
          applyOffset(curOffset.current.x, curOffset.current.y, scale);
        } else {
          applyOffset(panStart.current.x + gs.dx, panStart.current.y + gs.dy, currentScale.current);
        }
      },
    })
  ).current;

  const HOUSE_SPRITE_MAP: Record<string, any> = {
    house:     SPRITE_HOUSE,
    farmhouse: SPRITE_FARMHOUSE,
    cottage:   SPRITE_COTTAGE,
    cabin:     SPRITE_CABIN,
    manor:     SPRITE_MANOR,
    hacienda:  SPRITE_HACIENDA,
  };
  const houseSprite = HOUSE_SPRITE_MAP[houseStyle] ?? SPRITE_HOUSE;

  // Pre-compute which cells are part of building / yard areas
  const buildingCellMap = useMemo(() => {
    const m: Record<string, string> = {};
    for (const s of BUILDING_SPOTS) {
      for (let r = s.row; r < s.row + s.rows; r++)
        for (let c = s.col; c < s.col + s.cols; c++)
          m[`${r},${c}`] = s.id;
    }
    return m;
  }, []);

  const yardCellMap = useMemo(() => {
    const m: Record<string, string> = {};
    for (const s of BUILDING_SPOTS) {
      if (!s.hasYard) continue;
      const yr = s.row + s.rows;
      for (let dr = 0; dr < 2; dr++)
        for (let c = s.col; c < s.col + s.cols; c++)
          m[`${yr + dr},${c}`] = s.id;
    }
    return m;
  }, []);

  // Animals grouped by building
  const animalsByBuilding = useMemo(() => {
    const m: Record<string, OwnedAnimal[]> = {};
    for (const a of animals) {
      const def = ANIMALS[a.animalId];
      if (!def) continue;
      const bld = def.requiredBuilding;
      if (!m[bld]) m[bld] = [];
      m[bld].push(a);
    }
    return m;
  }, [animals]);

  // ── Tile background ─────────────────────────────────────────────────────────
  function tileBg(row: number, col: number): string {
    // Top/bottom border rows
    if (row === 0 || row === MAP_ROWS - 1) return C.border;
    // River — color handled by AnimatedWaterTile
    if (row === MAP_ROWS - 2) return C.river;
    // Fence rows — grass underneath so the fence sprite sits on green
    if (row === MAP_ROWS - 3) return grassColor(row, col);
    // House area background
    if (row >= HOUSE_ROW && row < HOUSE_ROW + HOUSE_ROWS && col >= HOUSE_COL && col < HOUSE_COL + HOUSE_COLS)
      return C.houseArea;
    // Horizontal fence above crop area
    if (row === CROP_ROW_START - 1 && col !== PATH_COL) return grassColor(row, col);
    // Vertical path — hierba debajo, el path se renderiza como overlay
    if (col === PATH_COL) return grassColor(row, col);
    // Crop area
    if (row >= CROP_ROW_START && row < CROP_ROW_START + CROP_ROWS && col < CROP_COLS) {
      const tile = tiles[row - CROP_ROW_START]?.[col];
      return tile?.type === 'dirt' ? C.dirt : grassColor(row, col);
    }
    // Building area
    if (col > PATH_COL) {
      const key = `${row},${col}`;
      if (buildingCellMap[key]) return C.buildingBg;
      if (yardCellMap[key]) return C.yardBg;
    }
    return grassColor(row, col);
  }

  // ── Tile sprite source (base ground) ────────────────────────────────────────
  function tileSpriteSrc(row: number, col: number): any {
    if (row === 0 || row === MAP_ROWS - 1) return null;
    if (row === MAP_ROWS - 2) return null;
    if (row === MAP_ROWS - 3) return grassTile(row, col);
    if (col === PATH_COL) return grassTile(row, col);
    if (row >= CROP_ROW_START && row < CROP_ROW_START + CROP_ROWS && col < CROP_COLS) {
      const tile = tiles[row - CROP_ROW_START]?.[col];
      return tile?.type === 'dirt' ? TILE_SPRITES.dirt : grassTile(row, col);
    }
    return grassTile(row, col);
  }

  // ── Fence overlay (encima del césped) ────────────────────────────────────────
  function fenceSpriteSrc(row: number, col: number): any {
    if (row === MAP_ROWS - 3 && col !== PATH_COL) return TILE_SPRITES.fence_h;
    if (row === CROP_ROW_START - 1 && col !== PATH_COL) return TILE_SPRITES.fence_h;
    if (col === PATH_COL) {
      // No mostrar path sobre la casa ni sobre el río
      const inHouse = row >= HOUSE_ROW && row < HOUSE_ROW + HOUSE_ROWS &&
                      col >= HOUSE_COL && col < HOUSE_COL + HOUSE_COLS;
      const inRiver = row === MAP_ROWS - 2;
      if (!inHouse && !inRiver && row > 0 && row < MAP_ROWS - 1) return TILE_SPRITES.path;
    }
    return null;
  }

  // ── Tile decoration ──────────────────────────────────────────────────────────
  function tileDecoration(row: number, col: number): React.ReactNode {
    if (col === PATH_COL) return null;
    if (row === MAP_ROWS - 3) return null;
    if (row >= CROP_ROW_START && row < CROP_ROW_START + CROP_ROWS && col < CROP_COLS) {
      const tile = tiles[row - CROP_ROW_START]?.[col];
      if (tile?.crop) {
        const c = tile.crop;
        if (c.status === 'dead')     return <View style={styles.deadOverlay} />;
        if (c.status === 'withered') return <View style={styles.witheredOverlay} />;
        const seq = CROP_SEQUENCE[c.cropId];
        if (seq) {
          const src = seq[Math.min(c.stage, seq.length - 1)];
          return <SpriteImage source={src} size={T - 4} />;
        }
      }
    }
    return null;
  }

  function isCropCell(row: number, col: number) {
    return row >= CROP_ROW_START && row < CROP_ROW_START + CROP_ROWS
      && row !== MAP_ROWS - 3  // fila de verja inferior — no cultivable
      && col >= 0 && col < CROP_COLS;
  }

  function handleBuildingPress(spot: BuildingSpot) {
    const def = BUILDINGS[spot.id];
    if (!def) return;
    if (spot.id === 'greenhouse' && built[spot.id]) {
      router.push('/(tabs)/greenhouse');
      return;
    }
    const animalList = animalsByBuilding[spot.id] ?? [];
    setBuildingModal({ spot, animalList });
  }

  // ── Render ──────────────────────────────────────────────────────────────────
  const rows = Array.from({ length: MAP_ROWS }, (_, i) => i);
  const cols = Array.from({ length: MAP_COLS }, (_, i) => i);

  return (
    <>
      <View
        style={styles.mapContainer}
        onLayout={e => {
          const { width, height } = e.nativeEvent.layout;
          containerSz.current = { width, height };
          applyOffset(curOffset.current.x, curOffset.current.y, currentScale.current);
        }}
        {...mapResponder.panHandlers}
      >
        <Animated.View style={[styles.mapTranslate, { transform: [{ translateX: offsetX }, { translateY: offsetY }] }]}>
          <Animated.View style={{ width: MAP_W, height: MAP_H, transform: [{ scale: scaleAnim }], transformOrigin: 'top left' }}>

            {/* ── Background tile grid ── */}
            {rows.map(row => (
              <View key={row} style={styles.row}>
                {cols.map(col => {
                  const bg = tileBg(row, col);
                  const deco = tileDecoration(row, col);
                  const isCrop = isCropCell(row, col);
                  const cropRow = row - CROP_ROW_START;
                  const isSelected = isCrop && selectedTile?.row === cropRow && selectedTile?.col === col;

                  const isWater = row === MAP_ROWS - 2;
                  const spriteSrc = isWater ? null : tileSpriteSrc(row, col);
                  const fenceSrc = fenceSpriteSrc(row, col);
                  return (
                    <Pressable
                      key={col}
                      style={[styles.tile, { backgroundColor: bg }, isSelected && styles.tileSelected]}
                      onPress={isCrop ? () => onCropTilePress(cropRow, col) : undefined}
                    >
                      {isWater && <AnimatedWaterTile col={col} />}
                      {spriteSrc && (
                        <Image
                          source={spriteSrc}
                          style={{ position: 'absolute', width: T, height: T, top: 0, left: 0 }}
                          resizeMode="stretch"
                        />
                      )}
                      {fenceSrc && (
                        <Image
                          source={fenceSrc}
                          style={{ position: 'absolute', width: T, height: T, top: 0, left: 0 }}
                          resizeMode="stretch"
                        />
                      )}
                      {tileDecoration(row, col)}
                    </Pressable>
                  );
                })}
              </View>
            ))}

            {/* ── House overlay ── */}
            <TouchableOpacity
              style={[
                styles.houseOverlay,
                { left: HOUSE_COL * T, top: HOUSE_ROW * T, width: HOUSE_COLS * T, height: HOUSE_ROWS * T },
              ]}
              onPress={() => setHousePicker(true)}
              activeOpacity={0.85}
            >
              {houseSprite
                ? <SpriteImage source={houseSprite} size={HOUSE_ROWS * T - 22} />
                : <View style={styles.housePlaceholder} />}
              <Text style={styles.houseName} numberOfLines={1}>{name}</Text>
            </TouchableOpacity>

            {/* ── Building overlays ── */}
            {BUILDING_SPOTS.map(spot => {
              const def = BUILDINGS[spot.id];
              const isBuilt = !!built[spot.id];
              return (
                <TouchableOpacity
                  key={spot.id}
                  style={[
                    styles.buildingOverlay,
                    { left: spot.col * T, top: spot.row * T, width: spot.cols * T, height: spot.rows * T },
                    isBuilt ? styles.buildingBuilt : styles.buildingUnbuilt,
                  ]}
                  onPress={() => handleBuildingPress(spot)}
                  activeOpacity={0.8}
                >
                  {isBuilt ? (
                    <>
                      {BUILDING_SPRITES[spot.id]
                        ? <SpriteImage source={BUILDING_SPRITES[spot.id]} size={spot.rows * T - 18} />
                        : <View style={styles.buildingPlaceholder} />}
                      <Text style={styles.buildingName} numberOfLines={1}>{def?.name ?? spot.id}</Text>
                    </>
                  ) : (
                    <Text style={styles.buildingLockedName} numberOfLines={1}>{def?.name ?? '?'}</Text>
                  )}
                </TouchableOpacity>
              );
            })}

            {/* ── Idle character + pet ── */}
            {!isSessionActive && (
              <IdleCharacter
                farmerPos={farmerPos}
                charState={charState}
                petPos={petPos}
                petDir={petDir}
                gender={appearance.gender}
                outfit={appearance.outfit}
                petId={appearance.petId}
              />
            )}

            {/* ── Animal yard overlays ── */}
            {BUILDING_SPOTS.filter(s => s.hasYard && built[s.id]).map(spot => {
              const yardRow = spot.row + spot.rows;
              const list = animalsByBuilding[spot.id] ?? [];
              if (list.length === 0) return null;
              // Show unique animal emojis
              const shown = list.slice(0, 6);
              const extra = list.length - shown.length;
              return (
                <View
                  key={`yard-${spot.id}`}
                  style={[
                    styles.yardOverlay,
                    { left: spot.col * T, top: yardRow * T, width: spot.cols * T, height: 2 * T },
                  ]}
                >
                  <View style={[styles.yardAnimals, { width: spot.cols * T, height: 2 * T }]}>
                    {shown.map((a, i) => {
                      const sources = ANIMAL_SPRITES[a.animalId];
                      return sources
                        ? <AnimatedAnimalSprite
                            key={a.id}
                            sources={sources}
                            yardWidth={spot.cols * T}
                            yardHeight={2 * T}
                            size={T - 8}
                            delayMs={i * 400}
                          />
                        : null;
                    })}
                    {extra > 0 && <Text style={styles.yardExtra}>+{extra}</Text>}
                  </View>
                </View>
              );
            })}

          </Animated.View>
        </Animated.View>
      </View>

      {/* ── House style picker ── */}
      {housePicker && (
        <Modal transparent animationType="fade">
          <Pressable style={styles.pickerOverlay} onPress={() => setHousePicker(false)}>
            <Pressable style={styles.pickerCard} onPress={() => {}}>
              <Text style={styles.pickerTitle}>Personalizar casa</Text>
              <View style={styles.pickerGrid}>
                {HOUSE_STYLES.map(hs => {
                  const sprite   = HOUSE_SPRITE_MAP[hs.id] ?? SPRITE_HOUSE;
                  const unlocked = isHouseUnlocked(hs.id, playerLevel, playerSkills, longestStreak);
                  const hint     = HOUSE_UNLOCK_HINT[hs.id];
                  return (
                    <TouchableOpacity
                      key={hs.id}
                      style={[
                        styles.pickerOption,
                        houseStyle === hs.id && styles.pickerOptionActive,
                        !unlocked && styles.pickerOptionLocked,
                      ]}
                      onPress={() => {
                        if (!unlocked) {
                          setHouseToast(`Bloqueado: ${hint}`);
                          return;
                        }
                        setHouseStyle(hs.id);
                        setHousePicker(false);
                      }}
                    >
                      <SpriteImage source={sprite} size={48} style={!unlocked ? { opacity: 0.35 } : undefined} />
                      <Text style={[styles.pickerLabel, !unlocked && styles.pickerLabelLocked]}>{hs.label}</Text>
                      {!unlocked && hint && (
                        <Text style={styles.pickerLockHint}>{hint}</Text>
                      )}
                      {unlocked && houseStyle === hs.id && (
                        <Text style={styles.pickerCheckmark}>✓</Text>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </Pressable>
          </Pressable>
        </Modal>
      )}

      {/* ── Building info modal ── */}
      <PixelToast
        visible={!!houseToast}
        message={houseToast ?? ''}
        type="error"
        onDismiss={() => setHouseToast(null)}
      />

      {buildingModal && (() => {
        const { spot, animalList } = buildingModal;
        const def = BUILDINGS[spot.id];
        const isBuilt = !!built[spot.id];
        const buildingSprite = BUILDING_SPRITES[spot.id];

        // Group animals by type
        const animalGroups: Record<string, { count: number; pendingItems: number }> = {};
        const now = Date.now();
        for (const a of animalList) {
          const animalDef = ANIMALS[a.animalId];
          if (!animalDef) continue;
          if (!animalGroups[a.animalId]) animalGroups[a.animalId] = { count: 0, pendingItems: 0 };
          animalGroups[a.animalId].count++;
          const elapsed = Math.min(now - a.lastCollectedAt, 48 * 60 * 60 * 1000);
          animalGroups[a.animalId].pendingItems += Math.floor(elapsed / animalDef.productionIntervalMs);
        }
        const animalEntries = Object.entries(animalGroups);
        const isAnimalBuilding = ['chicken_coop', 'stable', 'pigsty'].includes(spot.id);

        return (
          <Modal transparent animationType="fade">
            <Pressable style={styles.pickerOverlay} onPress={() => setBuildingModal(null)}>
              <Pressable style={styles.buildingModalCard} onPress={() => {}}>

                {/* Header */}
                <View style={styles.buildingModalHeader}>
                  {buildingSprite
                    ? <SpriteImage source={buildingSprite} size={52} />
                    : <View style={styles.buildingPlaceholder} />}
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={styles.buildingModalTitle}>{def?.name ?? spot.id}</Text>
                    <Text style={styles.buildingModalStatus}>
                      {isBuilt ? 'Construido' : `Nv.${def?.unlockLevel} requerido`}
                    </Text>
                  </View>
                </View>

                {isBuilt ? (
                  isAnimalBuilding ? (
                    animalEntries.length > 0 ? (
                      <View style={styles.buildingModalBody}>
                        {animalEntries.map(([animalId, { count, pendingItems }]) => {
                          const animalDef = ANIMALS[animalId];
                          const animalSprites = ANIMAL_SPRITES[animalId];
                          const itemSprite = animalDef ? ITEM_SPRITES[animalDef.productionItem] : null;
                          return (
                            <View key={animalId} style={styles.animalRow}>
                              {animalSprites?.south
                                ? <Image source={animalSprites.south} style={styles.animalRowSprite} resizeMode="contain" />
                                : <View style={styles.animalRowSpritePlaceholder} />}
                              <View style={{ flex: 1 }}>
                                <Text style={styles.animalRowName}>{animalDef?.name ?? animalId} x{count}</Text>
                                <Text style={styles.animalRowSub}>
                                  {animalDef?.productionIntervalMs
                                    ? `Produce cada ${animalDef.productionIntervalMs / 3600000}h`
                                    : ''}
                                </Text>
                              </View>
                              <View style={styles.animalRowPending}>
                                {itemSprite && <Image source={itemSprite} style={styles.animalRowItemSprite} resizeMode="contain" />}
                                <Text style={styles.animalRowCount}>
                                  {pendingItems > 0 ? `+${pendingItems}` : '—'}
                                </Text>
                              </View>
                            </View>
                          );
                        })}
                        <Text style={styles.buildingModalHint}>Recoge los recursos desde el HUD al abrir la app</Text>
                      </View>
                    ) : (
                      <View style={styles.buildingModalBody}>
                        <Text style={styles.buildingModalHint}>Sin animales todavia. Comprales en la Tienda.</Text>
                      </View>
                    )
                  ) : (
                    <View style={styles.buildingModalBody}>
                      <Text style={styles.buildingModalDesc}>{def?.unlocks}</Text>
                    </View>
                  )
                ) : (
                  <View style={styles.buildingModalBody}>
                    <Text style={styles.buildingModalDesc}>{def?.description}</Text>
                    <Text style={styles.buildingModalDesc}>Desbloquea: {def?.unlocks}</Text>
                    {def?.cost && (
                      <Text style={styles.buildingModalCost}>
                        {formatCoins(def.cost.coins)} monedas
                        {def.cost.wood ? ` · ${def.cost.wood} madera` : ''}
                        {def.cost.stone ? ` · ${def.cost.stone} piedra` : ''}
                      </Text>
                    )}
                    <TouchableOpacity style={styles.buildingModalBtn} onPress={() => { setBuildingModal(null); router.push('/(tabs)/shop'); }}>
                      <Text style={styles.buildingModalBtnText}>Ir a la tienda</Text>
                    </TouchableOpacity>
                  </View>
                )}

                <TouchableOpacity style={styles.buildingModalClose} onPress={() => setBuildingModal(null)}>
                  <Text style={styles.buildingModalCloseText}>Cerrar</Text>
                </TouchableOpacity>
              </Pressable>
            </Pressable>
          </Modal>
        );
      })()}
    </>
  );
}

const styles = StyleSheet.create({
  mapContainer: { flex: 1, overflow: 'hidden' },
  mapTranslate: { position: 'absolute' },
  row: { flexDirection: 'row' },
  tile: {
    width: T, height: T,
    justifyContent: 'center', alignItems: 'center',
    overflow: 'hidden',
  },
  tileSelected: { borderWidth: 2, borderColor: '#f5d76e' },
  deadOverlay: { position: 'absolute', width: T, height: T, backgroundColor: 'rgba(60,0,0,0.5)' },
  witheredOverlay: { position: 'absolute', width: T, height: T, backgroundColor: 'rgba(80,60,0,0.4)' },

  // House
  houseOverlay: {
    position: 'absolute',
    backgroundColor: 'transparent',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    padding: 4,
    overflow: 'hidden',
  },
  housePlaceholder: { width: 60, height: 60, backgroundColor: '#3a6a1a', borderRadius: 8 },
  houseName: { color: '#f5d76e', fontSize: 10, fontFamily: 'monospace', fontWeight: 'bold' },
  houseEdit: { position: 'absolute', top: 4, right: 6, fontSize: 12 },

  // Buildings
  buildingOverlay: {
    position: 'absolute',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    padding: 2,
  },
  buildingBuilt: {
    backgroundColor: 'transparent',
  },
  buildingUnbuilt: {
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  buildingPlaceholder: { width: 40, height: 40, backgroundColor: '#3a5a1a', borderRadius: 6 },
  buildingName: { color: '#a8d8a8', fontSize: 9, fontFamily: 'monospace', textAlign: 'center' },
  buildingLockedName: { color: '#5a6a4a', fontSize: 9, fontFamily: 'monospace', textAlign: 'center' },

  // Animal yards
  yardOverlay: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  yardAnimals: {
    position: 'relative',
    overflow: 'hidden',
  },
  yardAnimal: { fontSize: 22 },
  yardExtra: { color: '#a8d8a8', fontSize: 12, fontFamily: 'monospace', alignSelf: 'center' },

  // House picker modal
  pickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickerCard: {
    backgroundColor: '#1e3d0f',
    borderRadius: 20,
    padding: 24,
    gap: 16,
    borderWidth: 2,
    borderColor: '#4a8a2a',
    minWidth: 280,
  },
  pickerTitle: {
    color: '#f5d76e',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    textAlign: 'center',
  },
  pickerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
  pickerOption: {
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#0f2206',
    borderWidth: 1,
    borderColor: 'transparent',
    minWidth: 80,
    gap: 6,
  },
  pickerOptionActive: {
    borderColor: '#7ec850',
    backgroundColor: '#1a3a0a',
  },
  pickerOptionLocked: {
    borderColor: '#2a3a2a',
    backgroundColor: '#0c180c',
  },
  pickerLabel:       { color: '#a8d8a8', fontSize: 12, fontFamily: 'monospace' },
  pickerLabelLocked: { color: '#3a5a3a' },
  pickerLockHint:    { color: '#3a6a3a', fontSize: 9, fontFamily: 'monospace', textAlign: 'center', marginTop: 1 },
  pickerCheckmark:   { color: '#7ec850', fontSize: 14, fontFamily: 'monospace' },

  // Building info modal
  buildingModalCard: {
    backgroundColor: '#1a3010',
    borderRadius: 18,
    padding: 20,
    gap: 14,
    borderWidth: 2,
    borderColor: '#3a6a1a',
    minWidth: 280,
    maxWidth: 340,
  },
  buildingModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  buildingModalTitle: {
    color: '#f5d76e',
    fontSize: 17,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  buildingModalStatus: {
    color: '#7ec850',
    fontSize: 11,
    fontFamily: 'monospace',
  },
  buildingModalBody: {
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#2a4a1a',
    paddingTop: 10,
  },
  buildingModalDesc: {
    color: '#8ab870',
    fontSize: 12,
    fontFamily: 'monospace',
    lineHeight: 18,
  },
  buildingModalCost: {
    color: '#f5d76e',
    fontSize: 12,
    fontFamily: 'monospace',
    marginTop: 4,
  },
  buildingModalHint: {
    color: '#5a8a3a',
    fontSize: 11,
    fontFamily: 'monospace',
    textAlign: 'center',
    marginTop: 4,
  },
  buildingModalBtn: {
    backgroundColor: '#4a8a2a',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    marginTop: 6,
  },
  buildingModalBtnText: {
    color: '#fff',
    fontSize: 13,
    fontFamily: 'monospace',
    fontWeight: 'bold',
  },
  buildingModalClose: {
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    backgroundColor: '#0f2206',
  },
  buildingModalCloseText: {
    color: '#5a8a3a',
    fontSize: 13,
    fontFamily: 'monospace',
  },
  animalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f2206',
    borderRadius: 10,
    padding: 10,
    gap: 10,
  },
  animalRowSprite: { width: 36, height: 36 },
  animalRowSpritePlaceholder: { width: 36, height: 36, backgroundColor: '#2a4a1a', borderRadius: 6 },
  animalRowName: { color: '#e8f8d0', fontSize: 13, fontFamily: 'monospace', fontWeight: 'bold' },
  animalRowSub: { color: '#5a8a3a', fontSize: 10, fontFamily: 'monospace' },
  animalRowPending: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  animalRowItemSprite: { width: 20, height: 20 },
  animalRowCount: { color: '#f5d76e', fontSize: 14, fontFamily: 'monospace', fontWeight: 'bold' },
});
