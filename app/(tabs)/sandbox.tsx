import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Image,
} from 'react-native';
import { useInventoryStore } from '../../src/store/inventoryStore';
import { usePlayerStore } from '../../src/store/playerStore';
import { useFarmStore } from '../../src/store/farmStore';
import { useAnimalsStore } from '../../src/store/animalsStore';
import { useFocusStore } from '../../src/store/focusStore';
import { useBuildingsStore } from '../../src/store/buildingsStore';
import {
  ITEM_SPRITES, BUILDING_SPRITES, ANIMAL_SPRITES, FISH_SPRITES,
  TILE_SPRITES, MINE_SPRITES, SEASON_SPRITES,
} from '../../src/constants/sprites';
import { resolveFishingSession } from '../../src/engine/fishEngine';
import { resolveSeaSession } from '../../src/engine/seaEngine';
import { calcMineDrops, applyResourceRewards, calcWoodFromSession } from '../../src/engine/resourceEngine';
import { CROPS } from '../../src/constants/crops';
import { Season } from '../../src/constants/crops';

const MIN_15 = 15 * 60 * 1000;
const MIN_30 = 30 * 60 * 1000;
const MIN_60 = 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;

function Btn({ label, color = '#2d5a1b', onPress }: { label: string; color?: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={[styles.btn, { backgroundColor: color }]} onPress={onPress}>
      <Text style={styles.btnText}>{label}</Text>
    </TouchableOpacity>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

export default function SandboxScreen() {
  const addCoins   = useInventoryStore(s => s.addCoins);
  const addItem    = useInventoryStore(s => s.addItem);
  const coins      = useInventoryStore(s => s.coins);
  const items      = useInventoryStore(s => s.items);
  const addXp      = usePlayerStore(s => s.addXp);
  const level      = usePlayerStore(s => s.level);
  const xp         = usePlayerStore(s => s.xp);
  const tiles      = useFarmStore(s => s.tiles);
  const season     = useFarmStore(s => s.season);
  const day        = useFarmStore(s => s.day);
  const tillTile   = useFarmStore(s => s.tillTile);
  const plantCrop  = useFarmStore(s => s.plantCrop);
  const clearCrop  = useFarmStore(s => s.clearCrop);
  const streak     = useFocusStore(s => s.currentStreak);

  const [lastLog, setLastLog] = useState('');
  function log(msg: string) { setLastLog(msg); }

  // ── Recursos ──────────────────────────────────────────────────────────────
  function addAllItems() {
    addCoins(5000);
    addItem('wood',        50); addItem('stone',      50);
    addItem('coal',        30); addItem('iron',        30);
    addItem('copper',      20); addItem('gold',        10);
    addItem('gem',          5); addItem('crystal',      3);
    addItem('egg',         20); addItem('egg_duck',    10);
    addItem('milk',        20); addItem('milk_goat',   20);
    addItem('wool',        20); addItem('truffle',      5);
    addItem('cheese',      10); addItem('cheese_goat', 10);
    addItem('cloth',       10);
    log('+5000 monedas y todos los recursos');
  }

  // ── Simular tiempo transcurrido ───────────────────────────────────────────
  function simTimeElapsed(hours: number) {
    const offset = hours * HOUR_MS;
    // Animalicos: retrasar lastCollectedAt para que produzcan al recoger
    useAnimalsStore.setState(state => ({
      animals: state.animals.map(a => ({
        ...a,
        lastCollectedAt: a.lastCollectedAt - offset,
      })),
    }));
    // Cultivos establecidos: retrasar lastCollectedAt para que generen monedas
    useFarmStore.setState(state => ({
      tiles: state.tiles.map(row => row.map(tile => {
        if (!tile.crop || tile.crop.status !== 'established') return tile;
        return {
          ...tile,
          crop: {
            ...tile.crop,
            lastCollectedAt: tile.crop.lastCollectedAt
              ? tile.crop.lastCollectedAt - offset
              : Date.now() - offset,
          },
        };
      })),
    }));
    log(`Simuladas ${hours}h transcurridas — recoge al abrir de nuevo`);
  }

  // ── Cambio de estación ────────────────────────────────────────────────────
  function forceSeasonChange() {
    // Avanzar días hasta completar la estación (máx 28 días)
    const store = useFarmStore.getState();
    const current = store.season;
    let attempts = 0;
    while (useFarmStore.getState().season === current && attempts < 30) {
      useFarmStore.getState().advanceDay();
      attempts++;
    }
    const next = useFarmStore.getState().season;
    log(`Estacion: ${current} → ${next} (${attempts} dias)`);
  }

  function setSeasonDirect(s: Season) {
    const seasons: Season[] = ['spring', 'summer', 'fall', 'winter'];
    const store = useFarmStore.getState();
    // Construir withered crops for the new season
    const witheredCropNames: string[] = [];
    const tiles = store.tiles.map(row => row.map(tile => {
      if (!tile.crop) return tile;
      const def = CROPS[tile.crop.cropId];
      if (def && !def.perennial && !def.seasons.includes(s)) {
        witheredCropNames.push(def.name);
        return { ...tile, crop: { ...tile.crop, status: 'dead' as const } };
      }
      return tile;
    }));
    const nextYear = s === 'spring' && seasons.indexOf(store.season) === 3
      ? store.year + 1 : store.year;
    useFarmStore.setState({
      season: s,
      tiles,
      pendingSeasonChange: {
        from: store.season,
        to: s,
        year: nextYear,
        witheredCropNames,
      },
    });
    log(`Estacion forzada: ${s}`);
  }

  // ── Sesiones simuladas ────────────────────────────────────────────────────
  function simSession(ms: number, type: 'river' | 'sea' | 'mine' | 'forest') {
    if (type === 'river') {
      const { catches, totalCoins } = resolveFishingSession(ms);
      log(`Rio ${ms/MIN_15*15}min: ${catches.length} peces, ${totalCoins}m`);
    } else if (type === 'sea') {
      const { catches, totalCoins } = resolveSeaSession(ms);
      log(`Mar ${ms/MIN_15*15}min: ${catches.length} peces, ${totalCoins}m`);
    } else if (type === 'mine') {
      const depth = level >= 20 ? 30 : level >= 15 ? 20 : level >= 10 ? 15 : level >= 5 ? 10 : 5;
      const drops = calcMineDrops(ms, depth);
      applyResourceRewards(drops);
      const s = Object.entries(drops).map(([k, v]) => `${k}x${v}`).join(', ') || 'nada';
      log(`Mina ${ms/MIN_15*15}min (nv${level}): ${s}`);
    } else {
      const wood = calcWoodFromSession(ms);
      addItem('wood', wood);
      log(`Bosque ${ms/MIN_15*15}min: +${wood} madera`);
    }
  }

  // ── Granja ────────────────────────────────────────────────────────────────
  function fillCrops() {
    const cropIds = Object.keys(CROPS);
    let planted = 0;
    for (let r = 0; r < tiles.length; r++) {
      for (let c = 0; c < tiles[r].length; c++) {
        if (planted >= cropIds.length) break;
        if (tiles[r][c].crop) continue;
        if (tiles[r][c].type === 'grass') tillTile(r, c);
        const fresh = useFarmStore.getState().tiles[r][c];
        if (fresh.type === 'dirt' && !fresh.crop) {
          const cropId = cropIds[planted % cropIds.length];
          plantCrop(r, c, cropId, MIN_60);
          useFarmStore.getState().establishCrop(r, c);
          planted++;
        }
      }
    }
    log(`${planted} parcelas establecidas`);
  }

  function clearAll() {
    let count = 0;
    for (let r = 0; r < tiles.length; r++)
      for (let c = 0; c < tiles[r].length; c++)
        if (tiles[r][c].crop) { clearCrop(r, c); count++; }
    log(`${count} parcelas limpiadas`);
  }

  // ── Sprites ───────────────────────────────────────────────────────────────
  const SPRITE_GROUPS: { title: string; entries: { key: string; src: any }[] }[] = [
    { title: 'Items',      entries: Object.entries(ITEM_SPRITES).filter(([,v]) => v != null).map(([k,v]) => ({ key: k, src: v })) },
    { title: 'Edificios',  entries: Object.entries(BUILDING_SPRITES).filter(([,v]) => v != null).map(([k,v]) => ({ key: k, src: v })) },
    { title: 'Animales',   entries: Object.entries(ANIMAL_SPRITES).filter(([,v]) => v != null).map(([k,v]) => ({ key: k, src: (v as any).south })) },
    { title: 'Estaciones', entries: Object.entries(SEASON_SPRITES).filter(([,v]) => v != null).map(([k,v]) => ({ key: k, src: v })) },
    { title: 'Tiles',      entries: Object.entries(TILE_SPRITES).filter(([,v]) => v != null).map(([k,v]) => ({ key: k, src: v })) },
    { title: 'Mina',       entries: Object.entries(MINE_SPRITES).filter(([,v]) => v != null).map(([k,v]) => ({ key: k, src: v })) },
    { title: 'Peces',      entries: ['sardine','trout','salmon','shark','mackerel','coelacanth'].filter(k => FISH_SPRITES[k]).map(k => ({ key: k, src: FISH_SPRITES[k] })) },
  ];

  const SEASON_LABELS: Record<Season, string> = { spring:'Primavera', summer:'Verano', fall:'Otono', winter:'Invierno' };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Sandbox / Debug</Text>
      <Text style={styles.status}>
        {SEASON_LABELS[season as Season]} · Dia {day} · Nv.{level} · {xp} XP · {coins}m · Racha {streak}
      </Text>
      {lastLog ? <Text style={styles.log}>{lastLog}</Text> : null}

      <Section title="Tiempo transcurrido (animales + cultivos)">
        <Text style={styles.hint}>Retrocede timestamps para simular produccion acumulada</Text>
        <View style={styles.row}>
          <Btn label="+2h"  onPress={() => simTimeElapsed(2)}  color="#1a2a3a" />
          <Btn label="+8h"  onPress={() => simTimeElapsed(8)}  color="#1a2a3a" />
          <Btn label="+24h" onPress={() => simTimeElapsed(24)} color="#1a2a3a" />
          <Btn label="+48h" onPress={() => simTimeElapsed(48)} color="#0a1a2a" />
        </View>
      </Section>

      <Section title="Cambio de estacion">
        <Text style={styles.hint}>Forzar directamente o avanzar dias naturalmente</Text>
        <View style={styles.row}>
          <Btn label="Primavera" color="#1a4a1a" onPress={() => setSeasonDirect('spring')} />
          <Btn label="Verano"    color="#4a4a0a" onPress={() => setSeasonDirect('summer')} />
          <Btn label="Otono"     color="#4a2a0a" onPress={() => setSeasonDirect('fall')}   />
          <Btn label="Invierno"  color="#0a2a4a" onPress={() => setSeasonDirect('winter')} />
        </View>
        <View style={styles.row}>
          <Btn label="Avanzar estacion (28 dias)" color="#2a1a4a" onPress={forceSeasonChange} />
        </View>
      </Section>

      <Section title="Racha y nivel">
        <View style={styles.row}>
          <Btn label="Racha x0"  color="#3a1a0a" onPress={() => { useFocusStore.setState({ currentStreak: 0 }); log('Racha: 0'); }} />
          <Btn label="Racha x7"  color="#3a3a0a" onPress={() => { useFocusStore.setState({ currentStreak: 7 }); log('Racha: 7 (+50% ingresos)'); }} />
          <Btn label="Racha x30" color="#1a3a0a" onPress={() => { useFocusStore.setState({ currentStreak: 30 }); log('Racha: 30'); }} />
        </View>
        <View style={styles.row}>
          <Btn label="+100 XP"  onPress={() => { addXp(100);  log('+100 XP'); }} />
          <Btn label="+500 XP"  onPress={() => { addXp(500);  log('+500 XP'); }} />
          <Btn label="+2000 XP" onPress={() => { addXp(2000); log('+2000 XP'); }} color="#1a4a3a" />
        </View>
      </Section>

      <Section title="Recursos rapidos">
        <View style={styles.row}>
          <Btn label="+500m"   onPress={() => { addCoins(500); log('+500m'); }} />
          <Btn label="+5000m"  onPress={() => { addCoins(5000); log('+5000m'); }} color="#1a4a1a" />
          <Btn label="Todo"    onPress={addAllItems} color="#1a4a3a" />
        </View>
        <View style={styles.row}>
          <Btn label="+50 madera"  onPress={() => { addItem('wood', 50);   log('+50 madera'); }} />
          <Btn label="+50 piedra"  onPress={() => { addItem('stone', 50);  log('+50 piedra'); }} />
          <Btn label="+30 hierro"  onPress={() => { addItem('iron', 30);   log('+30 hierro'); }} />
        </View>
        <View style={styles.row}>
          <Btn label="+20 cobre"   onPress={() => { addItem('copper', 20); log('+20 cobre'); }} />
          <Btn label="+10 oro"     onPress={() => { addItem('gold', 10);   log('+10 oro'); }} />
          <Btn label="+5 gema"     onPress={() => { addItem('gem', 5);     log('+5 gemas'); }} />
          <Btn label="+3 cristal"  onPress={() => { addItem('crystal', 3); log('+3 cristal'); }} />
        </View>
        <View style={styles.row}>
          <Btn label="+20 huevos"  onPress={() => { addItem('egg', 20);       log('+20 huevos'); }} />
          <Btn label="+20 leche"   onPress={() => { addItem('milk', 20);      log('+20 leche'); }} />
          <Btn label="+20 lana"    onPress={() => { addItem('wool', 20);      log('+20 lana'); }} />
          <Btn label="+5 trufa"    onPress={() => { addItem('truffle', 5);    log('+5 trufas'); }} />
        </View>
        <View style={styles.row}>
          <Btn label="+10 queso"   onPress={() => { addItem('cheese', 10);      log('+10 queso'); }} />
          <Btn label="+10 q.cabra" onPress={() => { addItem('cheese_goat', 10); log('+10 q.cabra'); }} />
          <Btn label="+10 tela"    onPress={() => { addItem('cloth', 10);       log('+10 tela'); }} />
        </View>
      </Section>

      <Section title="Simular sesiones">
        <Text style={styles.hint}>Aplica recompensas al inventario directamente</Text>
        <View style={styles.row}>
          <Btn label="Rio 15m"    color="#1a3a5a" onPress={() => simSession(MIN_15, 'river')} />
          <Btn label="Rio 30m"    color="#1a3a5a" onPress={() => simSession(MIN_30, 'river')} />
          <Btn label="Rio 60m"    color="#1a3a5a" onPress={() => simSession(MIN_60, 'river')} />
        </View>
        <View style={styles.row}>
          <Btn label="Mar 15m"    color="#0a2a4a" onPress={() => simSession(MIN_15, 'sea')} />
          <Btn label="Mar 30m"    color="#0a2a4a" onPress={() => simSession(MIN_30, 'sea')} />
          <Btn label="Mar 60m"    color="#0a2a4a" onPress={() => simSession(MIN_60, 'sea')} />
        </View>
        <View style={styles.row}>
          <Btn label="Mina 15m"   color="#3a2a1a" onPress={() => simSession(MIN_15, 'mine')} />
          <Btn label="Mina 30m"   color="#3a2a1a" onPress={() => simSession(MIN_30, 'mine')} />
          <Btn label="Mina 60m"   color="#3a2a1a" onPress={() => simSession(MIN_60, 'mine')} />
        </View>
        <View style={styles.row}>
          <Btn label="Bosque 15m" color="#2a3a1a" onPress={() => simSession(MIN_15, 'forest')} />
          <Btn label="Bosque 30m" color="#2a3a1a" onPress={() => simSession(MIN_30, 'forest')} />
          <Btn label="Bosque 60m" color="#2a3a1a" onPress={() => simSession(MIN_60, 'forest')} />
        </View>
      </Section>

      <Section title="Granja">
        <View style={styles.row}>
          <Btn label="Plantar todo" onPress={fillCrops} />
          <Btn label="Limpiar todo" onPress={clearAll} color="#3a5a1a" />
        </View>
      </Section>

      {SPRITE_GROUPS.map(group => (
        <Section key={group.title} title={`Sprites: ${group.title}`}>
          <View style={styles.spriteGrid}>
            {group.entries.map(({ key, src }) => (
              <View key={key} style={styles.spriteCell}>
                <Image source={src} style={styles.spriteImg} resizeMode="contain" />
                <Text style={styles.spriteLabel}>{key}</Text>
              </View>
            ))}
          </View>
        </Section>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen:       { flex: 1, backgroundColor: '#0f2206' },
  content:      { padding: 16, paddingBottom: 80 },
  title:        { color: '#f5d76e', fontSize: 22, fontWeight: 'bold', fontFamily: 'monospace', marginBottom: 6 },
  status:       { color: '#a8d8a8', fontSize: 12, fontFamily: 'monospace', marginBottom: 4 },
  log:          { color: '#7ec850', fontSize: 12, fontFamily: 'monospace', marginBottom: 12, backgroundColor: '#1a3a0a', padding: 8, borderRadius: 8 },
  section:      { marginBottom: 20 },
  sectionTitle: { color: '#f5d76e', fontSize: 14, fontWeight: 'bold', fontFamily: 'monospace', marginBottom: 8 },
  hint:         { color: '#5a7a4a', fontSize: 11, fontFamily: 'monospace', marginBottom: 6 },
  row:          { flexDirection: 'row', gap: 8, marginBottom: 8, flexWrap: 'wrap' },
  btn:          { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: '#3a7a1a' },
  btnText:      { color: '#f5d76e', fontSize: 12, fontFamily: 'monospace', fontWeight: 'bold' },
  spriteGrid:   { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  spriteCell:   { alignItems: 'center', width: 60 },
  spriteImg:    { width: 48, height: 48 },
  spriteLabel:  { color: '#5a8a4a', fontSize: 9, fontFamily: 'monospace', textAlign: 'center', marginTop: 2 },
});
