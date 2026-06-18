import { calcWoodFromSession, calcMineDrops } from '../engine/resourceEngine';

// Mock all store imports so resourceEngine can be imported in isolation
jest.mock('../store/inventoryStore', () => ({
  useInventoryStore: {
    getState: () => ({
      addItem: jest.fn(),
    }),
  },
}));

jest.mock('../store/playerStore', () => ({
  usePlayerStore: {
    getState: () => ({
      addXp: jest.fn(),
    }),
  },
}));

describe('calcWoodFromSession', () => {
  it('returns 0 for less than 15 minutes', () => {
    expect(calcWoodFromSession(14 * 60 * 1000)).toBe(0);
  });

  it('returns 1 for exactly 15 minutes', () => {
    expect(calcWoodFromSession(15 * 60 * 1000)).toBe(1);
  });

  it('returns 3 for exactly 30 minutes', () => {
    expect(calcWoodFromSession(30 * 60 * 1000)).toBe(3);
  });

  it('returns 7 for 1 hour', () => {
    expect(calcWoodFromSession(60 * 60 * 1000)).toBe(7);
  });

  it('returns 0 for 0ms', () => {
    expect(calcWoodFromSession(0)).toBe(0);
  });

  it('returns 5 for 45 minutes', () => {
    expect(calcWoodFromSession(45 * 60 * 1000)).toBe(5);
  });
});

describe('calcMineDrops', () => {
  // Use a fixed seed approach by spying on Math.random
  beforeEach(() => {
    jest.spyOn(Math, 'random');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('returns empty object for 0ms elapsed', () => {
    const drops = calcMineDrops(0, 1);
    expect(drops).toEqual({});
  });

  it('returns drops after 15 minutes (1 roll) at mine level 1', () => {
    (Math.random as jest.Mock).mockReturnValue(0);
    const drops = calcMineDrops(15 * 60 * 1000, 1);
    expect(Object.keys(drops).length).toBeGreaterThan(0);
    const validResources = ['stone', 'coal', 'iron', 'copper', 'gold', 'gem', 'crystal'];
    Object.keys(drops).forEach(key => {
      expect(validResources).toContain(key);
    });
  });

  it('returns empty for sessions under 15 minutes', () => {
    (Math.random as jest.Mock).mockReturnValue(0);
    const drops = calcMineDrops(10 * 60 * 1000, 1);
    expect(drops).toEqual({});
  });

  it('returns more drops for longer session (more rolls)', () => {
    // 60 minutes = 7 rolls vs 15 minutes = 1 roll
    (Math.random as jest.Mock).mockReturnValue(0.1);
    const shortDrops = calcMineDrops(15 * 60 * 1000, 5);   // 1 roll
    const longDrops = calcMineDrops(60 * 60 * 1000, 5);    // 7 rolls
    const shortTotal = Object.values(shortDrops).reduce((a, b) => a + b, 0);
    const longTotal = Object.values(longDrops).reduce((a, b) => a + b, 0);
    expect(longTotal).toBeGreaterThan(shortTotal);
  });

  it('level 1-5 produces only stone and coal', () => {
    (Math.random as jest.Mock).mockReturnValue(0);
    const drops = calcMineDrops(60 * 60 * 1000, 1); // 7 rolls, level 1
    const validForLevel1 = ['stone', 'coal'];
    Object.keys(drops).forEach(key => {
      expect(validForLevel1).toContain(key);
    });
  });

  it('level 6-10 can produce iron and copper', () => {
    (Math.random as jest.Mock).mockReturnValue(0.65);
    const drops = calcMineDrops(15 * 60 * 1000, 6); // 1 roll, level 6
    expect(drops).toHaveProperty('iron');
  });

  it('level 16-20 produces gold', () => {
    (Math.random as jest.Mock).mockReturnValue(0.35);
    const drops = calcMineDrops(15 * 60 * 1000, 16); // 1 roll, level 16
    expect(drops).toHaveProperty('gold');
  });

  it('level 26-30 can produce crystal', () => {
    (Math.random as jest.Mock).mockReturnValue(0.85);
    const drops = calcMineDrops(15 * 60 * 1000, 26); // 1 roll, level 26
    expect(drops).toHaveProperty('crystal');
  });

  it('uses level 26-30 table for level 30', () => {
    (Math.random as jest.Mock).mockReturnValue(0);
    const drops = calcMineDrops(15 * 60 * 1000, 30);
    const validForHighLevel = ['gold', 'gem', 'crystal'];
    Object.keys(drops).forEach(key => {
      expect(validForHighLevel).toContain(key);
    });
  });
});
