import { describe, expect, it } from 'vitest';

import { calculateDistanceMeters } from './distance';

describe('calculateDistanceMeters', () => {
  it('returns zero when both coordinates are identical', () => {
    const point = {
      latitude: -17.3935,
      longitude: -66.1570,
    };

    expect(calculateDistanceMeters(point, point)).toBe(0);
  });

  it('calculates the distance between two different coordinates', () => {
    const start = {
      latitude: 0,
      longitude: 0,
    };

    const end = {
      latitude: 0,
      longitude: 1,
    };

    // One degree of longitude at the equator is approximately 111.2 km.
    expect(calculateDistanceMeters(start, end)).toBeCloseTo(111_195, -1);
  });

  it('returns the same distance regardless of coordinate order', () => {
    const start = {
      latitude: -17.3935,
      longitude: -66.1570,
    };

    const end = {
      latitude: -17.3900,
      longitude: -66.1500,
    };

    const forward = calculateDistanceMeters(start, end);
    const backward = calculateDistanceMeters(end, start);

    expect(forward).toBeCloseTo(backward, 6);
  });
});