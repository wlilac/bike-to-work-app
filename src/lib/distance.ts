export type GpsCoordinate = {
  latitude: number;
  longitude: number;
};

const EARTH_RADIUS_METERS = 6_371_000;

export function calculateDistanceMeters(
  start: GpsCoordinate,
  end: GpsCoordinate
): number {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

  const latitude1 = toRadians(start.latitude);
  const latitude2 = toRadians(end.latitude);

  const latitudeDifference = toRadians(
    end.latitude - start.latitude
  );
  const longitudeDifference = toRadians(
    end.longitude - start.longitude
  );

  const haversine =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(latitude1) *
      Math.cos(latitude2) *
      Math.sin(longitudeDifference / 2) ** 2;

  const centralAngle =
    2 * Math.atan2(
      Math.sqrt(haversine),
      Math.sqrt(1 - haversine)
    );

  return EARTH_RADIUS_METERS * centralAngle;
}
