export type FishRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export interface FishDefinition {
  id: string;
  name: string;
  emoji: string;
  rarity: FishRarity;
  unlockLevel: number;
  minSessionMs: number;   // sesión mínima para que pueda aparecer
  baseValue: number;      // monedas directas al pescarlo
  weight: number;         // probabilidad relativa (mayor = más frecuente)
}

// Peso total por rareza: common 50, uncommon 25, rare 15, epic 8, legendary 2
export const FISH: Record<string, FishDefinition> = {
  // Río: menos peces por sesión que el mar, pero mayor valor por pez
  bream:       { id: 'bream',       name: 'Brema',         emoji: '🐟', rarity: 'common',    unlockLevel: 1,  minSessionMs: 10 * 60 * 1000, baseValue: 35,   weight: 50 },
  carp:        { id: 'carp',        name: 'Carpa',         emoji: '🐠', rarity: 'common',    unlockLevel: 1,  minSessionMs: 10 * 60 * 1000, baseValue: 40,   weight: 45 },
  trout:       { id: 'trout',       name: 'Trucha',        emoji: '🐡', rarity: 'uncommon',  unlockLevel: 3,  minSessionMs: 20 * 60 * 1000, baseValue: 90,   weight: 25 },
  catfish:     { id: 'catfish',     name: 'Siluro',        emoji: '🦈', rarity: 'uncommon',  unlockLevel: 3,  minSessionMs: 20 * 60 * 1000, baseValue: 100,  weight: 22 },
  bass:        { id: 'bass',        name: 'Lubina',        emoji: '🐟', rarity: 'uncommon',  unlockLevel: 5,  minSessionMs: 25 * 60 * 1000, baseValue: 120,  weight: 20 },
  salmon:      { id: 'salmon',      name: 'Salmon',        emoji: '🐟', rarity: 'rare',      unlockLevel: 5,  minSessionMs: 30 * 60 * 1000, baseValue: 200,  weight: 15 },
  pike:        { id: 'pike',        name: 'Lucio',         emoji: '🐡', rarity: 'rare',      unlockLevel: 8,  minSessionMs: 35 * 60 * 1000, baseValue: 250,  weight: 12 },
  tuna:        { id: 'tuna',        name: 'Atun',          emoji: '🐟', rarity: 'rare',      unlockLevel: 10, minSessionMs: 40 * 60 * 1000, baseValue: 300,  weight: 10 },
  swordfish:   { id: 'swordfish',   name: 'Pez Espada',    emoji: '🗡️', rarity: 'epic',      unlockLevel: 12, minSessionMs: 45 * 60 * 1000, baseValue: 600,  weight: 8 },
  octopus:     { id: 'octopus',     name: 'Pulpo',         emoji: '🐙', rarity: 'epic',      unlockLevel: 12, minSessionMs: 45 * 60 * 1000, baseValue: 700,  weight: 6 },
  shark:       { id: 'shark',       name: 'Tiburon',       emoji: '🦈', rarity: 'epic',      unlockLevel: 15, minSessionMs: 60 * 60 * 1000, baseValue: 800,  weight: 5 },
  golden_fish: { id: 'golden_fish', name: 'Pez Dorado',    emoji: '✨', rarity: 'legendary', unlockLevel: 10, minSessionMs: 30 * 60 * 1000, baseValue: 1500, weight: 2 },
  dragon_fish: { id: 'dragon_fish', name: 'Pez Dragon',    emoji: '🐉', rarity: 'legendary', unlockLevel: 20, minSessionMs: 60 * 60 * 1000, baseValue: 3000, weight: 1 },
};

export const RARITY_COLOR: Record<FishRarity, string> = {
  common:    '#a8d8a8',
  uncommon:  '#7ec850',
  rare:      '#5b9cf6',
  epic:      '#c084fc',
  legendary: '#f5d76e',
};

// Calcula qué pez se pesca dados el nivel, la sesión completada y un RNG
export function rollFish(playerLevel: number, elapsedMs: number): FishDefinition | null {
  const eligible = Object.values(FISH).filter(
    f => f.unlockLevel <= playerLevel && elapsedMs >= f.minSessionMs
  );
  if (eligible.length === 0) return null;

  const totalWeight = eligible.reduce((s, f) => s + f.weight, 0);
  let rand = Math.random() * totalWeight;
  for (const fish of eligible) {
    rand -= fish.weight;
    if (rand <= 0) return fish;
  }
  return eligible[eligible.length - 1];
}

// Progresión acelerada: 15min=1, 30min=3, 45min=5, 60min=7 (mínimo 1 si >=10min)
export function fishCountFromSession(elapsedMs: number): number {
  if (elapsedMs < 10 * 60 * 1000) return 0;
  return Math.max(1, 2 * Math.floor(elapsedMs / (15 * 60 * 1000)) - 1);
}
