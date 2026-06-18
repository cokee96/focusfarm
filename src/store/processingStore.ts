import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { storage } from '../utils/storage';
import { PROCESSING_RECIPES, ProcessingRecipe } from '../constants/processing';

export interface ProcessingJob {
  recipeId: string;
  building: string;
  startedAt: number;
  durationMs: number;
  outputItemId: string;
  outputQty: number;
}

interface ProcessingState {
  jobs: Record<string, ProcessingJob>;

  startJob: (recipeId: string) => 'ok' | 'no_building' | 'no_items' | 'busy';
  collectJob: (building: string) => ProcessingRecipe | null;
  collectAllFinished: () => number;
  isReady: (building: string) => boolean;
  getProgress: (building: string) => number; // 0-1
}

export const useProcessingStore = create<ProcessingState>()(
  persist(
    (set, get) => ({
      jobs: {},

      startJob: (recipeId) => {
        const recipe = PROCESSING_RECIPES.find(r => r.id === recipeId);
        if (!recipe) return 'no_building';

        if (get().jobs[recipe.building]) return 'busy';

        const { useInventoryStore } = require('./inventoryStore');
        const { useBuildingsStore } = require('./buildingsStore');

        if (!useBuildingsStore.getState().built[recipe.building]) return 'no_building';

        const inv = useInventoryStore.getState();
        for (const { itemId, quantity } of recipe.inputItems) {
          if (!inv.hasItem(itemId, quantity)) return 'no_items';
        }

        for (const { itemId, quantity } of recipe.inputItems) {
          inv.removeItem(itemId, quantity);
        }

        set(s => ({
          jobs: {
            ...s.jobs,
            [recipe.building]: {
              recipeId,
              building: recipe.building,
              startedAt: Date.now(),
              durationMs: recipe.durationMs,
              outputItemId: recipe.outputItem.itemId,
              outputQty: recipe.outputItem.quantity,
            },
          },
        }));
        return 'ok';
      },

      collectJob: (building) => {
        const job = get().jobs[building];
        if (!job) return null;
        if (Date.now() - job.startedAt < job.durationMs) return null;

        const recipe = PROCESSING_RECIPES.find(r => r.id === job.recipeId);
        const { useInventoryStore } = require('./inventoryStore');
        const { usePlayerStore }    = require('./playerStore');
        useInventoryStore.getState().addItem(job.outputItemId, job.outputQty);
        if (recipe) usePlayerStore.getState().addXp(recipe.xpReward);

        set(s => {
          const jobs = { ...s.jobs };
          delete jobs[building];
          return { jobs };
        });
        return recipe ?? null;
      },

      collectAllFinished: () => {
        const now = Date.now();
        let count = 0;
        for (const [building, job] of Object.entries(get().jobs)) {
          if (now - job.startedAt >= job.durationMs) {
            get().collectJob(building);
            count++;
          }
        }
        return count;
      },

      isReady: (building) => {
        const job = get().jobs[building];
        return !!job && Date.now() - job.startedAt >= job.durationMs;
      },

      getProgress: (building) => {
        const job = get().jobs[building];
        if (!job) return 0;
        return Math.min(1, (Date.now() - job.startedAt) / job.durationMs);
      },
    }),
    {
      name: 'processing_state',
      storage: createJSONStorage(() => storage),
    }
  )
);
