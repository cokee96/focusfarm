import { formatDuration, formatCoins } from '../utils/timeUtils';

describe('formatDuration', () => {
  it('returns "00:00" for 0ms', () => {
    expect(formatDuration(0)).toBe('00:00');
  });

  it('returns "01:00" for 60000ms (1 min)', () => {
    expect(formatDuration(60000)).toBe('01:00');
  });

  it('returns "1h 00m" for 3600000ms (1 hour)', () => {
    expect(formatDuration(3600000)).toBe('1h 00m');
  });

  it('returns "01:30" for 90000ms (1 min 30 sec)', () => {
    expect(formatDuration(90000)).toBe('01:30');
  });

  it('returns "00:45" for 45 seconds', () => {
    expect(formatDuration(45000)).toBe('00:45');
  });

  it('returns "2h 30m" for 2.5 hours', () => {
    expect(formatDuration(2.5 * 3600000)).toBe('2h 30m');
  });

  it('returns "00:59" for 59 seconds', () => {
    expect(formatDuration(59000)).toBe('00:59');
  });
});

describe('formatCoins', () => {
  it('returns "0" for 0', () => {
    expect(formatCoins(0)).toBe('0');
  });

  it('returns string for small number', () => {
    expect(formatCoins(500)).toBe('500');
  });

  it('returns "1.5K" for 1500', () => {
    expect(formatCoins(1500)).toBe('1.5K');
  });

  it('returns "1.0M" for 1000000', () => {
    expect(formatCoins(1000000)).toBe('1.0M');
  });

  it('returns "2.5K" for 2500', () => {
    expect(formatCoins(2500)).toBe('2.5K');
  });

  it('handles exact 1000', () => {
    expect(formatCoins(1000)).toBe('1.0K');
  });

  it('handles exact 1000000', () => {
    expect(formatCoins(1000000)).toBe('1.0M');
  });
});
