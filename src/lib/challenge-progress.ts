import { supabase } from '@/lib/supabase';

const COMPLETED_STATUS_ID = '1baa4d17-243e-40ee-85bb-32fbb0ffb1f9';

export type ChallengeProgress = {
  id: string;
  name: string;
  description: string | null;
  typeCode: string;
  startDate: string;
  endDate: string;
  targetValue: number | null;
  currentValue: number | null;
  progressPercentage: number | null;
  isSupported: boolean;
  hasReachedTarget: boolean;
  active: boolean;
  achievedDate: string | null;
};

type HistoricalRide = {
  started_at: string;
  created_at: string;
  distance_km: number;
  co2_avoided_kg: number;
};

function getLocalDateKey(timestamp: string): string {
  const date = new Date(timestamp);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function getLocalMidnight(dateString: string): Date {
  const [year, month, day] = dateString.split('-').map(Number);

  return new Date(year, month - 1, day);
}

function getNextLocalDay(dateString: string): Date {
  const date = getLocalMidnight(dateString);
  date.setDate(date.getDate() + 1);

  return date;
}


function calculateAchievementDate(
  typeCode: string,
  rides: HistoricalRide[],
  targetValue: number | null
): string | null {
  if (targetValue === null || targetValue <= 0) {
    return null;
  }

  const sortedRides = [...rides].sort(
    (a, b) =>
      new Date(a.started_at).getTime() -
      new Date(b.started_at).getTime()
  );

  let currentValue = 0;
  const activeDays = new Set<string>();

  for (const ride of sortedRides) {
    const date = getLocalDateKey(ride.started_at);

    switch (typeCode) {
      case 'distance':
        currentValue += Number(ride.distance_km);
        break;

      case 'frequency':
        currentValue += 1;
        break;

      case 'consistency':
        activeDays.add(date);
        currentValue = activeDays.size;
        break;

      case 'co2_reduction':
        currentValue += Number(ride.co2_avoided_kg);
        break;

      default:
        return null;
    }

    if (currentValue >= targetValue) {
      return date;
    }
  }

  return null;
}

function calculateChallengeProgress(
  challenge: {
    id: string;
    name: string;
    description: string | null;
    start_date: string;
    end_date: string;
    challenge_type: string;
    target_value: number | null;
    active: boolean;
  },
  typeCode: string,
  rides: HistoricalRide[],
): ChallengeProgress {
  const targetValue =
    challenge.target_value === null
      ? null
      : Number(challenge.target_value);

  const challengeStart = getLocalMidnight(challenge.start_date);

  const challengeRides = rides.filter((ride) => {
    const rideDate = getLocalDateKey(ride.started_at);
    const registeredAt = new Date(ride.created_at);

    return (
      rideDate >= challenge.start_date &&
      rideDate <= challenge.end_date &&
      registeredAt >= challengeStart
    );
  });

  let currentValue: number | null = null;

  switch (typeCode) {
    case 'distance':
      currentValue = challengeRides.reduce(
        (total, ride) => total + Number(ride.distance_km),
        0
      );
      break;

    case 'frequency':
      currentValue = challengeRides.length;
      break;

    case 'consistency':
      currentValue = new Set(
        challengeRides.map((ride) => getLocalDateKey(ride.started_at))
      ).size;
      break;

    case 'co2_reduction':
      currentValue = challengeRides.reduce(
        (total, ride) => total + Number(ride.co2_avoided_kg),
        0
      );
      break;

    case 'team_distance':
      // Team progress requires a secure database-side aggregation.
      currentValue = null;
      break;

    default:
      currentValue = null;
  }

  const progressPercentage =
    currentValue !== null &&
    targetValue !== null &&
    targetValue > 0
      ? Math.min((currentValue / targetValue) * 100, 100)
      : null;

  const isSupported = progressPercentage !== null;

  const hasReachedTarget =
    isSupported &&
    currentValue !== null &&
    targetValue !== null &&
    currentValue >= targetValue;

  const achievedDate = hasReachedTarget
    ? calculateAchievementDate(
        typeCode,
        challengeRides,
        targetValue
      )
    : null;

  return {
    id: challenge.id,
    name: challenge.name,
    description: challenge.description,
    typeCode,
    startDate: challenge.start_date,
    endDate: challenge.end_date,
    targetValue,
    currentValue,
    progressPercentage,
    isSupported,
    hasReachedTarget,
    active: challenge.active,
    achievedDate,
  };
}

export async function getChallengeProgress(
  startedAt: string
): Promise<ChallengeProgress[]> {
  // Identify the authenticated user.
  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  if (authError) throw authError;

  const user = authData.user;

  if (!user) {
    throw new Error('Debes iniciar sesión para consultar tus desafíos.');
  }

  const rideDate = getLocalDateKey(startedAt);

  // Find challenges the user has joined.
  const { data: participationRows, error: participationError } =
    await supabase
      .from('challenge_participants')
      .select('challenge_id')
      .eq('user_id', user.id)
      .is('withdrawn_at', null);

  if (participationError) throw participationError;

  const challengeIds = [
    ...new Set((participationRows ?? []).map((row) => row.challenge_id)),
  ];

  if (challengeIds.length === 0) return [];

  // Keep only active challenges that include the current ride date.
  const { data: challenges, error: challengesError } =
    await supabase
      .from('challenges')
      .select(`
        id,
        name,
        description,
        start_date,
        end_date,
        challenge_type,
        target_value,
        active
      `)
      .in('id', challengeIds)
      .eq('active', true)
      .lte('start_date', rideDate)
      .gte('end_date', rideDate);

  if (challengesError) throw challengesError;

  if (!challenges || challenges.length === 0) return [];

  // Fetch the challenge type definitions.
  const challengeTypeIds = [
    ...new Set(challenges.map((challenge) => challenge.challenge_type)),
  ];

  const { data: challengeTypes, error: typesError } =
    await supabase
      .from('challenge_types')
      .select('id, code')
      .in('id', challengeTypeIds);

  if (typesError) throw typesError;

  const typeCodeById = new Map(
    (challengeTypes ?? []).map((type) => [type.id, type.code])
  );

  // Determine the full date range needed for historical rides.
  const earliestDate = challenges.reduce(
    (earliest, challenge) =>
      challenge.start_date < earliest ? challenge.start_date : earliest,
    challenges[0].start_date
  );

  const latestDate = challenges.reduce(
    (latest, challenge) =>
      challenge.end_date > latest ? challenge.end_date : latest,
    challenges[0].end_date
  );

  const rangeStart = getLocalMidnight(earliestDate).toISOString();
  const rangeEnd = getNextLocalDay(latestDate).toISOString();

  // Fetch only this user's completed rides in the relevant date range.
  const { data: historicalRides, error: ridesError } =
    await supabase
      .from('rides')
      .select('started_at, created_at, distance_km, co2_avoided_kg')
      .eq('user_id', user.id)
      .eq('status', COMPLETED_STATUS_ID)
      .gte('started_at', rangeStart)
      .lt('started_at', rangeEnd);

  if (ridesError) throw ridesError;

  const rides: HistoricalRide[] = historicalRides ?? [];

  // Calculate progress separately for each challenge.
  return challenges.map((challenge) => {
    const typeCode = typeCodeById.get(challenge.challenge_type) ?? '';

    return calculateChallengeProgress(
      challenge,
      typeCode,
      rides
    );
  });
}


export async function getChallengeHistory(): Promise<ChallengeProgress[]> {
  // Identify the authenticated user.
  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  if (authError) throw authError;

  const user = authData.user;

  if (!user) {
    throw new Error('Debes iniciar sesión para consultar tu historial.');
  }

  // Find all challenges the user has joined.
  const { data: participationRows, error: participationError } =
    await supabase
      .from('challenge_participants')
      .select('challenge_id')
      .eq('user_id', user.id)
      .is('withdrawn_at', null);

  if (participationError) throw participationError;

  const challengeIds = [
    ...new Set((participationRows ?? []).map((row) => row.challenge_id)),
  ];

  if (challengeIds.length === 0) return [];

  // Fetch all joined challenges, including inactive ones.
  const { data: challenges, error: challengesError } =
    await supabase
      .from('challenges')
      .select(`
        id,
        name,
        description,
        start_date,
        end_date,
        challenge_type,
        target_value,
        active
      `)
      .in('id', challengeIds);

  if (challengesError) throw challengesError;

  if (!challenges || challenges.length === 0) return [];

  // Fetch the challenge type definitions.
  const challengeTypeIds = [
    ...new Set(challenges.map((challenge) => challenge.challenge_type)),
  ];

  const { data: challengeTypes, error: typesError } =
    await supabase
      .from('challenge_types')
      .select('id, code')
      .in('id', challengeTypeIds);

  if (typesError) throw typesError;

  const typeCodeById = new Map(
    (challengeTypes ?? []).map((type) => [type.id, type.code])
  );

  // Determine the full date range needed for historical rides.
  const earliestDate = challenges.reduce(
    (earliest, challenge) =>
      challenge.start_date < earliest ? challenge.start_date : earliest,
    challenges[0].start_date
  );

  const latestDate = challenges.reduce(
    (latest, challenge) =>
      challenge.end_date > latest ? challenge.end_date : latest,
    challenges[0].end_date
  );

  const rangeStart = getLocalMidnight(earliestDate).toISOString();
  const rangeEnd = getNextLocalDay(latestDate).toISOString();

  // Fetch this user's completed rides in the relevant date range.
  const { data: historicalRides, error: ridesError } =
    await supabase
      .from('rides')
      .select('started_at, created_at, distance_km, co2_avoided_kg')
      .eq('user_id', user.id)
      .eq('status', COMPLETED_STATUS_ID)
      .gte('started_at', rangeStart)
      .lt('started_at', rangeEnd);

  if (ridesError) throw ridesError;

  const rides: HistoricalRide[] = historicalRides ?? [];

  // Calculate progress and retain challenges belonging in History.
  const today = getLocalDateKey(new Date().toISOString());

  return challenges
    .map((challenge) => {
      const typeCode = typeCodeById.get(challenge.challenge_type) ?? '';

      const progress = calculateChallengeProgress(
        challenge,
        typeCode,
        rides
      );

      return {
        progress,
        active: challenge.active,
      };
    })
    .filter(
      ({ progress, active }) =>
        !active ||
        progress.endDate < today ||
        progress.hasReachedTarget
    )
    .map(({ progress }) => progress);
}
