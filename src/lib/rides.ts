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

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error('The ride could not be saved.');
  }

  return data as Ride;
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
