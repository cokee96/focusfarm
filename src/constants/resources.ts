export interface ResourceDefinition {
  id: string;
  name: string;
  icon: string;
}

export const RESOURCES: Record<string, ResourceDefinition> = {
  wood:    { id: 'wood',    name: 'Madera',  icon: '🪵' },
  stone:   { id: 'stone',   name: 'Piedra',  icon: '🪨' },
  coal:    { id: 'coal',    name: 'Carbón',  icon: '⬛' },
  iron:    { id: 'iron',    name: 'Hierro',  icon: '⚙️' },
  copper:  { id: 'copper',  name: 'Cobre',   icon: '🟤' },
  gold:    { id: 'gold',    name: 'Oro',     icon: '🟡' },
  gem:     { id: 'gem',     name: 'Gema',    icon: '💎' },
  crystal: { id: 'crystal', name: 'Cristal', icon: '🔷' },
};

// Drops por nivel de mina
export const MINE_DROPS: Record<string, { weight: number; resource: string; min: number; max: number }[]> = {
  '1-5':   [{ weight: 60, resource: 'stone', min: 1, max: 3 }, { weight: 40, resource: 'coal', min: 1, max: 2 }],
  '6-10':  [{ weight: 30, resource: 'stone', min: 1, max: 2 }, { weight: 30, resource: 'coal', min: 1, max: 2 }, { weight: 20, resource: 'iron', min: 1, max: 2 }, { weight: 20, resource: 'copper', min: 1, max: 2 }],
  '11-15': [{ weight: 20, resource: 'coal', min: 1, max: 3 }, { weight: 40, resource: 'iron', min: 1, max: 3 }, { weight: 40, resource: 'copper', min: 1, max: 2 }],
  '16-20': [{ weight: 20, resource: 'iron', min: 1, max: 2 }, { weight: 60, resource: 'gold', min: 1, max: 2 }, { weight: 20, resource: 'coal', min: 1, max: 2 }],
  '21-25': [{ weight: 70, resource: 'gold', min: 1, max: 3 }, { weight: 30, resource: 'gem', min: 1, max: 1 }],
  '26-30': [{ weight: 50, resource: 'gold', min: 1, max: 2 }, { weight: 30, resource: 'gem', min: 1, max: 2 }, { weight: 20, resource: 'crystal', min: 1, max: 1 }],
};
