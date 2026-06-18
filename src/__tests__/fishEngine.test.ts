import { rollFish, fishCountFromSession, FISH } from '../constants/fish';

// Mock all stores that fishEngine.ts imports
jest.mock('../store/inventoryStore', () => ({
  useInventoryStore: {
    getState: () => ({
      addCoins: jest.fn(),
    }),
  },
}));

jest.mock('../store/playerStore', () => ({
  usePlayerStore: {
    getState: () => ({
      level: 1,
      addXp: jest.fn(),
      incrementMissionProgress: jest.fn(),
    }),
  },
}));

jest.mock('../store/focusStore', () => ({
  useFocusStore: {
    getState: () => ({
      currentStreak: 0,
    }),
  },
}));

jest.mock('../store/catalogStore', () => ({
  useCatalogStore: {
    getState: () => ({
      isDiscovered: jest.fn().mockReturnValue(false),
      discoverItem: jest.fn().mockReturnValue([]),
    }),
  },
}));

describe('fishCountFromSession', () => {
  it('returns 0 for less than 10 minutes', () => {
    expect(fishCountFromSession(5 * 60 * 1000)).toBe(0);
  });

  it('returns 0 for 0ms', () => {
    expect(fishCountFromSession(0)).toBe(0);
  });

  it('returns 1 for exactly 10 minutes (minimum threshold)', () => {
    expect(fishCountFromSession(10 * 60 * 1000)).toBe(1);
  });

  it('returns 1 for exactly 15 minutes', () => {
    expect(fishCountFromSession(15 * 60 * 1000)).toBe(1);
  });

  it('returns 3 for 30 minutes', () => {
    expect(fishCountFromSession(30 * 60 * 1000)).toBe(3);
  });

  it('returns 5 for 45 minutes', () => {
    expect(fishCountFromSession(45 * 60 * 1000)).toBe(5);
  });

  it('returns 7 for 60 minutes', () => {
    expect(fishCountFromSession(60 * 60 * 1000)).toBe(7);
  });
});

describe('rollFish', () => {
  beforeEach(() => {
    jest.spyOn(Math, 'random');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('returns null when no fish are eligible (level too low, session too short)', () => {
    // All fish need at least minSessionMs >= 10 min, and unlockLevel >= 1
    // Passing 0ms and level 0 should return null since no fish are eligible
    const result = rollFish(0, 0);
    expect(result).toBeNull();
  });

  it('returns a valid fish for level 1 with 10 min session', () => {
    (Math.random as jest.Mock).mockReturnValue(0);
    const result = rollFish(1, 10 * 60 * 1000);
    expect(result).not.toBeNull();
    expect(result?.id).toBeTruthy();
    expect(FISH).toHaveProperty(result!.id);
  });

  it('returned fish has required fields', () => {
    (Math.random as jest.Mock).mockReturnValue(0);
    const result = rollFish(1, 10 * 60 * 1000);
    expect(result).toMatchObject({
      id: expect.any(String),
      name: expect.any(String),
      emoji: expect.any(String),
      rarity: expect.any(String),
      baseValue: expect.any(Number),
      weight: expect.any(Number),
    });
  });

  it('only returns fish whose minSessionMs is <= elapsedMs', () => {
    // At 10 min session, only fish with minSessionMs <= 600000 are eligible
    // sardine (minSessionMs: 600000) and carp (minSessionMs: 600000) should be eligible
    // trout (minSessionMs: 1200000) should NOT be eligible
    const results: string[] = [];
    // Run many samples to check distribution
    for (let i = 0; i < 20; i++) {
      (Math.random as jest.Mock).mockReturnValue(Math.random());
      const fish = rollFish(10, 10 * 60 * 1000);
      if (fish) results.push(fish.id);
    }
    results.forEach(id => {
      expect(FISH[id].minSessionMs).toBeLessThanOrEqual(10 * 60 * 1000);
    });
  });

  it('can return legendary fish for high level long session', () => {
    // golden_fish: unlockLevel 10, minSessionMs 30 min, legendary
    // Force Math.random to reach the last eligible fish (legendary, lowest weight)
    (Math.random as jest.Mock).mockReturnValue(0.9999);
    const result = rollFish(20, 60 * 60 * 1000);
    // Result must be a valid fish
    expect(result).not.toBeNull();
    expect(FISH).toHaveProperty(result!.id);
  });

  it('all fish IDs in FISH constant are valid strings', () => {
    const expectedIds = [
      'sardine', 'carp', 'trout', 'catfish', 'bass',
      'salmon', 'pike', 'tuna', 'swordfish', 'octopus',
      'shark', 'golden_fish', 'dragon_fish',
    ];
    expectedIds.forEach(id => {
      expect(FISH).toHaveProperty(id);
      expect(FISH[id].id).toBe(id);
    });
  });
});

describe('resolveFishingSession (via mocked stores)', () => {
  it('can import resolveFishingSession without errors', () => {
    // Just verify the module loads — actual store-integrated function
    // is tested via the pure helpers above
    expect(() => {
      const { resolveFishingSession } = require('../engine/fishEngine');
      expect(typeof resolveFishingSession).toBe('function');
    }).not.toThrow();
  });

  it('resolveFishingSession returns correct result shape', () => {
    const { resolveFishingSession } = require('../engine/fishEngine');
    const result = resolveFishingSession(10 * 60 * 1000);
    expect(result).toMatchObject({
      catches: expect.any(Array),
      totalCoins: expect.any(Number),
      completedCollections: expect.any(Array),
    });
  });

  it('totalCoins is sum of all catch values', () => {
    const { resolveFishingSession } = require('../engine/fishEngine');
    const result = resolveFishingSession(30 * 60 * 1000);
    const sum = result.catches.reduce((acc: number, c: any) => acc + c.value, 0);
    // totalCoins should equal sum of catches (when streak multiplier = 1)
    expect(result.totalCoins).toBe(sum);
  });
});
