import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { storage } from '../utils/storage';
import { getCropStage, Season, CROPS, calcPassiveIncome, getCurrentSeason } from '../constants/crops';

const TODAY_STR = () => new Date().toISOString().slice(0, 10);

export interface SeasonChangeEvent {
  from: Season;
  to: Season;
  year: number;
  witheredCropNames: string[];
}

export type TileType = 'grass' | 'dirt' | 'water' | 'path';
export type CropStatus = 'growing' | 'established' | 'dead' | 'withered';
// growing    → sesión activa en curso, aún no completada
// established → sesión completada, produciendo pasivamente
// dead       → sesión fallida (usuario salió de la app)
// withered   → fin de estación, el cultivo murió de forma natural

export interface PlantedCrop {
  cropId: string;
  status: CropStatus;
  // Campos durante la sesión (growing)
  sessionDurationMs: number;
  sessionElapsedMs: number;
  stage: 0 | 1 | 2 | 3 | 4;
  // Campos tras establecerse (established)
  establishedAt: number | null;    // timestamp real ms
  lastCollectedAt: number | null;  // timestamp real ms
}

export interface Tile {
  id: string;
  row: number;
  col: number;
  type: TileType;
  crop: PlantedCrop | null;
}

const GRID_ROWS = 10;
const GRID_COLS = 10;
const GH_ROWS   = 4;
const GH_COLS   = 5;

function buildInitialGrid(): Tile[][] {
  return Array.from({ length: GRID_ROWS }, (_, row) =>
    Array.from({ length: GRID_COLS }, (_, col) => ({
      id: `${row}-${col}`,
      row,
      col,
      type: 'grass' as TileType,
      crop: null,
    }))
  );
}

function buildGreenhouseGrid(): Tile[][] {
  return Array.from({ length: GH_ROWS }, (_, row) =>
    Array.from({ length: GH_COLS }, (_, col) => ({
      id: `gh-${row}-${col}`,
      row,
      col,
      type: 'grass' as TileType,
      crop: null,
    }))
  );
}

interface FarmState {
  tiles: Tile[][];
  greenhouseTiles: Tile[][];
  season: Season;
  day: number;
  year: number;
  lastAdvancedDate: string;
  pendingSeasonChange: SeasonChangeEvent | null;

  tillTile: (row: number, col: number) => void;
  plantCrop: (row: number, col: number, cropId: string, sessionDurationMs: number) => void;
  establishCrop: (row: number, col: number) => void;
  killCrop: (row: number, col: number) => void;
  clearCrop: (row: number, col: number) => void;
  tickSession: (row: number, col: number, elapsedMs: number) => void;
  collectPassiveIncome: (streakMultiplier: number) => number;

  tillGreenhouseTile: (row: number, col: number) => void;
  plantGreenhouseCrop: (row: number, col: number, cropId: string, sessionDurationMs: number) => void;
  establishGreenhouseCrop: (row: number, col: number) => void;
  killGreenhouseCrop: (row: number, col: number) => void;
  clearGreenhouseCrop: (row: number, col: number) => void;
  tickGreenhouseSession: (row: number, col: number, elapsedMs: number) => void;
  collectGreenhouseIncome: (streakMultiplier: number) => number;

  advanceDay: () => void;
  syncWithRealDate: () => void;
  acknowledgeSeasonChange: () => void;
}

