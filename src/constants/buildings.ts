export interface BuildingDefinition {
  id: string;
  name: string;
  emoji: string;
  description: string;
  unlockLevel: number;
  cost: {
    coins: number;
    wood?: number;
    stone?: number;
    iron?: number;
    coal?: number;
  };
  unlocks: string;   // descripción de qué desbloquea
  unlocksAnimals?: string[];
}

export const BUILDINGS: Record<string, BuildingDefinition> = {
  chicken_coop: {
    id: 'chicken_coop', name: 'Gallinero', emoji: '🐔',
    description: 'Permite tener gallinas y patos.',
    unlockLevel: 5,
    cost: { coins: 500, wood: 50, stone: 20 },
    unlocks: 'Gallina, Pato',
    unlocksAnimals: ['chicken', 'duck'],
  },
  stable: {
    id: 'stable', name: 'Establo', emoji: '🐄',
    description: 'Permite tener vacas, cabras y ovejas.',
    unlockLevel: 8,
    cost: { coins: 1200, wood: 80, stone: 40, iron: 10 },
    unlocks: 'Vaca, Cabra, Oveja',
    unlocksAnimals: ['cow', 'goat', 'sheep'],
  },
  pigsty: {
    id: 'pigsty', name: 'Pocilga', emoji: '🐷',
    description: 'Permite tener cerdos.',
    unlockLevel: 12,
    cost: { coins: 800, wood: 60, stone: 30, iron: 5 },
    unlocks: 'Cerdo',
    unlocksAnimals: ['pig'],
  },
  forge: {
    id: 'forge', name: 'Herrería', emoji: '⚒️',
    description: 'Mejora tus herramientas de mina y tala.',
    unlockLevel: 10,
    cost: { coins: 1500, wood: 40, stone: 60, iron: 30 },
    unlocks: 'Herramientas mejoradas (+25% recursos)',
  },
  dairy: {
    id: 'dairy', name: 'Quesería', emoji: '🧀',
    description: 'Procesa leche en queso (más valioso).',
    unlockLevel: 10,
    cost: { coins: 1000, wood: 50, stone: 30, iron: 20 },
    unlocks: 'Procesar lácteos',
  },
  loom: {
    id: 'loom', name: 'Telar', emoji: '🧶',
    description: 'Procesa lana en tela (más valiosa).',
    unlockLevel: 10,
    cost: { coins: 800, wood: 40, stone: 20, iron: 15 },
    unlocks: 'Procesar lana',
  },
  greenhouse: {
    id: 'greenhouse', name: 'Invernadero', emoji: '🌿',
    description: 'Permite cultivar cualquier cosa en invierno.',
    unlockLevel: 20,
    cost: { coins: 3000, wood: 100, stone: 80, iron: 50 },
    unlocks: 'Cultivos en invierno',
  },
  warehouse: {
    id: 'warehouse', name: 'Almacén', emoji: '🏚️',
    description: 'Amplía tu capacidad de inventario.',
    unlockLevel: 8,
    cost: { coins: 1500, wood: 80, stone: 60, iron: 30 },
    unlocks: '+100 slots de inventario',
  },
};
