import { getCropStage, getAvailableCrops, calcPassiveIncome, CROPS } from '../constants/crops';
import type { CropDefinition, Season } from '../constants/crops';

describe('getCropStage', () => {
  const totalMs = 3600000; // 1 hour

  it('returns 0 at 0ms (0%)', () => {
    expect(getCropStage(0, totalMs)).toBe(0);
  });

  it('returns 1 at 25% elapsed (900000ms)', () => {
    expect(getCropStage(900000, totalMs)).toBe(1);
  });

  it('returns 2 at 50% elapsed (1800000ms)', () => {
    expect(getCropStage(1800000, totalMs)).toBe(2);
  });

  it('returns 3 at 75% elapsed (2700000ms)', () => {
    expect(getCropStage(2700000, totalMs)).toBe(3);
  });

  it('returns 4 at 100% elapsed (3600000ms)', () => {
    expect(getCropStage(3600000, totalMs)).toBe(4);
  });

  it('returns 4 when elapsed exceeds total (9999999ms)', () => {
    expect(getCropStage(9999999, totalMs)).toBe(4);
  });

  it('returns 0 for small fractional progress under 25%', () => {
    expect(getCropStage(100000, totalMs)).toBe(0);
  });
});

describe('getAvailableCrops', () => {
  it('returns only wheat for level 1 in spring', () => {
    const crops = getAvailableCrops(1, 'spring');
    const ids = crops.map(c => c.id);
    expect(ids).toContain('wheat');
    expect(ids).not.toContain('carrot');
    expect(ids).not.toContain('potato');
    expect(ids).not.toContain('strawberry');
  });

  it('returns wheat and carrot for level 3 in spring', () => {
    const crops = getAvailableCrops(3, 'spring');
    const ids = crops.map(c => c.id);
    expect(ids).toContain('wheat');
    expect(ids).toContain('carrot');
    expect(ids).not.toContain('potato');
  });

  it('returns only tomato for level 1 in summer', () => {
    const crops = getAvailableCrops(1, 'summer');
    const ids = crops.map(c => c.id);
    expect(ids).toContain('tomato');
    expect(ids).not.toContain('wheat');
    expect(ids).not.toContain('corn');
  });

  it('returns no crops for level 1 in winter except garlic', () => {
    const crops = getAvailableCrops(1, 'winter');
    const ids = crops.map(c => c.id);
    expect(ids).toContain('garlic');
    expect(ids).not.toContain('wheat');
  });

  it('returns grape (perennial) in spring even though it is a fall crop', () => {
    // grape is perennial so it appears in all seasons for high-level players
    const crops = getAvailableCrops(10, 'spring');
    const ids = crops.map(c => c.id);
    expect(ids).toContain('grape');
  });

  it('returns all unlocked spring crops at level 10', () => {
    const crops = getAvailableCrops(10, 'spring');
    const ids = crops.map(c => c.id);
    expect(ids).toContain('wheat');
    expect(ids).toContain('carrot');
    expect(ids).toContain('potato');
    expect(ids).toContain('strawberry');
  });
});

describe('calcPassiveIncome', () => {
  const now = Date.now();
  const oneHourAgo = now - 3600000;

  it('returns correct income for 1 hour of wheat in spring', () => {
    const crop = CROPS['wheat'];
    const income = calcPassiveIncome(crop, 'spring', oneHourAgo, now, 1);
    // wheat: 3 coins/hour, 1 hour elapsed, multiplier 1
    expect(income).toBe(3);
  });

  it('applies streak multiplier correctly', () => {
    const crop = CROPS['wheat'];
    const incomeNormal = calcPassiveIncome(crop, 'spring', oneHourAgo, now, 1);
    const incomeStreak = calcPassiveIncome(crop, 'spring', oneHourAgo, now, 1.5);
    expect(incomeStreak).toBe(Math.floor(incomeNormal * 1.5));
  });

  it('caps accumulation at 48 hours', () => {
    const crop = CROPS['wheat'];
    const veryLongAgo = now - 100 * 3600000; // 100 hours ago
    const fortyEightHoursAgo = now - 48 * 3600000;
    const incomeMax = calcPassiveIncome(crop, 'spring', fortyEightHoursAgo, now, 1);
    const incomeLong = calcPassiveIncome(crop, 'spring', veryLongAgo, now, 1);
    expect(incomeLong).toBe(incomeMax);
  });

  it('returns 0 for out-of-season non-perennial crop', () => {
    const crop = CROPS['wheat']; // wheat is spring only
    const income = calcPassiveIncome(crop, 'summer', oneHourAgo, now, 1);
    expect(income).toBe(0);
  });

  it('returns 0 for a crop in winter with winterMultiplier 0', () => {
    const crop = CROPS['wheat']; // wheat winterMultiplier: 0
    const income = calcPassiveIncome(crop, 'winter', oneHourAgo, now, 1);
    expect(income).toBe(0);
  });

  it('applies winter multiplier for perennial crops (grape)', () => {
    const crop = CROPS['grape']; // winterMultiplier: 0.5, passiveIncomePerHour: 10
    const income = calcPassiveIncome(crop, 'winter', oneHourAgo, now, 1);
    // 10 * 1 hour * 0.5 = 5
    expect(income).toBe(5);
  });

  it('returns 0 for zero elapsed time', () => {
    const crop = CROPS['wheat'];
    const income = calcPassiveIncome(crop, 'spring', now, now, 1);
    expect(income).toBe(0);
  });
});

describe('CROPS data integrity', () => {
  it('all crops have required fields', () => {
    Object.values(CROPS).forEach(crop => {
      expect(crop.id).toBeTruthy();
      expect(crop.name).toBeTruthy();
      expect(crop.sessionDurationMs).toBeGreaterThan(0);
      expect(crop.passiveIncomePerHour).toBeGreaterThan(0);
      expect(crop.unlockLevel).toBeGreaterThanOrEqual(1);
    });
  });

  it('wheat sessionDurationMs is 15 minutes (900000ms)', () => {
    expect(CROPS['wheat'].sessionDurationMs).toBe(15 * 60 * 1000);
  });

  it('tomato sessionDurationMs is 15 minutes (900000ms)', () => {
    expect(CROPS['tomato'].sessionDurationMs).toBe(15 * 60 * 1000);
  });
});
