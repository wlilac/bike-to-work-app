import { RideRecorder } from './ride-recorder';
import { startForegroundLocationTracking } from './ride-tracker';

export function createRideRecorder(): RideRecorder {
  return new RideRecorder(startForegroundLocationTracking);
}