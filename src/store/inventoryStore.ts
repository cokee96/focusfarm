import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { storage } from '../utils/storage';
import { SELL_PRICE } from '../constants/market';

const INITIAL_COINS = 500;
const BASE_MAX_SLOTS = 50;

interface InventoryState {
  coins: number;
  items: Record<string, number>;
  maxSlots: number;

  addCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;  // false si no hay suficiente
  addItem: (itemId: string, quantity: number) => void;
  removeItem: (itemId: string, quantity: number) => boolean;
  hasItem: (itemId: string, quantity: number) => boolean;
  totalItems: () => number;
  sellItem: (itemId: string, quantity: number) => number; // returns coins earned
}

export const useInventoryStore = create<InventoryState>()(
  persist(
    (set, get) => ({
      coins: INITIAL_COINS,
      items: {},
      maxSlots: BASE_MAX_SLOTS,

      addCoins: (amount) => set(state => ({ coins: state.coins + amount })),

      spendCoins: (amount) => {
        if (get().coins < amount) return false;
        set(state => ({ coins: state.coins - amount }));
        return true;
      },

      addItem: (itemId, quantity) => {
        set(state => ({
          items: {
            ...state.items,
            [itemId]: (state.items[itemId] ?? 0) + quantity,
          },
        }));
      },

      removeItem: (itemId, quantity) => {
        const current = get().items[itemId] ?? 0;
        if (current < quantity) return false;
        set(state => {
          const updated = { ...state.items, [itemId]: current - quantity };
          if (updated[itemId] === 0) delete updated[itemId];
          return { items: updated };
        });
        return true;
      },

      hasItem: (itemId, quantity) => (get().items[itemId] ?? 0) >= quantity,

      totalItems: () => Object.values(get().items).reduce((a, b) => a + b, 0),

      sellItem: (itemId, quantity) => {
        const price = SELL_PRICE[itemId];
        if (!price || !get().removeItem(itemId, quantity)) return 0;
        const earned = price * quantity;
        set(state => ({ coins: state.coins + earned }));
        return earned;
      },
    }),
    {
      name: 'inventory_state',
      storage: createJSONStorage(() => storage),
    }
  )
);
