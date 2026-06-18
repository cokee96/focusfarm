export type ForgeBranch = 'mining' | 'farming' | 'ranching' | 'logging' | 'fishing';

export interface ForgeUpgrade {
  branch: ForgeBranch;
  level: 1 | 2 | 3;
  name: string;
  description: string;
  cost: { iron?: number; copper?: number; gold?: number };
}

// Mining: +25% drops per level
// Farming: +10% passive crop income per level
// Ranching: +15% animal income per level
export const FORGE_UPGRADES: ForgeUpgrade[] = [
  // Minería
  { branch: 'mining', level: 1, name: 'Pico reforzado',   description: '+25% recursos de mina',  cost: { iron: 10, copper: 5  } },
  { branch: 'mining', level: 2, name: 'Pico de acero',    description: '+50% recursos de mina',  cost: { iron: 20, copper: 10 } },
  { branch: 'mining', level: 3, name: 'Pico maestro',     description: '+75% recursos de mina',  cost: { iron: 30, copper: 20, gold: 5 } },
  // Agricultura
  { branch: 'farming', level: 1, name: 'Azada afilada',   description: '+10% ingresos de cultivos', cost: { iron: 10 } },
  { branch: 'farming', level: 2, name: 'Azada de acero',  description: '+20% ingresos de cultivos', cost: { iron: 20, copper: 10 } },
  { branch: 'farming', level: 3, name: 'Azada maestra',   description: '+30% ingresos de cultivos', cost: { iron: 20, copper: 10, gold: 5 } },
  // Ganadería
  { branch: 'ranching', level: 1, name: 'Comedero mejor', description: '+15% ingresos de animales', cost: { iron: 10 } },
  { branch: 'ranching', level: 2, name: 'Establo amplio', description: '+30% ingresos de animales', cost: { iron: 15, copper: 5 } },
  { branch: 'ranching', level: 3, name: 'Granja premium', description: '+45% ingresos de animales', cost: { iron: 20, copper: 10, gold: 5 } },
  // Tala
  { branch: 'logging', level: 1, name: 'Hacha afilada',   description: '+25% madera por sesion', cost: { iron: 10 } },
  { branch: 'logging', level: 2, name: 'Hacha de acero',  description: '+50% madera por sesion', cost: { iron: 20, copper: 5 } },
  { branch: 'logging', level: 3, name: 'Hacha maestra',   description: '+75% madera por sesion', cost: { iron: 25, copper: 15, gold: 5 } },
  // Pesca
  { branch: 'fishing', level: 1, name: 'Cana basica',     description: '+25% peces por sesion',  cost: { iron: 8 } },
  { branch: 'fishing', level: 2, name: 'Cana reforzada',  description: '+50% peces por sesion',  cost: { iron: 15, copper: 5 } },
  { branch: 'fishing', level: 3, name: 'Cana de carbon',  description: '+75% peces por sesion',  cost: { iron: 20, copper: 10, gold: 5 } },
];

export function getUpgrade(branch: ForgeBranch, level: 1 | 2 | 3): ForgeUpgrade | undefined {
  return FORGE_UPGRADES.find(u => u.branch === branch && u.level === level);
}

export function getMiningMultiplier(miningLevel: number): number {
  return 1 + miningLevel * 0.25;
}

export function getFarmingMultiplier(farmingLevel: number): number {
  return 1 + farmingLevel * 0.10;
}

export function getRanchingMultiplier(ranchingLevel: number): number {
  return 1 + ranchingLevel * 0.15;
}

export function getLoggingMultiplier(loggingLevel: number): number {
  return 1 + loggingLevel * 0.25;
}

export function getFishingMultiplier(fishingLevel: number): number {
  return 1 + fishingLevel * 0.25;
}
