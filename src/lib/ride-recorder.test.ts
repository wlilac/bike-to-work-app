import { describe, expect, it } from 'vitest';

import { RideRecorder } from './ride-recorder';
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

function createFakeLocationStarter() {
  let callback: ((sample: GpsSample) => void) | null = null;

  const locationStarter = async (
    onLocation: (sample: GpsSample) => void
  ) => {
    callback = onLocation;

    return {
      remove: () => {
        callback = null;
      },
    };
  };

  return {
    locationStarter,
    sendSample: (sample: GpsSample) => {
      callback?.(sample);
    },
  };
}

describe('RideRecorder', () => {
  it('preserves accumulated distance when paused', async () => {
    const fakeGps = createFakeLocationStarter();
    const recorder = new RideRecorder(fakeGps.locationStarter);

    await recorder.start(() => {});

    fakeGps.sendSample(createSample(-17.3935));
    fakeGps.sendSample(createSample(-17.3936));

    const distanceBeforePause = recorder.getDistanceMeters();

    await recorder.pause();

    expect(recorder.getDistanceMeters()).toBe(distanceBeforePause);
    expect(recorder.getState()).toBe('paused');
  });

  it('preserves distance and ignores movement during a pause', async () => {
    const fakeGps = createFakeLocationStarter();
    const recorder = new RideRecorder(fakeGps.locationStarter);

    await recorder.start(() => {});

    fakeGps.sendSample(createSample(-17.3935));
    fakeGps.sendSample(createSample(-17.3936));

    const distanceBeforePause = recorder.getDistanceMeters();

    await recorder.pause();
    await recorder.resume(() => {});

    // This distant sample establishes a new starting point.
    fakeGps.sendSample(createSample(-17.4000));

    expect(recorder.getDistanceMeters()).toBe(distanceBeforePause);

    // Only movement after the new starting point should count.
    fakeGps.sendSample(createSample(-17.4001));

    expect(recorder.getDistanceMeters()).toBeGreaterThan(
      distanceBeforePause + 10
    );
    expect(recorder.getState()).toBe('recording');
  });

  it('excludes paused time from active duration', async () => {
    let currentTime = 1_000;

    const fakeGps = createFakeLocationStarter();
    const recorder = new RideRecorder(
      fakeGps.locationStarter,
      () => currentTime
    );

    await recorder.start(() => {});

    currentTime = 6_000;
    await recorder.pause();

    // Simulate a 100-second stop.
    currentTime = 106_000;
    await recorder.resume(() => {});

    // Three more seconds of active recording.
    currentTime = 109_000;

    const result = recorder.stop();

    expect(result.durationSeconds).toBe(8);
  });

  it('can be stopped while paused', async () => {
    let currentTime = 1_000;

    const fakeGps = createFakeLocationStarter();
    const recorder = new RideRecorder(
      fakeGps.locationStarter,
      () => currentTime
    );

    await recorder.start(() => {});

    fakeGps.sendSample(createSample(-17.3935));
    fakeGps.sendSample(createSample(-17.3936));

    const distanceBeforePause = recorder.getDistanceMeters();

    currentTime = 6_000;
    await recorder.pause();

    // The user remains stopped for another minute.
    currentTime = 66_000;

    const result = recorder.stop();

    expect(result.distanceMeters).toBe(distanceBeforePause);
    expect(result.durationSeconds).toBe(5);
    expect(recorder.getState()).toBe('completed');
  });
});