import { MINE_DROPS } from '../constants/resources';
import { useInventoryStore } from '../store/inventoryStore';
import { usePlayerStore } from '../store/playerStore';
import { getMiningMultiplier, getLoggingMultiplier } from '../constants/forge';

// Progresión acelerada: 15min=1, 30min=3, 45min=5, 60min=7 ...
function acceleratedUnits(elapsedMs: number, blockMs = 15 * 60 * 1000): number {
  return Math.max(0, 2 * Math.floor(elapsedMs / blockMs) - 1);
}

// Recursos de tala — solo se obtienen en sesión activa
export function calcWoodFromSession(elapsedMs: number): number {
  return acceleratedUnits(elapsedMs);
}

// Recursos de mina — solo se obtienen en sesión activa
export function calcMineDrops(elapsedMs: number, mineLevel: number): Record<string, number> {
  const rolls = acceleratedUnits(elapsedMs); // 15min=1, 30min=3, 45min=5, 60min=7
  const table = getMineTable(mineLevel);
  const drops: Record<string, number> = {};

  for (let i = 0; i < rolls; i++) {
    const drop = rollDrop(table);
    if (drop) drops[drop.resource] = (drops[drop.resource] ?? 0) + drop.amount;
  }
  return drops;
}

// Aplica los recursos al inventario con el multiplicador correcto según tipo
export function applyResourceRewards(drops: Record<string, number>, xpPerItem = 5): void {
  const { addItem } = useInventoryStore.getState();
  const { addXp, toolUpgrades } = usePlayerStore.getState();
  const miningMult  = getMiningMultiplier(toolUpgrades?.mining  ?? 0);
  const loggingMult = getLoggingMultiplier(toolUpgrades?.logging ?? 0);
  let totalItems = 0;
  for (const [itemId, qty] of Object.entries(drops)) {
    const mult = itemId === 'wood' ? loggingMult : miningMult;
    const boosted = Math.max(1, Math.round(qty * mult));
    addItem(itemId, boosted);
    totalItems += boosted;
  }
  addXp(totalItems * xpPerItem);
}

function getMineTable(level: number) {
  if (level >= 26) return MINE_DROPS['26-30'];
  if (level >= 21) return MINE_DROPS['21-25'];
  if (level >= 16) return MINE_DROPS['16-20'];
  if (level >= 11) return MINE_DROPS['11-15'];
  if (level >= 6)  return MINE_DROPS['6-10'];
  return MINE_DROPS['1-5'];
}

function rollDrop(table: { weight: number; resource: string; min: number; max: number }[]) {
  const total = table.reduce((s, e) => s + e.weight, 0);
  let rand = Math.random() * total;
  for (const entry of table) {
    rand -= entry.weight;
    if (rand <= 0) {
      const amount = entry.min + Math.floor(Math.random() * (entry.max - entry.min + 1));
      return { resource: entry.resource, amount };
    }
  }
  return null;
}
