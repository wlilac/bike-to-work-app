import { supabase } from '@/lib/supabase';

export type AppSettings = {
  car_co2_kg_per_km: number;
  points_per_commute: number;
  points_per_km: number;
  minimum_commute_km: number;
  maximum_reasonable_speed_kmh: number;
};

export async function getAppSettings(): Promise<AppSettings> {
  const { data, error } = await supabase
    .from('app_settings')
    .select(
      `
        car_co2_kg_per_km,
        points_per_commute,
        points_per_km,
        minimum_commute_km,
        maximum_reasonable_speed_kmh
      `
    )
    .single();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error('App settings could not be loaded.');
  }

  return data;
}
