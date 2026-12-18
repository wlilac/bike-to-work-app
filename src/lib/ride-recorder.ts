import type { LocationSubscription } from 'expo-location';

import {
  RideDistanceTracker,
  type RideDistanceTrackerSnapshot,
} from './ride-distance';
import type { GpsSample } from './ride-tracker';

type LocationStarter = (
  onLocation: (sample: GpsSample) => void,
  onError: (reason: string) => void
) => Promise<LocationSubscription>;

export type RideRecordingState = 'idle' | 'recording' | 'paused' | 'completed';

export type GpsStatus =
  | 'inactive'
  | 'acquiring'
  | 'active'
  | 'error';

export type RideRecorderSnapshot = {
  state: 'recording' | 'paused';
  activeDurationMs: number;
  distance: RideDistanceTrackerSnapshot;
};

export class RideRecorder {
  private distanceTracker = new RideDistanceTracker();
  private subscription: LocationSubscription | null = null;
  private state: RideRecordingState = 'idle';

  private activeDurationMs = 0;
  private recordingStartedAt: number | null = null;

  private gpsStatus: GpsStatus = 'inactive';

  constructor(
    private locationStarter: LocationStarter,
    private now: () => number = Date.now
  ) {}

  getState(): RideRecordingState {
    return this.state;
  }

  getDistanceMeters(): number {
    return this.distanceTracker.getDistanceMeters();
  }

  getDurationSeconds(): number {
    const currentDuration =
      this.state === 'recording'
        ? this.now() - (this.recordingStartedAt ?? this.now())
        : 0;

    return Math.floor(
      (this.activeDurationMs + currentDuration) / 1000
    );
  }

  getGpsStatus(): GpsStatus {
    if (this.state !== 'recording') {
      return 'inactive';
    }

    return this.gpsStatus;
  }

  async start(
    onDistanceUpdate: (distanceMeters: number) => void
  ): Promise<void> {
    if (this.state !== 'idle') {
      throw new Error('A ride has already been started.');
    }

    this.distanceTracker.reset();
    this.activeDurationMs = 0;

    await this.startGpsSubscription(onDistanceUpdate);
  }

  async pause(): Promise<void> {
    if (this.state !== 'recording') {
      throw new Error('Only an active ride can be paused.');
    }

    this.subscription?.remove();
    this.subscription = null;

    this.distanceTracker.discardPreviousSample();

    this.activeDurationMs +=
      this.now() - this.recordingStartedAt!;

    this.recordingStartedAt = null;
    this.state = 'paused';
  }

  async resume(
    onDistanceUpdate: (distanceMeters: number) => void
  ): Promise<void> {
    if (this.state !== 'paused') {
      throw new Error('Only a paused ride can be resumed.');
    }

    await this.startGpsSubscription(onDistanceUpdate);
  }

  stop(): {
    distanceMeters: number;
    durationSeconds: number;
  } {
    if (this.state !== 'recording' && this.state !== 'paused') {
      throw new Error('There is no active ride to stop.');
    }

    if (this.state === 'recording') {
      this.activeDurationMs +=
        this.now() - this.recordingStartedAt!;
    }

    this.subscription?.remove();
    this.subscription = null;

    this.recordingStartedAt = null;
    this.state = 'completed';

    return {
      distanceMeters: this.distanceTracker.getDistanceMeters(),
      durationSeconds: Math.floor(this.activeDurationMs / 1000),
    };
  }

  discard(): void {
    if (this.state !== 'recording' && this.state !== 'paused') {
      throw new Error('There is no active ride to discard.');
    }

    this.subscription?.remove();
    this.subscription = null;

    this.distanceTracker.reset();
    this.activeDurationMs = 0;
    this.recordingStartedAt = null;
    this.state = 'idle';
  }

  private async startGpsSubscription(
    onDistanceUpdate: (distanceMeters: number) => void
  ): Promise<void> {
    this.gpsStatus = 'acquiring';

    this.subscription = await this.locationStarter(
      (sample) => {
        this.gpsStatus = 'active';

        const distance = this.distanceTracker.processSample(sample);
        onDistanceUpdate(distance);
      },
      (reason) => {
        console.error('GPS tracking error:', reason);
        this.gpsStatus = 'error';
      }
    );

    this.recordingStartedAt = this.now();
    this.state = 'recording';
  }

  getSnapshot(): RideRecorderSnapshot {
    if (this.state !== 'recording' && this.state !== 'paused') {
      throw new Error('There is no active ride to snapshot.');
    }

    return {
      state: this.state,
      activeDurationMs:
        this.activeDurationMs +
        (this.state === 'recording'
          ? this.now() - (this.recordingStartedAt ?? this.now())
          : 0),
      distance: this.distanceTracker.getSnapshot(),
    };
  }

  restore(snapshot: RideRecorderSnapshot): void {
    if (this.state !== 'idle') {
      throw new Error('Cannot restore a ride that has already started.');
    }

    if (
      !Number.isFinite(snapshot.activeDurationMs) ||
      snapshot.activeDurationMs < 0
    ) {
      throw new Error('Invalid recording duration snapshot.');
    }

    this.distanceTracker.restore(snapshot.distance);
    this.activeDurationMs = snapshot.activeDurationMs;
    this.recordingStartedAt = null;
    this.state = 'paused';
    this.gpsStatus = 'inactive';
  }
}