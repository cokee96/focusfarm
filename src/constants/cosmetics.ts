export type CosmeticType = 'outfit' | 'pet';
export type UnlockCondition =
  | 'default'
  | { type: 'level'; value: number }
  | { type: 'chest' }
  | { type: 'mission'; id: string };

export interface Cosmetic {
  id: string;
  name: string;
  emoji: string;
  type: CosmeticType;
  gender?: 'male' | 'female';
  unlockedBy: UnlockCondition;
}

export const COSMETICS: Cosmetic[] = [
  // ── Outfits masculinos ──────────────────────────────────────────────────
  { id: 'outfit_m_overalls',  name: 'Peto azul',         emoji: '👕',  type: 'outfit', gender: 'male',   unlockedBy: 'default' },
  { id: 'outfit_m_wizard',   name: 'Mago estelar',       emoji: '🌟', type: 'outfit', gender: 'male',   unlockedBy: { type: 'chest' } },
  { id: 'outfit_m_worker',   name: 'Obrero',             emoji: '🔧', type: 'outfit', gender: 'male',   unlockedBy: { type: 'level', value: 8 } },
  { id: 'outfit_m_red2',     name: 'Chaqueta roja',      emoji: '🎽', type: 'outfit', gender: 'male',   unlockedBy: { type: 'level', value: 15 } },

  // ── Outfits femeninos ───────────────────────────────────────────────────
  { id: 'outfit_f_dress',    name: 'Vestido verde',      emoji: '👗', type: 'outfit', gender: 'female', unlockedBy: 'default' },
  { id: 'outfit_f_summer',   name: 'Verano',             emoji: '☀️', type: 'outfit', gender: 'female', unlockedBy: { type: 'level', value: 3 } },
  { id: 'outfit_f_miner',    name: 'Minera',             emoji: '⛏️', type: 'outfit', gender: 'female', unlockedBy: { type: 'level', value: 8 } },
  { id: 'outfit_f_purple',   name: 'Túnica violeta',     emoji: '💜', type: 'outfit', gender: 'female', unlockedBy: { type: 'chest' } },

  // ── Mascotas ────────────────────────────────────────────────────────────
  { id: 'pet_none',        name: 'Sin mascota',    emoji: '',    type: 'pet', unlockedBy: 'default' },
  { id: 'pet_orange_cat',  name: 'Gato naranja',   emoji: '🐱',  type: 'pet', unlockedBy: 'default' },
  { id: 'pet_dog',         name: 'Perro dorado',   emoji: '🐶',  type: 'pet', unlockedBy: { type: 'level', value: 3 } },
{ id: 'pet_bunny',       name: 'Conejo blanco',  emoji: '🐰',  type: 'pet', unlockedBy: { type: 'mission', id: 'harvest_5' } },
];

export const DEFAULT_UNLOCKED = COSMETICS
  .filter(c => c.unlockedBy === 'default')
  .map(c => c.id);

export const PETS       = COSMETICS.filter(c => c.type === 'pet');
export const OUTFITS_M  = COSMETICS.filter(c => c.type === 'outfit' && c.gender === 'male');
export const OUTFITS_F  = COSMETICS.filter(c => c.type === 'outfit' && c.gender === 'female');

export function getDefaultOutfit(gender: 'male' | 'female'): string {
  return gender === 'male' ? 'outfit_m_overalls' : 'outfit_f_dress';
}
