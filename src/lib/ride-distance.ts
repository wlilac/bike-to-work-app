import {
  calculateDistanceMeters,
  type GpsCoordinate,
} from './distance';

import type { GpsSample } from './ride-tracker';

const MAX_GPS_ACCURACY_METERS = 25;
const MIN_REPORTED_SPEED_MPS = 0.5;

export class RideDistanceTracker {
  private previousSample: GpsSample | null = null;
  private totalDistanceMeters = 0;

  processSample(sample: GpsSample): number {
    const accuracy = sample.accuracy;

    if (
      accuracy === null ||
      accuracy > MAX_GPS_ACCURACY_METERS
    ) {
      this.previousSample = null;
      return this.totalDistanceMeters;
    }

    if (
      sample.speed !== null &&
      sample.speed < MIN_REPORTED_SPEED_MPS
    ) {
      this.previousSample = sample;
      return this.totalDistanceMeters;
    }

    if (this.previousSample === null) {
      this.previousSample = sample;
      return this.totalDistanceMeters;
    }

    const previousCoordinate: GpsCoordinate = {
      latitude: this.previousSample.latitude,
      longitude: this.previousSample.longitude,
    };

    const currentCoordinate: GpsCoordinate = {
      latitude: sample.latitude,
      longitude: sample.longitude,
    };

    const movement = calculateDistanceMeters(
      previousCoordinate,
      currentCoordinate
    );

    const minimumReliableMovement =
      (this.previousSample.accuracy ?? 0) + accuracy;

    if (movement >= minimumReliableMovement) {
      this.totalDistanceMeters += movement;
      this.previousSample = sample;
    }

    return this.totalDistanceMeters;
  }

  getDistanceMeters(): number {
    return this.totalDistanceMeters;
  }

  reset(): void {
    this.previousSample = null;
    this.totalDistanceMeters = 0;
  }

  discardPreviousSample(): void {
    this.previousSample = null;
  }

  getSnapshot(): RideDistanceTrackerSnapshot {
    return {
      totalDistanceMeters: this.totalDistanceMeters,
    };
  }

  restore(snapshot: RideDistanceTrackerSnapshot): void {
    if (
      !Number.isFinite(snapshot.totalDistanceMeters) ||
      snapshot.totalDistanceMeters < 0
    ) {
      throw new Error('Invalid distance tracker snapshot.');
    }

    this.totalDistanceMeters = snapshot.totalDistanceMeters;

    // Never connect GPS samples across an app interruption.
    this.previousSample = null;
  }
}

export type RideDistanceTrackerSnapshot = {
  totalDistanceMeters: number;
};

