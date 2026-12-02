import { supabase } from '@/lib/supabase';

export type TransportModeOption = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  emissions_kg_per_passenger_km: number | null;
  sort_order: number;
};

export async function getTransportModes(): Promise<TransportModeOption[]> {
  const { data, error } = await supabase
    .from('transport_modes')
    .select(
      'id, code, name, description, emissions_kg_per_passenger_km, sort_order'
    )
    .eq('active', true)
    .order('sort_order', { ascending: true });

  if (error) {
    throw error;
  }

  return data;
}
