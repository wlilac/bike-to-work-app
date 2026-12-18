import type { Database } from '@/types/database.types';

export type RideTypeId = string;
export type RideStatusId = string;
export type TransportModeId = string;

export type CompletedRideInput = {
  id: string;
  ride_type: RideTypeId;
  alternative_transport_mode: TransportModeId;
  started_at: string;
  ended_at: string;
  distance_km: number;
  duration_seconds: number;
  co2_avoided_kg: number;
  points: number;
};

export type Ride =
  Database['public']['Tables']['rides']['Row'];