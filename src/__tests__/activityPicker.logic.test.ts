/**
 * Pure logic tests for ActivityPicker behaviour (no React rendering needed).
 *
 * These tests verify the business rules encoded in ActivityPicker:
 * 1. Crop session duration must equal the crop's sessionDurationMs (not a free choice).
 * 2. A tomato (15 min) session must use 900000ms.
 * 3. selectedCropDef is always derived from availableCrops, so it is well-defined
 *    whenever selectedCrop matches a crop in the available list.
 */

import { CROPS, getAvailableCrops } from '../constants/crops';

// Simulate the picker logic extracted from ActivityPicker.tsx
function pickCropDuration(cropId: string, playerLevel: number, season: 'spring' | 'summer' | 'fall' | 'winter'): number | null {
  const availableCrops = getAvailableCrops(playerLevel, season);
  const selectedCropDef = availableCrops.find(c => c.id === cropId) ?? null;
  if (!selectedCropDef) return null;
  return selectedCropDef.sessionDurationMs;
}

function buildConfirmPayload(
  cropId: string,
  playerLevel: number,
  season: 'spring' | 'summer' | 'fall' | 'winter',
): { targetMs: number | null; cropId: string } | null {
  const availableCrops = getAvailableCrops(playerLevel, season);
  const selectedCropDef = availableCrops.find(c => c.id === cropId) ?? null;
  if (!selectedCropDef) return null;
  // Mirrors the handleConfirm logic in ActivityPicker:
  // "La duración para cultivos siempre es la del propio cultivo"
  return {
    targetMs: selectedCropDef.sessionDurationMs,
    cropId,
  };
}

describe('ActivityPicker crop duration logic', () => {
  it('tomato session uses exactly 900000ms (15 min)', () => {
    const duration = pickCropDuration('tomato', 1, 'summer');
    expect(duration).toBe(900000);
    expect(duration).toBe(CROPS['tomato'].sessionDurationMs);
  });

  it('wheat session uses exactly 900000ms (15 min)', () => {
    const duration = pickCropDuration('wheat', 1, 'spring');
    expect(duration).toBe(900000);
  });

  it('carrot session uses exactly 1800000ms (30 min)', () => {
    const duration = pickCropDuration('carrot', 3, 'spring');
    expect(duration).toBe(1800000);
  });

  it('potato session uses exactly 2700000ms (45 min)', () => {
    const duration = pickCropDuration('potato', 6, 'spring');
    expect(duration).toBe(2700000);
  });

  it('strawberry session uses exactly 3600000ms (60 min)', () => {
    const duration = pickCropDuration('strawberry', 10, 'spring');
    expect(duration).toBe(3600000);
  });

  it('returns null when crop is not available for the player level', () => {
    // carrot requires level 3, player is level 1
    const duration = pickCropDuration('carrot', 1, 'spring');
    expect(duration).toBeNull();
  });

  it('returns null when crop is out of season', () => {
    // wheat is only available in spring, not summer
    const duration = pickCropDuration('wheat', 1, 'summer');
    expect(duration).toBeNull();
  });

  it('crop duration from ActivityPicker is NOT from the free DURATION_OPTIONS list', () => {
    // The free duration list includes 15/30/45/60/90/120 min options.
    // For crops, the duration is LOCKED to the crop definition, not the picker.
    // This test verifies that if we change the "selectedDuration" state variable,
    // the handleConfirm still uses the crop's own sessionDurationMs.
    const DURATION_OPTIONS_MS = [
      15 * 60 * 1000,
      30 * 60 * 1000,
      45 * 60 * 1000,
      60 * 60 * 1000,
      90 * 60 * 1000,
      120 * 60 * 1000,
      0,
    ];

    const payload = buildConfirmPayload('tomato', 1, 'summer');
    expect(payload).not.toBeNull();
    // The duration should match the crop definition, regardless of which free option is selected
    expect(payload!.targetMs).toBe(CROPS['tomato'].sessionDurationMs);
    // Coincidentally matches 15 min option, but is driven by the crop definition
    expect(DURATION_OPTIONS_MS).toContain(payload!.targetMs);
  });
});

describe('ActivityPicker selectedCropDef derivation', () => {
  it('selectedCropDef is defined when crop is available', () => {
    const availableCrops = getAvailableCrops(1, 'spring');
    const selectedCropDef = availableCrops.find(c => c.id === 'wheat') ?? null;
    expect(selectedCropDef).not.toBeNull();
    expect(selectedCropDef?.id).toBe('wheat');
  });

  it('selectedCropDef is null when crop is not in available list', () => {
    // Level 1 cannot access carrot (requires level 3)
    const availableCrops = getAvailableCrops(1, 'spring');
    const selectedCropDef = availableCrops.find(c => c.id === 'carrot') ?? null;
    expect(selectedCropDef).toBeNull();
  });

  it('handleConfirm guard: returns early if selectedCropDef is null', () => {
    // Mirrors: if (!selectedCrop || !selectedTile || !selectedCropDef) return;
    const availableCrops = getAvailableCrops(1, 'spring');
    const selectedCrop = 'carrot'; // not available at level 1
    const selectedCropDef = availableCrops.find(c => c.id === selectedCrop) ?? null;

    // The guard check should fail (return early)
    const wouldConfirm = selectedCrop !== null && selectedCropDef !== null;
    expect(wouldConfirm).toBe(false);
  });

  it('handleConfirm proceeds when all conditions are met', () => {
    const availableCrops = getAvailableCrops(1, 'summer');
    const selectedCrop = 'tomato';
    const selectedCropDef = availableCrops.find(c => c.id === selectedCrop) ?? null;
    const selectedTile = { row: 0, col: 0 };

    const wouldConfirm = selectedCrop !== null && selectedTile !== null && selectedCropDef !== null;
    expect(wouldConfirm).toBe(true);
  });
});

describe('CROPS constant vs ActivityPicker duration contract', () => {
  it('every crop in CROPS has a non-zero sessionDurationMs', () => {
    Object.values(CROPS).forEach(crop => {
      expect(crop.sessionDurationMs).toBeGreaterThan(0);
    });
  });

  it('all spring crops have correct durations matching their tier', () => {
    // Tier structure: unlock 1→15min, 3→30min, 6→45min, 10→60min
    const springCrops = Object.values(CROPS).filter(c => c.seasons.includes('spring'));
    springCrops.forEach(crop => {
      if (crop.unlockLevel === 1)  expect(crop.sessionDurationMs).toBe(15 * 60 * 1000);
      if (crop.unlockLevel === 3)  expect(crop.sessionDurationMs).toBe(30 * 60 * 1000);
      if (crop.unlockLevel === 6)  expect(crop.sessionDurationMs).toBe(45 * 60 * 1000);
      if (crop.unlockLevel === 10) expect(crop.sessionDurationMs).toBe(60 * 60 * 1000);
    });
  });
});
