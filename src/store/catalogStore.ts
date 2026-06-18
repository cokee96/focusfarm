import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { storage } from '../utils/storage';
import { CATALOG_COLLECTIONS } from '../constants/catalog';
import { useInventoryStore } from './inventoryStore';
import { usePlayerStore } from './playerStore';

interface CatalogState {
  discovered: Record<string, boolean>;
  completedCollections: string[];

  discoverItem: (itemId: string) => string[];
  discoverAll: () => void;
  isDiscovered: (itemId: string) => boolean;
  isCollectionComplete: (collectionId: string) => boolean;
  getProgress: (collectionId: string) => { found: number; total: number };
}

export const useCatalogStore = create<CatalogState>()(
  persist(
    (set, get) => ({
      discovered: {},
      completedCollections: [],

      discoverItem: (itemId) => {
        const { discovered, completedCollections } = get();
        if (discovered[itemId]) return [];

        const newDiscovered = { ...discovered, [itemId]: true };
        set({ discovered: newDiscovered });

        // Comprueba si alguna colección se completa ahora
        const newlyCompleted: string[] = [];
        for (const col of CATALOG_COLLECTIONS) {
          if (completedCollections.includes(col.id)) continue;
          const allFound = col.itemIds.every(id => newDiscovered[id]);
          if (allFound) {
            newlyCompleted.push(col.id);
            useInventoryStore.getState().addCoins(col.reward.coins);
            usePlayerStore.getState().addXp(col.reward.xp);
            if (col.reward.title) {
              usePlayerStore.getState().unlockAchievement(col.id);
            }
          }
        }

        if (newlyCompleted.length > 0) {
          set(state => ({
            completedCollections: [...state.completedCollections, ...newlyCompleted],
          }));
        }

        return newlyCompleted;
      },

      discoverAll: () => {
        const allIds = CATALOG_COLLECTIONS.flatMap(c => c.itemIds);
        const discovered: Record<string, boolean> = {};
        allIds.forEach(id => { discovered[id] = true; });
        const allCollectionIds = CATALOG_COLLECTIONS.map(c => c.id);
        set({ discovered, completedCollections: allCollectionIds });
      },

      isDiscovered: (itemId) => !!get().discovered[itemId],

      isCollectionComplete: (collectionId) =>
        get().completedCollections.includes(collectionId),

      getProgress: (collectionId) => {
        const col = CATALOG_COLLECTIONS.find(c => c.id === collectionId);
        if (!col) return { found: 0, total: 0 };
        const found = col.itemIds.filter(id => get().discovered[id]).length;
        return { found, total: col.itemIds.length };
      },
    }),
    {
      name: 'catalog_state',
      storage: createJSONStorage(() => storage),
    }
  )
);
