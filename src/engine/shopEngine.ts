import { BUILDINGS } from '../constants/buildings';
import { ANIMALS, MAX_ANIMALS_PER_TYPE } from '../constants/animals';
import { useInventoryStore } from '../store/inventoryStore';
import { usePlayerStore } from '../store/playerStore';
import { useBuildingsStore } from '../store/buildingsStore';
import { useAnimalsStore } from '../store/animalsStore';
import { useCatalogStore } from '../store/catalogStore';
import { feedbackPurchase } from '../utils/feedback';

export type PurchaseResult = 'ok' | 'no_coins' | 'no_resources' | 'no_level' | 'already_built' | 'no_building' | 'max_reached';

export function buyBuilding(buildingId: string): PurchaseResult {
  const def = BUILDINGS[buildingId];
  if (!def) return 'no_resources';

  const { level } = usePlayerStore.getState();
  if (level < def.unlockLevel) return 'no_level';

  if (useBuildingsStore.getState().hasBuilding(buildingId)) return 'already_built';

  const inv = useInventoryStore.getState();

  if (def.cost.wood  && !inv.hasItem('wood',  def.cost.wood))  return 'no_resources';
  if (def.cost.stone && !inv.hasItem('stone', def.cost.stone)) return 'no_resources';
  if (def.cost.iron  && !inv.hasItem('iron',  def.cost.iron))  return 'no_resources';
  if (def.cost.coal  && !inv.hasItem('coal',  def.cost.coal))  return 'no_resources';
  if (!inv.spendCoins(def.cost.coins)) return 'no_coins';

  if (def.cost.wood)  inv.removeItem('wood',  def.cost.wood);
  if (def.cost.stone) inv.removeItem('stone', def.cost.stone);
  if (def.cost.iron)  inv.removeItem('iron',  def.cost.iron);
  if (def.cost.coal)  inv.removeItem('coal',  def.cost.coal);

  useBuildingsStore.getState().buildBuilding(buildingId);
  usePlayerStore.getState().addXp(50);
  feedbackPurchase();
  return 'ok';
}

export function buyAnimal(animalId: string): PurchaseResult {
  const def = ANIMALS[animalId];
  if (!def) return 'no_resources';

  const { level } = usePlayerStore.getState();
  if (level < def.unlockLevel) return 'no_level';

  if (!useBuildingsStore.getState().hasBuilding(def.requiredBuilding)) return 'no_building';

  const animalsStore = useAnimalsStore.getState();
  if (animalsStore.getCountOf(animalId) >= MAX_ANIMALS_PER_TYPE) return 'max_reached';

  if (!useInventoryStore.getState().spendCoins(def.cost)) return 'no_coins';

  animalsStore.buyAnimal(animalId);
  useCatalogStore.getState().discoverItem(animalId);
  usePlayerStore.getState().addXp(30);
  usePlayerStore.getState().incrementSkill('ranching');
  feedbackPurchase();

  return 'ok';
}

export const PURCHASE_MESSAGES: Record<PurchaseResult, string> = {
  ok:            '¡Comprado!',
  no_coins:      'No tienes suficientes monedas.',
  no_resources:  'Te faltan recursos.',
  no_level:      'Nivel insuficiente.',
  already_built: 'Ya está construido.',
  no_building:   'Primero construye el edificio necesario.',
  max_reached:   `Máximo de ${MAX_ANIMALS_PER_TYPE} por tipo.`,
};
