import { CROPS, Season } from '../constants/crops';
import { useFarmStore } from '../store/farmStore';
import { useInventoryStore } from '../store/inventoryStore';
import { usePlayerStore } from '../store/playerStore';
import { useFocusStore } from '../store/focusStore';
import { feedbackPlant } from '../utils/feedback';
import { getFarmingMultiplier, getRanchingMultiplier } from '../constants/forge';

export function plantCrop(row: number, col: number, cropId: string, season: Season): boolean {
  const crop = CROPS[cropId];
  if (!crop) return false;
  if (!crop.perennial && !crop.seasons.includes(season)) return false;

  const { level } = usePlayerStore.getState();
  if (crop.unlockLevel > level) return false;

  useFarmStore.getState().plantCrop(row, col, cropId, crop.sessionDurationMs);
  usePlayerStore.getState().incrementMissionProgress('plant_3', 1);
  feedbackPlant();
  return true;
}

// Llamado al completar una sesión de cultivo — el tile queda establecido y empieza a producir
export function establishCrop(row: number, col: number): number {
  const tile = useFarmStore.getState().tiles[row]?.[col];
  if (!tile?.crop || tile.crop.status !== 'growing') return 0;

  const def = CROPS[tile.crop.cropId];
  useFarmStore.getState().establishCrop(row, col);
  usePlayerStore.getState().addXp(def?.xpReward ?? 0);
  usePlayerStore.getState().incrementMissionProgress('harvest_5', 1);
  usePlayerStore.getState().incrementSkill('farming');
  return def?.xpReward ?? 0;
}

// Llamado al abrir la app — recoge ingresos pasivos acumulados de toda la granja
export function collectFarmIncome(): number {
  const streak = useFocusStore.getState().currentStreak;
  const { toolUpgrades } = usePlayerStore.getState();
  const streakMult  = streak >= 7 ? 1.5 : 1;
  const farmingMult = getFarmingMultiplier(toolUpgrades?.farming ?? 0);
  const earned = useFarmStore.getState().collectPassiveIncome(streakMult * farmingMult);
  if (earned > 0) useInventoryStore.getState().addCoins(earned);
  return earned;
}

// Llamado al abrir la app — recoge ítems producidos por animales.
// Devuelve un mapa { itemId → cantidad } para mostrarlo en el WelcomeBack.
export function collectAnimalItems(streakMultiplier: number): Record<string, number> {
  const { useAnimalsStore } = require('../store/animalsStore');
  const { toolUpgrades } = usePlayerStore.getState();
  const ranchingMult = getRanchingMultiplier(toolUpgrades.ranching);
  return useAnimalsStore.getState().collectAnimalItems(streakMultiplier * ranchingMult);
}

export function killActiveCrop(row: number, col: number): void {
  useFarmStore.getState().killCrop(row, col);
}

// ── Invernadero ────────────────────────────────────────────────────────────────
export function plantGreenhouseCrop(row: number, col: number, cropId: string): boolean {
  const crop = CROPS[cropId];
  if (!crop) return false;
  const { level } = usePlayerStore.getState();
  if (crop.unlockLevel > level) return false;
  useFarmStore.getState().plantGreenhouseCrop(row, col, cropId, crop.sessionDurationMs);
  feedbackPlant();
  return true;
}

export function establishGreenhouseCrop(row: number, col: number): void {
  const tile = useFarmStore.getState().greenhouseTiles[row]?.[col];
  if (!tile?.crop || tile.crop.status !== 'growing') return;
  const def = CROPS[tile.crop.cropId];
  useFarmStore.getState().establishGreenhouseCrop(row, col);
  usePlayerStore.getState().addXp(def?.xpReward ?? 0);
  usePlayerStore.getState().incrementMissionProgress('harvest_5', 1);
  usePlayerStore.getState().incrementSkill('farming');
}

export function killActiveGreenhouseCrop(row: number, col: number): void {
  useFarmStore.getState().killGreenhouseCrop(row, col);
}

export function collectGreenhouseIncome(): number {
  const streak    = useFocusStore.getState().currentStreak;
  const { toolUpgrades } = usePlayerStore.getState();
  const streakMult  = streak >= 7 ? 1.5 : 1;
  const farmingMult = getFarmingMultiplier(toolUpgrades?.farming ?? 0);
  const earned = useFarmStore.getState().collectGreenhouseIncome(streakMult * farmingMult);
  if (earned > 0) useInventoryStore.getState().addCoins(earned);
  return earned;
}
