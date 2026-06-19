import { useEffect, useState } from 'react';
import { collectFarmIncome, collectAnimalItems, collectGreenhouseIncome } from '../engine/cropEngine';
import { usePlayerStore } from '../store/playerStore';
import { useFocusStore } from '../store/focusStore';
import { useFarmStore } from '../store/farmStore';
import { useInventoryStore } from '../store/inventoryStore';
import { useProcessingStore } from '../store/processingStore';
import { initFeedback } from '../utils/feedback';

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
