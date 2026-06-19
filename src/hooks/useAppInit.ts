import { useEffect, useState } from 'react';
import { collectFarmIncome, collectAnimalItems, collectGreenhouseIncome } from '../engine/cropEngine';
import { usePlayerStore } from '../store/playerStore';
import { useFocusStore } from '../store/focusStore';
import { useFarmStore } from '../store/farmStore';
import { useAnimalsStore } from '../store/animalsStore';
import { useBuildingsStore } from '../store/buildingsStore';
import { useInventoryStore } from '../store/inventoryStore';
import { useProcessingStore } from '../store/processingStore';
import { initFeedback } from '../utils/feedback';
import Constants from 'expo-constants';

const IS_DEV_BUILD = Constants.expoConfig?.extra?.isDev === true;

export interface AppInitResult {
  coinsEarned: number;
  animalItems: Record<string, number>;
  ready: boolean;
}

export function useAppInit(): AppInitResult {
  const [result, setResult] = useState<AppInitResult>({ coinsEarned: 0, animalItems: {}, ready: false });
  const refreshDailyMissions = usePlayerStore(s => s.refreshDailyMissions);

  useEffect(() => {
    initFeedback();

    // Sincronizar estación y día con el calendario real
    useFarmStore.getState().syncWithRealDate();

    // Resetear tiempo de foco de hoy si cambió el día
    useFocusStore.getState().checkDateReset();

    refreshDailyMissions();

    const streak = useFocusStore.getState().currentStreak;
    const multiplier = streak >= 7 ? 1.5 : 1;

    if (IS_DEV_BUILD) {
      // Seed demo: si no hay edificios ni animales, pre-colocar ejemplos
      const built = useBuildingsStore.getState().built;
      if (Object.keys(built).length === 0) {
        useBuildingsStore.getState().buildBuilding('chicken_coop');
        useBuildingsStore.getState().buildBuilding('stable');
        useBuildingsStore.getState().buildBuilding('pigsty');
        useBuildingsStore.getState().buildBuilding('forge');
      }
      const animalList = useAnimalsStore.getState().animals;
      if (animalList.length === 0) {
        useAnimalsStore.getState().buyAnimal('chicken');
        useAnimalsStore.getState().buyAnimal('duck');
        useAnimalsStore.getState().buyAnimal('cow');
        useAnimalsStore.getState().buyAnimal('pig');
        useAnimalsStore.getState().buyAnimal('sheep');
        useAnimalsStore.getState().buyAnimal('goat');
      }

      const farmTiles = useFarmStore.getState().tiles;
      const hasAnyCrop = farmTiles.flat().some(t => t.crop !== null);
      if (!hasAnyCrop) {
        const now = Date.now();
        const rootCrops  = ['wheat', 'carrot', 'potato', 'beetroot', 'garlic'];
        const fruitCrops = ['tomato', 'corn', 'sunflower', 'melon', 'strawberry'];
        useFarmStore.setState(state => {
          const tiles = state.tiles.map((row, r) =>
            row.map((tile, c) => {
              if (r === 4 && c < 5) {
                return {
                  ...tile, type: 'dirt' as const,
                  crop: {
                    cropId: rootCrops[c], status: (c === 4 ? 'established' : 'growing') as any,
                    sessionDurationMs: 1800000, sessionElapsedMs: c * 450000,
                    stage: c as 0|1|2|3|4,
                    establishedAt: c === 4 ? now : null, lastCollectedAt: c === 4 ? now : null,
                  },
                };
              }
              if (r === 5 && c < 5) {
                return {
                  ...tile, type: 'dirt' as const,
                  crop: {
                    cropId: fruitCrops[c], status: (c === 4 ? 'established' : 'growing') as any,
                    sessionDurationMs: 1800000, sessionElapsedMs: c * 450000,
                    stage: c as 0|1|2|3|4,
                    establishedAt: c === 4 ? now : null, lastCollectedAt: c === 4 ? now : null,
                  },
                };
              }
              return tile;
            })
          );
          return { tiles };
        });
      }
    }

    // Recoger productos de procesado terminados
    useProcessingStore.getState().collectAllFinished();

    // Ingresos de cultivos → monedas directas
    const cropCoins = collectFarmIncome() + collectGreenhouseIncome();

    // Producción animal → ítems al inventario
    const items = collectAnimalItems(multiplier);
    const inv = useInventoryStore.getState();
    for (const [itemId, qty] of Object.entries(items)) {
      if (qty > 0) inv.addItem(itemId, qty);
    }

    setResult({ coinsEarned: cropCoins, animalItems: items, ready: true });
  }, []);

  return result;
}
