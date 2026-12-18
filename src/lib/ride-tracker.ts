import * as Location from 'expo-location';

export type GpsSample = {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  timestamp: number;
  speed: number | null;
};

export type LocationTrackingErrorCode =
  | 'permission_denied'
  | 'permission_settings_required'
  | 'services_disabled';

export class LocationTrackingError extends Error {
  constructor(
    public code: LocationTrackingErrorCode,
    message: string
  ) {
    super(message);
    this.name = 'LocationTrackingError';
  }
}

export async function startForegroundLocationTracking(
  onLocation: (sample: GpsSample) => void,
  onError: (reason: string) => void
): Promise<Location.LocationSubscription> {
  const permission =
    await Location.requestForegroundPermissionsAsync();

  if (!permission.granted) {
    if (!permission.canAskAgain) {
      throw new LocationTrackingError(
        'permission_settings_required',
        'Location permission must be enabled in device settings.'
      );
    }

    throw new LocationTrackingError(
      'permission_denied',
      'Location permission was denied.'
    );
  }

  const servicesEnabled =
    await Location.hasServicesEnabledAsync();

  if (!servicesEnabled) {
    throw new LocationTrackingError(
      'services_disabled',
      'Location services are disabled on this device.'
    );
  }

  return Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy.High,
      timeInterval: 2000,
      distanceInterval: 3,
    },
    (location) => {
      const sample: GpsSample = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
        timestamp: location.timestamp,
        speed: location.coords.speed,
      };

      onLocation(sample);
    },
    onError
  );
}
