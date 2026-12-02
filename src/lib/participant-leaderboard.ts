import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/database.types';

type ParticipantLeaderboardRow =
  Database['public']['Views']['participant_leaderboard']['Row'];

export type LeaderboardParticipant = {
  userId: string;
  firstName: string;
  lastName: string;
  completedRides: number;
  totalPoints: number;
  totalDistanceKm: number;
  totalCo2AvoidedKg: number;
};

function normalizeParticipant(
  row: ParticipantLeaderboardRow
): LeaderboardParticipant {
  if (!row.user_id) {
    throw new Error('A leaderboard participant is missing a user ID.');
  }

  return {
    userId: row.user_id,
    firstName: row.first_name ?? 'Participante',
    lastName: row.last_name ?? '',
    completedRides: row.completed_rides ?? 0,
    totalPoints: row.total_points ?? 0,
    totalDistanceKm: row.total_distance_km ?? 0,
    totalCo2AvoidedKg: row.total_co2_avoided_kg ?? 0,
  };
}

export async function getParticipantLeaderboard():
  Promise<LeaderboardParticipant[]> {
  const { data, error } = await supabase
    .from('participant_leaderboard')
    .select('*')
    .order('total_points', { ascending: false })
    .order('completed_rides', { ascending: false });

  if (error) throw error;

  return (data ?? []).map(normalizeParticipant);
}
