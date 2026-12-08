import { supabase } from '@/lib/supabase';

export type DiscoverChallenge = {
  id: string;
  name: string;
  description: string | null;
  startDate: string;
  endDate: string;
  targetValue: number;
  typeCode: string;
  typeName: string;
  typeDescription: string | null;
  participationStatus: 'not_joined' | 'joined' | 'withdrawn';
};

export async function getDiscoverChallenges(): Promise<DiscoverChallenge[]> {
  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  if (authError) throw authError;

  const user = authData.user;

  if (!user) {
    throw new Error('Debes iniciar sesión para descubrir desafíos.');
  }

  const { data: challenges, error: challengesError } =
    await supabase
      .from('challenges')
      .select(`
        id,
        name,
        description,
        start_date,
        end_date,
        target_value,
        challenge_type,
        challenge_types (
          code,
          name,
          description
        )
      `)
      .eq('active', true)
      .order('start_date', { ascending: true });

  if (challengesError) throw challengesError;

  if (!challenges || challenges.length === 0) return [];

  const { data: participations, error: participationError } =
    await supabase
      .from('challenge_participants')
      .select('challenge_id, withdrawn_at')
      .eq('user_id', user.id);

  if (participationError) throw participationError;

  const participationByChallenge = new Map(
    (participations ?? []).map((participation) => [
      participation.challenge_id,
      participation.withdrawn_at,
    ])
  );

  return challenges.map((challenge) => {
    const participation = participationByChallenge.has(challenge.id);
    const withdrawnAt = participationByChallenge.get(challenge.id);

    const type = Array.isArray(challenge.challenge_types)
      ? challenge.challenge_types[0]
      : challenge.challenge_types;

    let participationStatus: DiscoverChallenge['participationStatus'];

    if (!participation) {
      participationStatus = 'not_joined';
    } else if (withdrawnAt !== null) {
      participationStatus = 'withdrawn';
    } else {
      participationStatus = 'joined';
    }

    return {
      id: challenge.id,
      name: challenge.name,
      description: challenge.description,
      startDate: challenge.start_date,
      endDate: challenge.end_date,
      targetValue: Number(challenge.target_value),
      typeCode: type?.code ?? '',
      typeName: type?.name ?? 'Desafío',
      typeDescription: type?.description ?? null,
      participationStatus,
    };
  });
}

export async function joinChallenge(challengeId: string): Promise<void> {
  const { error } = await supabase.rpc('join_challenge', {
    p_challenge_id: challengeId,
  });

  if (error) throw error;
}

export async function withdrawFromChallenge(
  challengeId: string
): Promise<void> {
  const { error } = await supabase.rpc('withdraw_from_challenge', {
    p_challenge_id: challengeId,
  });

  if (error) throw error;
}
