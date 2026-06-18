export interface AnimalDefinition {
  id: string;
  name: string;
  emoji: string;
  requiredBuilding: string;
  unlockLevel: number;
  cost: number;              // monedas
  productionItem: string;    // id del ítem que produce
  productionIntervalMs: number; // tiempo real entre producciones
  catalogId: string;
}

// Cada animal produce un ítem físico cada X horas reales.
// El ítem se puede vender crudo en el mercado, o refinar en un edificio (más valor).
export const ANIMALS: Record<string, AnimalDefinition> = {
  chicken: {
    id: 'chicken', name: 'Gallina', emoji: '🐔',
    requiredBuilding: 'chicken_coop', unlockLevel: 5, cost: 500,
    productionItem: 'egg',      productionIntervalMs: 2 * 60 * 60 * 1000, // 1 huevo / 2h
    catalogId: 'chicken',
  },
  duck: {
    id: 'duck', name: 'Pato', emoji: '🦆',
    requiredBuilding: 'chicken_coop', unlockLevel: 5, cost: 800,
    productionItem: 'egg_duck', productionIntervalMs: 3 * 60 * 60 * 1000, // 1 huevo pato / 3h
    catalogId: 'duck',
  },
  cow: {
    id: 'cow', name: 'Vaca', emoji: '🐄',
    requiredBuilding: 'stable', unlockLevel: 8, cost: 1500,
    productionItem: 'milk',     productionIntervalMs: 4 * 60 * 60 * 1000, // 1 leche / 4h
    catalogId: 'cow',
  },
  goat: {
    id: 'goat', name: 'Cabra', emoji: '🐐',
    requiredBuilding: 'stable', unlockLevel: 8, cost: 1000,
    productionItem: 'milk_goat', productionIntervalMs: 3 * 60 * 60 * 1000, // 1 leche de cabra / 3h
    catalogId: 'goat',
  },
  sheep: {
    id: 'sheep', name: 'Oveja', emoji: '🐑',
    requiredBuilding: 'stable', unlockLevel: 8, cost: 1200,
    productionItem: 'wool',     productionIntervalMs: 4 * 60 * 60 * 1000, // 1 lana / 4h
    catalogId: 'sheep',
  },
  pig: {
    id: 'pig', name: 'Cerdo', emoji: '🐷',
    requiredBuilding: 'pigsty', unlockLevel: 12, cost: 900,
    productionItem: 'truffle',  productionIntervalMs: 6 * 60 * 60 * 1000, // 1 trufa / 6h
    catalogId: 'pig',
  },
};

export const MAX_ANIMALS_PER_TYPE = 5;
