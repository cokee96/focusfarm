// Map dimensions
export const T = 52;           // tile size in pixels
export const MAP_COLS = 22;
export const MAP_ROWS = 16;

// Zones
export const HOUSE_ROW  = 1;   // house occupies rows 1-2
export const HOUSE_COL  = 8;   // house occupies cols 8-11
export const HOUSE_ROWS = 2;
export const HOUSE_COLS = 4;

export const PATH_COL       = 10; // vertical path between crops and buildings
export const CROP_ROW_START = 4;  // crop area: rows 4-13, cols 0-9
export const CROP_ROWS      = 10;
export const CROP_COLS      = 10;

export interface BuildingSpot {
  id: string;
  row: number;
  col: number;
  rows: number;
  cols: number;
  hasYard: boolean;
}

// All buildings are placed in the right half (cols 11-21, rows 4-13)
export const BUILDING_SPOTS: BuildingSpot[] = [
  // Animal buildings — top of building zone
  { id: 'chicken_coop', row: 4,  col: 11, rows: 2, cols: 2, hasYard: true  },
  { id: 'stable',       row: 4,  col: 14, rows: 2, cols: 3, hasYard: true  },
  { id: 'pigsty',       row: 4,  col: 18, rows: 2, cols: 2, hasYard: true  },
  // Yards automatically at row+rows for 2 rows
  // Processing buildings — middle
  { id: 'forge',        row: 8,  col: 11, rows: 2, cols: 2, hasYard: false },
  { id: 'dairy',        row: 8,  col: 14, rows: 2, cols: 2, hasYard: false },
  { id: 'loom',         row: 8,  col: 17, rows: 2, cols: 2, hasYard: false },
  // Utility buildings — bottom
  { id: 'greenhouse',   row: 11, col: 11, rows: 2, cols: 3, hasYard: false },
  { id: 'warehouse',    row: 11, col: 15, rows: 2, cols: 2, hasYard: false },
];

export interface HouseStyle {
  id: string;
  label: string;
}

export const HOUSE_STYLES: readonly HouseStyle[] = [
  { id: 'house',     label: 'Casa'     },
  { id: 'farmhouse', label: 'Granja'   },
  { id: 'cottage',   label: 'Cabana'   },
  { id: 'cabin',     label: 'Rustica'  },
  { id: 'manor',     label: 'Senorio'  },
  { id: 'hacienda',  label: 'Hacienda' },
];

export type HouseStyleId = 'house' | 'farmhouse' | 'cottage' | 'cabin' | 'manor' | 'hacienda';

// Condición de desbloqueo visible en el selector de casas
export const HOUSE_UNLOCK_HINT: Record<string, string | null> = {
  house:     null,
  farmhouse: 'Nivel 5',
  cottage:   'Maestria agricola (5 cosechas)',
  cabin:     'Maestria minera (8 sesiones)',
  manor:     'Nivel 20',
  hacienda:  'Racha de 7 dias consecutivos',
};

export function isHouseUnlocked(
  id: string,
  level: number,
  skills: { farming: number; mining: number; ranching: number },
  longestStreak: number,
): boolean {
  switch (id) {
    case 'house':     return true;
    case 'farmhouse': return level >= 5;
    case 'cottage':   return skills.farming >= 5;
    case 'cabin':     return skills.mining >= 8;
    case 'manor':     return level >= 20;
    case 'hacienda':  return longestStreak >= 7;
    default:          return false;
  }
}
