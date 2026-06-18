import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { storage } from '../utils/storage';
import { ANIMALS } from '../constants/animals';

export interface OwnedAnimal {
  id: string;
  animalId: string;
  purchasedAt: number;
  lastCollectedAt: number;
}

// Máximo 48h acumulables por animal (para no romper la economía)
const MAX_ACCUMULATION_MS = 48 * 60 * 60 * 1000;

interface AnimalsState {
  animals: OwnedAnimal[];

  buyAnimal: (animalId: string) => void;
  getCountOf: (animalId: string) => number;
  // Recoge los ítems producidos por todos los animales desde la última recolección.
  // Devuelve un mapa { itemId: cantidad }. El multiplicador de ganadería aumenta la cantidad.
  collectAnimalItems: (ranchingMultiplier: number) => Record<string, number>;
}

export const useAnimalsStore = create<AnimalsState>()(
  persist(
    (set, get) => ({
      animals: [],

      buyAnimal: (animalId) => {
        const now = Date.now();
        set(state => ({
          animals: [
            ...state.animals,
            { id: `${animalId}_${now}`, animalId, purchasedAt: now, lastCollectedAt: now },
          ],
        }));
      },

      getCountOf: (animalId) =>
        get().animals.filter(a => a.animalId === animalId).length,

      collectAnimalItems: (ranchingMultiplier) => {
        const now = Date.now();
        const totals: Record<string, number> = {};

        const updated = get().animals.map(animal => {
          const def = ANIMALS[animal.animalId];
          if (!def) return animal;

          const elapsedMs = Math.min(now - animal.lastCollectedAt, MAX_ACCUMULATION_MS);
          const rawItems  = Math.floor(elapsedMs / def.productionIntervalMs);
          if (rawItems === 0) return animal;

          const boosted = Math.max(rawItems, Math.round(rawItems * ranchingMultiplier));
          totals[def.productionItem] = (totals[def.productionItem] ?? 0) + boosted;

          // Guardar el sobrante (fracción de intervalo no completo) para la próxima recolección
          const remainder = elapsedMs % def.productionIntervalMs;
          return { ...animal, lastCollectedAt: now - remainder };
        });

        const hasChanges = Object.keys(totals).length > 0;
        if (hasChanges) set({ animals: updated });
        return totals;
      },
    }),
    {
      name: 'animals_state',
      storage: createJSONStorage(() => storage),
    }
  )
);
