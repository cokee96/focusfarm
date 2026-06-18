import { FishRarity } from './fish';

export interface SeaFishDefinition {
  id: string;
  name: string;
  emoji: string;
  rarity: FishRarity;
  unlockLevel: number;
  minSessionMs: number;
  baseValue: number;
  weight: number;
}

export const SEA_FISH: Record<string, SeaFishDefinition> = {
  mackerel:    { id: 'mackerel',    name: 'Caballa',        emoji: '🐟', rarity: 'common',    unlockLevel: 1,  minSessionMs: 10 * 60 * 1000, baseValue: 30,   weight: 50 },
  anchovy:     { id: 'anchovy',     name: 'Anchoa',         emoji: '🐟', rarity: 'common',    unlockLevel: 1,  minSessionMs: 10 * 60 * 1000, baseValue: 25,   weight: 45 },
  squid:       { id: 'squid',       name: 'Calamar',        emoji: '🦑', rarity: 'uncommon',  unlockLevel: 3,  minSessionMs: 20 * 60 * 1000, baseValue: 80,   weight: 25 },
  red_snapper: { id: 'red_snapper', name: 'Pargo Rojo',     emoji: '🐡', rarity: 'uncommon',  unlockLevel: 5,  minSessionMs: 25 * 60 * 1000, baseValue: 100,  weight: 20 },
  sea_bass:    { id: 'sea_bass',    name: 'Lubina de Mar',  emoji: '🐟', rarity: 'uncommon',  unlockLevel: 5,  minSessionMs: 25 * 60 * 1000, baseValue: 110,  weight: 18 },
  grouper:     { id: 'grouper',     name: 'Mero',           emoji: '🐠', rarity: 'rare',      unlockLevel: 8,  minSessionMs: 30 * 60 * 1000, baseValue: 200,  weight: 15 },
  sea_bream:   { id: 'sea_bream',   name: 'Dorada',         emoji: '🐡', rarity: 'rare',      unlockLevel: 8,  minSessionMs: 30 * 60 * 1000, baseValue: 220,  weight: 13 },
  bluefin:     { id: 'bluefin',     name: 'Atún Rojo',      emoji: '🐟', rarity: 'rare',      unlockLevel: 12, minSessionMs: 45 * 60 * 1000, baseValue: 350,  weight: 10 },
  swordfish:   { id: 'sea_sword',   name: 'Pez Vela',       emoji: '⚔️', rarity: 'epic',      unlockLevel: 15, minSessionMs: 50 * 60 * 1000, baseValue: 600,  weight: 7 },
  manta:       { id: 'manta',       name: 'Manta Raya',     emoji: '🦈', rarity: 'epic',      unlockLevel: 15, minSessionMs: 55 * 60 * 1000, baseValue: 700,  weight: 5 },
  whale_shark: { id: 'whale_shark', name: 'Tiburón Ballena',emoji: '🦈', rarity: 'epic',      unlockLevel: 18, minSessionMs: 60 * 60 * 1000, baseValue: 900,  weight: 4 },
  oarfish:     { id: 'oarfish',     name: 'Pez Remo',       emoji: '🐉', rarity: 'legendary', unlockLevel: 15, minSessionMs: 45 * 60 * 1000, baseValue: 1500, weight: 2 },
  coelacanth:  { id: 'coelacanth',  name: 'Celacanto',      emoji: '✨', rarity: 'legendary', unlockLevel: 20, minSessionMs: 60 * 60 * 1000, baseValue: 3000, weight: 1 },
};

export function rollSeaFish(playerLevel: number, elapsedMs: number): SeaFishDefinition | null {
  const eligible = Object.values(SEA_FISH).filter(
    f => f.unlockLevel <= playerLevel && elapsedMs >= f.minSessionMs
  );
  if (eligible.length === 0) return null;

  const total = eligible.reduce((s, f) => s + f.weight, 0);
  let rand = Math.random() * total;
  for (const fish of eligible) {
    rand -= fish.weight;
    if (rand <= 0) return fish;
  }
  return eligible[eligible.length - 1];
}

// Mar: siempre 1 más que río → 15min=2, 30min=4, 45min=6, 60min=8
export function seaFishCountFromSession(elapsedMs: number): number {
  if (elapsedMs < 10 * 60 * 1000) return 0;
  return Math.max(2, fishCountFromSession(elapsedMs) + 1);
}

function fishCountFromSession(elapsedMs: number): number {
  if (elapsedMs < 10 * 60 * 1000) return 0;
  return Math.max(1, 2 * Math.floor(elapsedMs / (15 * 60 * 1000)) - 1);
}
