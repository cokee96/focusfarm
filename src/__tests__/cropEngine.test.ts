/**
 * Tests for cropEngine.ts
 *
 * cropEngine functions depend heavily on Zustand stores, so we mock them
 * to test the logic in isolation.
 */

// ---- Store mocks ----
const mockGetTiles = jest.fn();
const mockCollectPassiveIncome = jest.fn();
const mockAddCoins = jest.fn();
const mockGetStreak = jest.fn();

jest.mock('../store/farmStore', () => ({
  useFarmStore: {
    getState: () => ({
      tiles: mockGetTiles(),
      collectPassiveIncome: mockCollectPassiveIncome,
      plantCrop: jest.fn(),
      establishCrop: jest.fn(),
      killCrop: jest.fn(),
    }),
  },
}));

jest.mock('../store/inventoryStore', () => ({
  useInventoryStore: {
    getState: () => ({
      addCoins: mockAddCoins,
    }),
  },
}));

jest.mock('../store/playerStore', () => ({
  usePlayerStore: {
    getState: () => ({
      level: 5,
      addXp: jest.fn(),
      incrementMissionProgress: jest.fn(),
      incrementSkill: jest.fn(),
    }),
  },
}));

jest.mock('../store/focusStore', () => ({
  useFocusStore: {
    getState: () => ({
      currentStreak: mockGetStreak(),
    }),
  },
}));

jest.mock('../utils/feedback', () => ({
  feedbackPlant: jest.fn(),
}));

// ---- Import after mocks ----
import { collectFarmIncome } from '../engine/cropEngine';

describe('collectFarmIncome', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns 0 when no passive income is generated', () => {
    mockGetStreak.mockReturnValue(0);
    mockCollectPassiveIncome.mockReturnValue(0);
    const result = collectFarmIncome();
    expect(result).toBe(0);
    expect(mockAddCoins).not.toHaveBeenCalled();
  });

  it('returns earned coins when passive income is positive', () => {
    mockGetStreak.mockReturnValue(0);
    mockCollectPassiveIncome.mockReturnValue(42);
    const result = collectFarmIncome();
    expect(result).toBe(42);
    expect(mockAddCoins).toHaveBeenCalledWith(42);
  });

  it('applies 1.5x multiplier when streak >= 7', () => {
    mockGetStreak.mockReturnValue(7);
    mockCollectPassiveIncome.mockReturnValue(30);
    collectFarmIncome();
    // collectPassiveIncome should be called with multiplier 1.5
    expect(mockCollectPassiveIncome).toHaveBeenCalledWith(1.5);
  });

  it('applies 1x multiplier when streak < 7', () => {
    mockGetStreak.mockReturnValue(3);
    mockCollectPassiveIncome.mockReturnValue(10);
    collectFarmIncome();
    expect(mockCollectPassiveIncome).toHaveBeenCalledWith(1);
  });

  it('applies 1x multiplier when streak is exactly 6', () => {
    mockGetStreak.mockReturnValue(6);
    mockCollectPassiveIncome.mockReturnValue(10);
    collectFarmIncome();
    expect(mockCollectPassiveIncome).toHaveBeenCalledWith(1);
  });

  it('applies 1.5x multiplier when streak is exactly 7', () => {
    mockGetStreak.mockReturnValue(7);
    mockCollectPassiveIncome.mockReturnValue(10);
    collectFarmIncome();
    expect(mockCollectPassiveIncome).toHaveBeenCalledWith(1.5);
  });

  it('does not add coins when earned is 0', () => {
    mockGetStreak.mockReturnValue(10);
    mockCollectPassiveIncome.mockReturnValue(0);
    collectFarmIncome();
    expect(mockAddCoins).not.toHaveBeenCalled();
  });

  it('applies high streak multiplier for streak = 100', () => {
    mockGetStreak.mockReturnValue(100);
    mockCollectPassiveIncome.mockReturnValue(50);
    collectFarmIncome();
    expect(mockCollectPassiveIncome).toHaveBeenCalledWith(1.5);
  });
});
