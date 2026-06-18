export type Season = 'spring' | 'summer' | 'fall' | 'winter';

export function getCurrentSeason(): Season {
  const month = new Date().getMonth(); // 0-11
  if (month >= 2 && month <= 4) return 'spring';  // Mar Abr May
  if (month >= 5 && month <= 7) return 'summer';  // Jun Jul Ago
  if (month >= 8 && month <= 10) return 'fall';   // Sep Oct Nov
  return 'winter';                                  // Dic Ene Feb
}

export interface CropDefinition {
  id: string;
  name: string;
  emoji: string;
  seasons: Season[];
  perennial: boolean;           // sobrevive al cambio de estación
  unlockLevel: number;
  sessionDurationMs: number;
  passiveIncomePerHour: number;
  winterMultiplier: number;     // multiplicador de ingresos en invierno (perennes)
  xpReward: number;
}

// 4 cultivos por estación × 4 estaciones = 16 + grape (perenne) = 17 total
// Duraciones: 15 / 30 / 45 / 60 min (escalonadas igual en todas las estaciones)
export const CROPS: Record<string, CropDefinition> = {

  // ── Primavera (Mar-May) ──────────────────────────────────────────────────────
  wheat: {
    id: 'wheat', name: 'Trigo', emoji: '🌾',
    seasons: ['spring'], perennial: false,
    unlockLevel: 1, sessionDurationMs: 15 * 60 * 1000,
    passiveIncomePerHour: 3, winterMultiplier: 0, xpReward: 8,
  },
  carrot: {
    id: 'carrot', name: 'Zanahoria', emoji: '🥕',
    seasons: ['spring'], perennial: false,
    unlockLevel: 3, sessionDurationMs: 30 * 60 * 1000,
    passiveIncomePerHour: 6, winterMultiplier: 0, xpReward: 15,
  },
  potato: {
    id: 'potato', name: 'Patata', emoji: '🥔',
    seasons: ['spring'], perennial: false,
    unlockLevel: 6, sessionDurationMs: 45 * 60 * 1000,
    passiveIncomePerHour: 10, winterMultiplier: 0, xpReward: 22,
  },
  strawberry: {
    id: 'strawberry', name: 'Fresa', emoji: '🍓',
    seasons: ['spring'], perennial: false,
    unlockLevel: 10, sessionDurationMs: 60 * 60 * 1000,
    passiveIncomePerHour: 16, winterMultiplier: 0, xpReward: 30,
  },

  // ── Verano (Jun-Ago) ─────────────────────────────────────────────────────────
  tomato: {
    id: 'tomato', name: 'Tomate', emoji: '🍅',
    seasons: ['summer'], perennial: false,
    unlockLevel: 1, sessionDurationMs: 15 * 60 * 1000,
    passiveIncomePerHour: 3, winterMultiplier: 0, xpReward: 8,
  },
  corn: {
    id: 'corn', name: 'Maíz', emoji: '🌽',
    seasons: ['summer'], perennial: false,
    unlockLevel: 3, sessionDurationMs: 30 * 60 * 1000,
    passiveIncomePerHour: 6, winterMultiplier: 0, xpReward: 15,
  },
  sunflower: {
    id: 'sunflower', name: 'Girasol', emoji: '🌻',
    seasons: ['summer'], perennial: false,
    unlockLevel: 6, sessionDurationMs: 45 * 60 * 1000,
    passiveIncomePerHour: 10, winterMultiplier: 0, xpReward: 22,
  },
  melon: {
    id: 'melon', name: 'Melón', emoji: '🍈',
    seasons: ['summer'], perennial: false,
    unlockLevel: 10, sessionDurationMs: 60 * 60 * 1000,
    passiveIncomePerHour: 16, winterMultiplier: 0, xpReward: 30,
  },

  // ── Otoño (Sep-Nov) ──────────────────────────────────────────────────────────
  beetroot: {
    id: 'beetroot', name: 'Remolacha', emoji: '🫚',
    seasons: ['fall'], perennial: false,
    unlockLevel: 1, sessionDurationMs: 15 * 60 * 1000,
    passiveIncomePerHour: 3, winterMultiplier: 0, xpReward: 8,
  },
  pumpkin: {
    id: 'pumpkin', name: 'Calabaza', emoji: '🎃',
    seasons: ['fall'], perennial: false,
    unlockLevel: 3, sessionDurationMs: 30 * 60 * 1000,
    passiveIncomePerHour: 6, winterMultiplier: 0, xpReward: 15,
  },
  grape: {
    id: 'grape', name: 'Uva', emoji: '🍇',
    seasons: ['fall'], perennial: true,
    unlockLevel: 6, sessionDurationMs: 45 * 60 * 1000,
    passiveIncomePerHour: 10, winterMultiplier: 0.5, xpReward: 22,
  },
  apple: {
    id: 'apple', name: 'Manzana', emoji: '🍎',
    seasons: ['fall'], perennial: false,
    unlockLevel: 10, sessionDurationMs: 60 * 60 * 1000,
    passiveIncomePerHour: 16, winterMultiplier: 0, xpReward: 30,
  },

  // ── Invierno (Dic-Feb) ───────────────────────────────────────────────────────
  garlic: {
    id: 'garlic', name: 'Ajo', emoji: '🧄',
    seasons: ['winter'], perennial: false,
    unlockLevel: 1, sessionDurationMs: 15 * 60 * 1000,
    passiveIncomePerHour: 3, winterMultiplier: 0, xpReward: 8,
  },
  cabbage: {
    id: 'cabbage', name: 'Repollo', emoji: '🥬',
    seasons: ['winter'], perennial: false,
    unlockLevel: 3, sessionDurationMs: 30 * 60 * 1000,
    passiveIncomePerHour: 6, winterMultiplier: 0, xpReward: 15,
  },
  mushroom: {
    id: 'mushroom', name: 'Seta', emoji: '🍄',
    seasons: ['winter'], perennial: false,
    unlockLevel: 6, sessionDurationMs: 45 * 60 * 1000,
    passiveIncomePerHour: 10, winterMultiplier: 0, xpReward: 22,
  },
  olive: {
    id: 'olive', name: 'Aceituna', emoji: '🫒',
    seasons: ['winter'], perennial: false,
    unlockLevel: 10, sessionDurationMs: 60 * 60 * 1000,
    passiveIncomePerHour: 16, winterMultiplier: 0, xpReward: 30,
  },
};

