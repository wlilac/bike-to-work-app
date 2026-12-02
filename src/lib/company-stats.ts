import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/database.types';

type CompanyStatsRow =
  Database['public']['Views']['company_stats']['Row'];

export type CompanyStats = {
  companyId: string;
  companyName: string | null;
  participantCount: number;
  completedRides: number;
  totalPoints: number;
  totalDistanceKm: number;
  totalCo2AvoidedKg: number;
  totalDurationSeconds: number;
};

function normalizeStats(row: CompanyStatsRow): CompanyStats {
  if (!row.company_id) {
    throw new Error('Company statistics are missing a company ID.');
  }

  return {
    companyId: row.company_id,
    companyName: row.company_name,
    participantCount: row.participant_count ?? 0,
    completedRides: row.completed_rides ?? 0,
    totalPoints: row.total_points ?? 0,
    totalDistanceKm: row.total_distance_km ?? 0,
    totalCo2AvoidedKg: row.total_co2_avoided_kg ?? 0,
    totalDurationSeconds: row.total_duration_seconds ?? 0,
  };
}

export async function getCompanyStats(): Promise<CompanyStats | null> {
  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  if (authError) throw authError;

  const user = authData.user;

  if (!user) {
    throw new Error('Debes iniciar sesión para consultar las estadísticas.');
  }

  // Retrieve the authenticated user's organization.
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('company_id')
    .eq('id', user.id)
    .single();

  if (profileError) throw profileError;

  if (!profile.company_id) return null;

  // Retrieve that organization's aggregate statistics.
  const { data, error } = await supabase
    .from('company_stats')
    .select('*')
    .eq('company_id', profile.company_id)
    .maybeSingle();

  if (error) throw error;

  return data ? normalizeStats(data) : null;
}

export async function getCompanyLeaderboard(): Promise<CompanyStats[]> {
  const { data, error } = await supabase
    .from('company_stats')
    .select('*')
    .order('total_points', { ascending: false });

  if (error) throw error;

  return (data ?? []).map(normalizeStats);
}
