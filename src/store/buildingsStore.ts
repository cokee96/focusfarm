import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { storage } from '../utils/storage';

interface BuildingsState {
  built: Record<string, boolean>;  // { 'chicken_coop': true, ... }

  hasBuilding: (id: string) => boolean;
  buildBuilding: (id: string) => void;
}

export const useBuildingsStore = create<BuildingsState>()(
  persist(
    (set, get) => ({
      built: {},

      hasBuilding: (id) => !!get().built[id],

      buildBuilding: (id) => set(state => ({
        built: { ...state.built, [id]: true },
      })),
    }),
    {
      name: 'buildings_state',
      storage: createJSONStorage(() => storage),
    }
  )
);
