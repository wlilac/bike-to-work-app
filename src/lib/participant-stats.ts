import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/database.types';

type ParticipantStatsRow =
  Database['public']['Views']['participant_stats']['Row'];

export type ParticipantStats = {
  userId: string;
  completedRides: number;
  totalPoints: number;
  totalDistanceKm: number;
  totalCo2AvoidedKg: number;
  totalDurationSeconds: number;
};

function normalizeStats(row: ParticipantStatsRow): ParticipantStats {
  if (!row.user_id) {
    throw new Error('Participant statistics are missing a user ID.');
  }

  return {
    userId: row.user_id,
    completedRides: row.completed_rides ?? 0,
    totalPoints: row.total_points ?? 0,
    totalDistanceKm: row.total_distance_km ?? 0,
    totalCo2AvoidedKg: row.total_co2_avoided_kg ?? 0,
    totalDurationSeconds: row.total_duration_seconds ?? 0,
  };
}

export async function getMyStats(): Promise<ParticipantStats> {
  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  if (authError) throw authError;

  const user = authData.user;

  if (!user) {
    throw new Error('Debes iniciar sesión para consultar tus estadísticas.');
  }

  const { data, error } = await supabase
    .from('participant_stats')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error) throw error;

  if (!data) {
    return {
      userId: user.id,
      completedRides: 0,
      totalPoints: 0,
      totalDistanceKm: 0,
      totalCo2AvoidedKg: 0,
      totalDurationSeconds: 0,
    };
  }

  return normalizeStats(data);
}

export async function getLeaderboardStats(): Promise<ParticipantStats[]> {
  const { data, error } = await supabase
    .from('participant_stats')
    .select('*')
    .order('total_points', { ascending: false });

  if (error) throw error;

  return (data ?? [])
    .filter((row) => row.user_id !== null)
    .map(normalizeStats);
}
