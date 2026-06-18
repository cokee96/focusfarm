export interface ProcessingRecipe {
  id: string;
  building: string;
  name: string;
  inputItems: { itemId: string; quantity: number }[];
  outputItem: { itemId: string; quantity: number };
  durationMs: number; // tiempo real (no sesión de enfoque)
  xpReward: number;
}

// Procesar ítems animales en la Quesería o el Telar da más valor que venderlos crudos.
// Ejemplo: 3 leche (3×40=120) → queso (200) = +80 de ganancia.
export const PROCESSING_RECIPES: ProcessingRecipe[] = [
  {
    id: 'make_cheese',
    building: 'dairy',
    name: 'Queso',
    inputItems: [{ itemId: 'milk', quantity: 3 }],
    outputItem: { itemId: 'cheese', quantity: 1 },
    durationMs: 30 * 60 * 1000,   // 30 min reales
    xpReward: 20,
  },
  {
    id: 'make_cheese_goat',
    building: 'dairy',
    name: 'Queso de Cabra',
    inputItems: [{ itemId: 'milk_goat', quantity: 3 }],
    outputItem: { itemId: 'cheese_goat', quantity: 1 },
    durationMs: 30 * 60 * 1000,
    xpReward: 20,
  },
  {
    id: 'make_cloth',
    building: 'loom',
    name: 'Tela',
    inputItems: [{ itemId: 'wool', quantity: 3 }],
    outputItem: { itemId: 'cloth', quantity: 1 },
    durationMs: 45 * 60 * 1000,   // 45 min reales
    xpReward: 20,
  },
];

export const RECIPES_BY_BUILDING: Record<string, ProcessingRecipe[]> = {};
for (const r of PROCESSING_RECIPES) {
  if (!RECIPES_BY_BUILDING[r.building]) RECIPES_BY_BUILDING[r.building] = [];
  RECIPES_BY_BUILDING[r.building].push(r);
}
