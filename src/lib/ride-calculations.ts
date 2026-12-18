import type { AppSettings } from '@/lib/app-settings';

type RideCalculationInput = {
  distanceMeters: number;
  rideTypeCode: string;
  transportModeCode: string;
  settings: AppSettings;
};

export type RideCalculations = {
  distanceKm: number;
  distancePoints: number;
  commuteBonus: number;
  totalPoints: number;
  co2AvoidedKg: number;
};

const COMMUTE_RIDE_TYPES = new Set([
  'commute_work',
  'commute_school',
]);

export function calculateRideStats({
  distanceMeters,
  rideTypeCode,
  transportModeCode,
  settings,
}: RideCalculationInput): RideCalculations {
  const distanceKm = Number(
    (distanceMeters / 1000).toFixed(2)
  );

  const distancePoints = Math.floor(
    distanceKm * settings.points_per_km
  );

  const qualifiesForCommuteBonus =
    COMMUTE_RIDE_TYPES.has(rideTypeCode)

  const commuteBonus = qualifiesForCommuteBonus
    ? settings.points_per_commute
    : 0;

  const co2AvoidedKg =
    transportModeCode === 'car'
      ? distanceKm * settings.car_co2_kg_per_km
      : 0;

  return {
    distanceKm,
    distancePoints,
    commuteBonus,
    totalPoints: distancePoints + commuteBonus,
    co2AvoidedKg,
  };
}
