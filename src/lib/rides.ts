import { supabase } from '@/lib/supabase';

import type { CompletedRideInput, Ride } from '@/types/ride';

export async function submitCompletedRide(
  ride: CompletedRideInput
): Promise<Ride> {
  const { data, error } = await supabase
    .from('rides')
    .insert(ride)
    .select()
    .single();

  if (!error && data) {
    return data as Ride;
  }

  if (error?.code === '23505') {
    // A previous attempt may already have saved this ride.
    const { data: existingRide, error: lookupError } = await supabase
      .from('rides')
      .select()
      .eq('id', ride.id)
      .maybeSingle();

    if (lookupError) throw lookupError;

    if (existingRide) {
      const sameRide =
        existingRide.ride_type === ride.ride_type &&
        existingRide.alternative_transport_mode ===
          ride.alternative_transport_mode &&
        existingRide.started_at === ride.started_at &&
        existingRide.ended_at === ride.ended_at &&
        Number(existingRide.distance_km) === ride.distance_km &&
        existingRide.duration_seconds === ride.duration_seconds &&
        Number(existingRide.co2_avoided_kg) === ride.co2_avoided_kg &&
        existingRide.points === ride.points;

      if (sameRide) {
        return existingRide as Ride;
      }

      throw new Error(
        'Este identificador ya corresponde a otro trayecto.'
      );
    }
  }

  if (error) throw error;

  throw new Error('The ride could not be saved.');
}

export async function getMyRides() {
  const { data, error } = await supabase
    .from('rides')
    .select(`
      *,
      ride_type_details:ride_types(name, description),
      transport_mode_details:transport_modes(name)
    `)
    .order('started_at', { ascending: false });

  if (error) {
    throw error;
  }

  return data ?? [];
}