export const useFarmStore = create<FarmState>()(
  persist(
    (set, get) => ({
      tiles: buildInitialGrid(),
      greenhouseTiles: buildGreenhouseGrid(),
      season: 'spring',
      day: 1,
      year: 1,
      lastAdvancedDate: TODAY_STR(),
      pendingSeasonChange: null,

      tillTile: (row, col) => {
        set(state => {
          const tiles = clone(state.tiles);
          if (tiles[row][col].type === 'grass') {
            tiles[row][col] = { ...tiles[row][col], type: 'dirt' };
          }
          return { tiles };
        });
      },

      plantCrop: (row, col, cropId, sessionDurationMs) => {
        set(state => {
          const tiles = clone(state.tiles);
          const tile = tiles[row][col];
          if (tile.type !== 'dirt' || tile.crop) return state;
          tiles[row][col] = {
            ...tile,
            crop: {
              cropId,
              status: 'growing',
              sessionDurationMs,
              sessionElapsedMs: 0,
              stage: 0,
              establishedAt: null,
              lastCollectedAt: null,
            },
          };
          return { tiles };
        });
      },

      establishCrop: (row, col) => {
        set(state => {
          const tiles = clone(state.tiles);
          const crop = tiles[row][col].crop;
          if (!crop || crop.status !== 'growing') return state;
          const now = Date.now();
          tiles[row][col] = {
            ...tiles[row][col],
            crop: {
              ...crop,
              status: 'established',
              stage: 4,
              establishedAt: now,
              lastCollectedAt: now,
            },
          };
          return { tiles };
        });
      },

      killCrop: (row, col) => {
        set(state => {
          const tiles = clone(state.tiles);
          const crop = tiles[row][col].crop;
          if (crop?.status === 'growing') {
            tiles[row][col] = { ...tiles[row][col], crop: { ...crop, status: 'dead' } };
          }
          return { tiles };
        });
      },

      clearCrop: (row, col) => {
        set(state => {
          const tiles = clone(state.tiles);
          tiles[row][col] = { ...tiles[row][col], crop: null };
          return { tiles };
        });
      },

      tickSession: (row, col, elapsedMs) => {
        set(state => {
          const tiles = clone(state.tiles);
          const crop = tiles[row][col].crop;
          if (!crop || crop.status !== 'growing') return state;
          const stage = getCropStage(elapsedMs, crop.sessionDurationMs);
          tiles[row][col] = {
            ...tiles[row][col],
            crop: { ...crop, sessionElapsedMs: elapsedMs, stage },
          };
          return { tiles };
        });
      },

      // Calcula ingresos pasivos de todos los cultivos establecidos y los recoge
      collectPassiveIncome: (streakMultiplier) => {
        const { tiles, season } = get();
        const now = Date.now();
        let total = 0;

        const newTiles = tiles.map(row =>
          row.map(tile => {
            const crop = tile.crop;
            if (!crop || crop.status !== 'established' || !crop.lastCollectedAt) return tile;
            const def = CROPS[crop.cropId];
            if (!def) return tile;
            const earned = calcPassiveIncome(def, season, crop.lastCollectedAt, now, streakMultiplier);
            total += earned;
            return { ...tile, crop: { ...crop, lastCollectedAt: now } };
          })
        );

        if (total > 0) set({ tiles: newTiles });
        return total;
      },

      advanceDay: () => {
        set(state => {
          const nextDay = state.day + 1;
          if (nextDay <= 28) return { day: nextDay };

          const seasons: Season[] = ['spring', 'summer', 'fall', 'winter'];
          const nextSeason = seasons[(seasons.indexOf(state.season) + 1) % 4];
          const nextYear = nextSeason === 'spring' ? state.year + 1 : state.year;

          const witheredNames: string[] = [];
          const tiles = state.tiles.map(row =>
            row.map(tile => {
              const crop = tile.crop;
              if (!crop || crop.status !== 'established') return tile;
              const def = CROPS[crop.cropId];
              if (!def || def.perennial) return tile;
              if (!def.seasons.includes(nextSeason)) {
                witheredNames.push(def.name);
                return { ...tile, crop: { ...crop, status: 'withered' as const } };
              }
              return tile;
            })
          );

          return {
            day: 1,
            season: nextSeason,
            year: nextYear,
            tiles,
            pendingSeasonChange: {
              from: state.season,
              to: nextSeason,
              year: nextYear,
              witheredCropNames: [...new Set(witheredNames)],
            },
          };
        });
      },

      syncWithRealDate: () => {
        const realSeason = getCurrentSeason();
        const realDay = new Date().getDate();
        const realYear = new Date().getFullYear();
        const { season, pendingSeasonChange } = get();

        if (realSeason === season) {
          set({ day: realDay, year: realYear, lastAdvancedDate: TODAY_STR() });
          return;
        }

        // Estación nueva — marchitar cultivos fuera de temporada
        const witheredNames: string[] = [];
        const tiles = get().tiles.map(row =>
          row.map(tile => {
            const crop = tile.crop;
            if (!crop || crop.status !== 'established') return tile;
            const def = CROPS[crop.cropId];
            if (!def || def.perennial) return tile;
            if (!def.seasons.includes(realSeason)) {
              witheredNames.push(def.name);
              return { ...tile, crop: { ...crop, status: 'withered' as const } };
            }
            return tile;
          })
        );

        set({
          season: realSeason,
          day: realDay,
          year: realYear,
          tiles,
          lastAdvancedDate: TODAY_STR(),
          // No sobreescribir si ya hay un cambio pendiente sin reconocer
          pendingSeasonChange: pendingSeasonChange ?? {
            from: season,
            to: realSeason,
            year: realYear,
            witheredCropNames: [...new Set(witheredNames)],
          },
        });
      },

      acknowledgeSeasonChange: () => set({ pendingSeasonChange: null }),

      // ── Invernadero ─────────────────────────────────────────────────────────
      tillGreenhouseTile: (row, col) => {
        set(state => {
          const gh = cloneGrid(state.greenhouseTiles);
          if (gh[row]?.[col]?.type === 'grass') gh[row][col] = { ...gh[row][col], type: 'dirt' };
          return { greenhouseTiles: gh };
        });
      },

      plantGreenhouseCrop: (row, col, cropId, sessionDurationMs) => {
        set(state => {
          const gh = cloneGrid(state.greenhouseTiles);
          const tile = gh[row]?.[col];
          if (!tile || tile.type !== 'dirt' || tile.crop) return state;
          gh[row][col] = {
            ...tile,
            crop: {
              cropId, status: 'growing',
              sessionDurationMs, sessionElapsedMs: 0, stage: 0,
              establishedAt: null, lastCollectedAt: null,
            },
          };
          return { greenhouseTiles: gh };
        });
      },

      establishGreenhouseCrop: (row, col) => {
        set(state => {
          const gh = cloneGrid(state.greenhouseTiles);
          const crop = gh[row]?.[col]?.crop;
          if (!crop || crop.status !== 'growing') return state;
          const now = Date.now();
          gh[row][col] = {
            ...gh[row][col],
            crop: { ...crop, status: 'established', stage: 4, establishedAt: now, lastCollectedAt: now },
          };
          return { greenhouseTiles: gh };
        });
      },

      killGreenhouseCrop: (row, col) => {
        set(state => {
          const gh = cloneGrid(state.greenhouseTiles);
          const crop = gh[row]?.[col]?.crop;
          if (crop?.status === 'growing') gh[row][col] = { ...gh[row][col], crop: { ...crop, status: 'dead' } };
          return { greenhouseTiles: gh };
        });
      },

      clearGreenhouseCrop: (row, col) => {
        set(state => {
          const gh = cloneGrid(state.greenhouseTiles);
          if (gh[row]?.[col]) gh[row][col] = { ...gh[row][col], crop: null };
          return { greenhouseTiles: gh };
        });
      },

      tickGreenhouseSession: (row, col, elapsedMs) => {
        set(state => {
          const gh = cloneGrid(state.greenhouseTiles);
          const crop = gh[row]?.[col]?.crop;
          if (!crop || crop.status !== 'growing') return state;
          const stage = getCropStage(elapsedMs, crop.sessionDurationMs);
          gh[row][col] = { ...gh[row][col], crop: { ...crop, sessionElapsedMs: elapsedMs, stage } };
          return { greenhouseTiles: gh };
        });
      },

      // Invernadero: cultivos siempre activos, sin restricción de estación.
      collectGreenhouseIncome: (streakMultiplier) => {
        const { greenhouseTiles } = get();
        const now = Date.now();
        const MAX_MS = 48 * 60 * 60 * 1000;
        let total = 0;
        const newGh = greenhouseTiles.map(row =>
          row.map(tile => {
            const crop = tile.crop;
            if (!crop || crop.status !== 'established' || !crop.lastCollectedAt) return tile;
            const def = CROPS[crop.cropId];
            if (!def) return tile;
            const elapsed = Math.min(now - crop.lastCollectedAt, MAX_MS);
            const earned  = Math.floor(def.passiveIncomePerHour * (elapsed / 3_600_000) * streakMultiplier);
            total += earned;
            return { ...tile, crop: { ...crop, lastCollectedAt: now } };
          })
        );
        if (total > 0) set({ greenhouseTiles: newGh });
        return total;
      },
    }),
    {
      name: 'farm_state',
      storage: createJSONStorage(() => storage),
    }
  )
);

function clone(tiles: Tile[][]): Tile[][] {
  return tiles.map(row => row.map(t => ({ ...t })));
}
const cloneGrid = clone;
