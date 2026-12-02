import { describe, expect, it } from 'vitest';

import { RideDistanceTracker } from './ride-distance';
import type { GpsSample } from './ride-tracker';

function createSample(
  latitude: number,
  overrides: Partial<GpsSample> = {}
): GpsSample {
  return {
    latitude,
    longitude: -66.157,
    accuracy: 5,
    timestamp: Date.now(),
    speed: 3,
    ...overrides,
  };
}

describe('RideDistanceTracker', () => {
  it('starts with zero distance', () => {
    const tracker = new RideDistanceTracker();

    expect(tracker.getDistanceMeters()).toBe(0);
  });

  it('does not count the first GPS sample as movement', () => {
    const tracker = new RideDistanceTracker();

    tracker.processSample(createSample(-17.3935));

    expect(tracker.getDistanceMeters()).toBe(0);
  });

  it('adds distance between valid GPS samples', () => {
    const tracker = new RideDistanceTracker();

    tracker.processSample(createSample(-17.3935));
    const distance = tracker.processSample(createSample(-17.3936));

    expect(distance).toBeGreaterThan(10);
    expect(distance).toBeLessThan(12);
  });

  it('does not count a sample with poor GPS accuracy', () => {
    const tracker = new RideDistanceTracker();

    tracker.processSample(createSample(-17.3935));

    tracker.processSample(
      createSample(-17.3945, { accuracy: 50 })
    );

    expect(tracker.getDistanceMeters()).toBe(0);
  });

  it('resets distance and its previous GPS sample', () => {
    const tracker = new RideDistanceTracker();

    tracker.processSample(createSample(-17.3935));
    tracker.processSample(createSample(-17.3936));

    tracker.reset();

    expect(tracker.getDistanceMeters()).toBe(0);

    tracker.processSample(createSample(-17.3940));

    expect(tracker.getDistanceMeters()).toBe(0);
  });

  it('does not accumulate small stationary GPS fluctuations', () => {
    const tracker = new RideDistanceTracker();

    const startTime = 1_800_000_000_000;

    const stationaryReadings = [
      -17.39350,
      -17.39355,
      -17.39348,
      -17.39353,
      -17.39347,
      -17.39352,
    ].map((latitude, index) =>
      createSample(latitude, {
        timestamp: startTime + index * 2000,
        speed: 0,
      })
    );

    stationaryReadings.forEach((sample) => {
      tracker.processSample(sample);
    });

    expect(tracker.getDistanceMeters()).toBe(0);
  });

  it('eventually recognizes slow, continuous movement', () => {
    const tracker = new RideDistanceTracker();

    const startTime = 1_800_000_000_000;

    const movingReadings = [
      -17.39350,
      -17.39352,
      -17.39354,
      -17.39356,
      -17.39358,
      -17.39360,
    ].map((latitude, index) =>
      createSample(latitude, {
        timestamp: startTime + index * 2000,
        speed: 1.1,
      })
    );

    movingReadings.forEach((sample) => {
      tracker.processSample(sample);
    });

    expect(tracker.getDistanceMeters()).toBeGreaterThan(10);
  });

  it('rejects sustained GPS drift when reported speed is zero', () => {
    const tracker = new RideDistanceTracker();
    const startTime = 1_800_000_000_000;

    const stationaryReadings = [
      -17.39350,
      -17.39352,
      -17.39354,
      -17.39356,
      -17.39358,
      -17.39360,
      -17.39362,
      -17.39364,
    ].map((latitude, index) =>
      createSample(latitude, {
        timestamp: startTime + index * 2000,
        speed: 0,
      })
    );

    stationaryReadings.forEach((sample) => {
      tracker.processSample(sample);
    });

    expect(tracker.getDistanceMeters()).toBe(0);
  });

  it('calculates distance when GPS speed is unavailable', () => {
    const tracker = new RideDistanceTracker();

    tracker.processSample(
      createSample(-17.3935, { speed: null })
    );

    const distance = tracker.processSample(
      createSample(-17.3936, { speed: null })
    );

    expect(distance).toBeGreaterThan(10);
    expect(distance).toBeLessThan(12);
  });

  it('re-establishes its starting point after poor GPS accuracy', () => {
    const tracker = new RideDistanceTracker();

    tracker.processSample(createSample(-17.3935));

    tracker.processSample(
      createSample(-17.3945, { accuracy: 50 })
    );

    const distance = tracker.processSample(
      createSample(-17.3940)
    );

    expect(distance).toBe(0);
  });

  it('begins tracking movement after a stationary period', () => {
    const tracker = new RideDistanceTracker();

    const readings = [
      { latitude: -17.39350, speed: 0 },
      { latitude: -17.39352, speed: 0 },
      { latitude: -17.39348, speed: 0 },
      { latitude: -17.39350, speed: 0 },
      { latitude: -17.39352, speed: 1.1 },
      { latitude: -17.39354, speed: 1.1 },
      { latitude: -17.39356, speed: 1.1 },
      { latitude: -17.39358, speed: 1.1 },
      { latitude: -17.39360, speed: 1.1 },
    ];

    readings.forEach((reading, index) => {
      tracker.processSample(
        createSample(reading.latitude, {
          timestamp: 1_800_000_000_000 + index * 2000,
          speed: reading.speed,
        })
      );
    });

    expect(tracker.getDistanceMeters()).toBeGreaterThan(8);
  });
});