export function getCropStage(elapsedMs: number, totalMs: number): 0 | 1 | 2 | 3 | 4 {
  const p = Math.min(elapsedMs / totalMs, 1);
  if (p >= 1)    return 4;
  if (p >= 0.75) return 3;
  if (p >= 0.5)  return 2;
  if (p >= 0.25) return 1;
  return 0;
}

export function getAvailableCrops(playerLevel: number, season: Season): CropDefinition[] {
  return Object.values(CROPS).filter(
    c => c.unlockLevel <= playerLevel && (c.perennial || c.seasons.includes(season))
  );
}

export function calcPassiveIncome(
  crop: CropDefinition,
  season: Season,
  lastCollectedAt: number,
  now: number,
  streakMultiplier: number
): number {
  const MAX_ACCUMULATION_MS = 48 * 60 * 60 * 1000;
  const elapsedMs = Math.min(now - lastCollectedAt, MAX_ACCUMULATION_MS);
  const elapsedHours = elapsedMs / (60 * 60 * 1000);
  const isActive = crop.perennial || crop.seasons.includes(season);
  if (!isActive) return 0;
  const multiplier = season === 'winter' ? crop.winterMultiplier : 1;
  return Math.floor(crop.passiveIncomePerHour * elapsedHours * multiplier * streakMultiplier);
}
