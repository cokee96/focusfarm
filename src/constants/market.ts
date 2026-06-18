export interface MarketItem {
  itemId: string;
  name: string;
  sellPrice: number;
}

export const MARKET_ITEMS: MarketItem[] = [
  // ── Recursos de mina / tala ──────────────────────────────────────────────
  { itemId: 'wood',        name: 'Madera',          sellPrice: 5   },
  { itemId: 'stone',       name: 'Piedra',          sellPrice: 8   },
  { itemId: 'coal',        name: 'Carbon',          sellPrice: 12  },
  { itemId: 'iron',        name: 'Hierro',          sellPrice: 20  },
  { itemId: 'copper',      name: 'Cobre',           sellPrice: 18  },
  { itemId: 'gold',        name: 'Oro',             sellPrice: 50  },
  { itemId: 'gem',         name: 'Gema',            sellPrice: 100 },
  { itemId: 'crystal',     name: 'Cristal',         sellPrice: 200 },
  // ── Productos animales (sin refinar) ─────────────────────────────────────
  { itemId: 'egg',         name: 'Huevo',           sellPrice: 50  },
  { itemId: 'egg_duck',    name: 'Huevo de Pato',   sellPrice: 90  },
  { itemId: 'milk',        name: 'Leche',           sellPrice: 40  },
  { itemId: 'milk_goat',   name: 'Leche de Cabra',  sellPrice: 50  },
  { itemId: 'wool',        name: 'Lana',            sellPrice: 35  },
  { itemId: 'truffle',     name: 'Trufa',           sellPrice: 250 },
  // ── Productos procesados (mayor valor) ───────────────────────────────────
  { itemId: 'cheese',      name: 'Queso',           sellPrice: 200 },
  { itemId: 'cheese_goat', name: 'Queso de Cabra',  sellPrice: 250 },
  { itemId: 'cloth',       name: 'Tela',            sellPrice: 180 },
];

export const SELL_PRICE: Record<string, number> = Object.fromEntries(
  MARKET_ITEMS.map(m => [m.itemId, m.sellPrice])
);

export const ITEM_DISPLAY_NAME: Record<string, string> = Object.fromEntries(
  MARKET_ITEMS.map(m => [m.itemId, m.name])
);
