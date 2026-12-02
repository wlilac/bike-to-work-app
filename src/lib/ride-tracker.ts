import * as Location from 'expo-location';

export type GpsSample = {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  timestamp: number;
  speed: number | null;
};

export async function startForegroundLocationTracking(
  onLocation: (sample: GpsSample) => void
): Promise<Location.LocationSubscription> {
  const { status } =
    await Location.requestForegroundPermissionsAsync();

  if (status !== 'granted') {
    throw new Error('Location permission was not granted.');
  }

  const subscription = await Location.watchPositionAsync(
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
    }
  );

  return subscription;
}
