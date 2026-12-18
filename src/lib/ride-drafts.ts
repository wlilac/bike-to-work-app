import AsyncStorage from '@react-native-async-storage/async-storage';

export type RideDraft = {
  id: string;
  userId: string,
  rideTypeId: string;
  transportModeId: string;
  distanceMeters: number;
  durationSeconds: number;
  startedAt: string;
  endedAt: string;
  createdAt: string;
};

const RIDE_DRAFTS_KEY = 'pending_ride_drafts';

export async function saveRideDraft(draft: RideDraft): Promise<void> {
  const storedDrafts = await AsyncStorage.getItem(RIDE_DRAFTS_KEY);
  const drafts: RideDraft[] = storedDrafts
    ? JSON.parse(storedDrafts)
    : [];

  const updatedDrafts = [
    ...drafts.filter((item) => item.id !== draft.id),
    draft,
  ];

  await AsyncStorage.setItem(
    RIDE_DRAFTS_KEY,
    JSON.stringify(updatedDrafts)
  );
}

export async function getRideDraft(id: string): Promise<RideDraft | null> {
  const storedDrafts = await AsyncStorage.getItem(RIDE_DRAFTS_KEY);
  const drafts: RideDraft[] = storedDrafts
    ? JSON.parse(storedDrafts)
    : [];

  return drafts.find((draft) => draft.id === id) ?? null;
}

export async function getPendingRideDrafts(): Promise<RideDraft[]> {
  const storedDrafts = await AsyncStorage.getItem(RIDE_DRAFTS_KEY);
  return storedDrafts ? JSON.parse(storedDrafts) : [];
}

export async function removeRideDraft(id: string): Promise<void> {
  const storedDrafts = await AsyncStorage.getItem(RIDE_DRAFTS_KEY);
  const drafts: RideDraft[] = storedDrafts
    ? JSON.parse(storedDrafts)
    : [];

  await AsyncStorage.setItem(
    RIDE_DRAFTS_KEY,
    JSON.stringify(drafts.filter((draft) => draft.id !== id))
  );
}
