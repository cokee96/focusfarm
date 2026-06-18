import { rollSeaFish, seaFishCountFromSession } from '../constants/seaFish';
import { useInventoryStore } from '../store/inventoryStore';
import { usePlayerStore } from '../store/playerStore';
import { useFocusStore } from '../store/focusStore';
import { useCatalogStore } from '../store/catalogStore';
import { FishCatch, FishingResult } from './fishEngine';
import { getFishingMultiplier } from '../constants/forge';

export function resolveSeaSession(elapsedMs: number): FishingResult {
  const playerLevel = usePlayerStore.getState().level;
  const streakMultiplier = useFocusStore.getState().currentStreak >= 7 ? 1.5 : 1;
  const fishingMult = getFishingMultiplier(usePlayerStore.getState().toolUpgrades?.fishing ?? 0);
  const count = Math.round(seaFishCountFromSession(elapsedMs) * fishingMult);

  const catches: FishCatch[] = [];
  const completedCollections: string[] = [];
  let totalCoins = 0;

  for (let i = 0; i < count; i++) {
    const fish = rollSeaFish(playerLevel, elapsedMs);
    if (!fish) continue;

    const isNew = !useCatalogStore.getState().isDiscovered(fish.id);
    const newCollections = useCatalogStore.getState().discoverItem(fish.id);
    const coins = Math.floor(fish.baseValue * streakMultiplier);

    catches.push({ fishId: fish.id, name: fish.name, emoji: fish.emoji, value: coins, isNew });
    totalCoins += coins;
    completedCollections.push(...newCollections);
  }

  if (totalCoins > 0) {
    useInventoryStore.getState().addCoins(totalCoins);
    usePlayerStore.getState().incrementMissionProgress('earn_500', totalCoins);
  }
  usePlayerStore.getState().addXp(catches.length * 20); // Mar da más XP que río

  return { catches, totalCoins, completedCollections };
}
