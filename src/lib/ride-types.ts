import { supabase } from '@/lib/supabase';

export type RideTypeOption = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  sort_order: number;
};

export async function getRideTypes(): Promise<RideTypeOption[]> {
  const { data, error } = await supabase
    .from('ride_types')
    .select('id, code, name, description, sort_order')
    .eq('active', true)
    .order('sort_order', { ascending: true });

  if (error) {
    throw error;
  }

  return data;
}