import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/hooks/use-theme';
import {
  getPendingRideDrafts,
  type RideDraft,
} from '@/lib/ride-drafts';
import {
  getRideTypes,
  type RideTypeOption,
} from '@/lib/ride-types';

type PendingRideRecoveryProps = {
  userId: string;
};

export function PendingRideRecovery({
  userId,
}: PendingRideRecoveryProps) {
  const theme = useTheme();

  const shouldRefreshOnFocus = useRef(false);

  const [drafts, setDrafts] = useState<RideDraft[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const [rideTypes, setRideTypes] = useState<RideTypeOption[]>([]);

  const loadDrafts = useCallback(async (showLoading = false) => {
    if (showLoading) {
      setIsLoading(true);
    }

    try {
      const allDrafts = await getPendingRideDrafts();

      setDrafts(
        allDrafts.filter((draft) => draft.userId === userId)
      );
    } catch (err) {
      console.error('Error loading pending ride drafts:', err);
    }

    try {
      const types = await getRideTypes();
      setRideTypes(types);
    } catch (err) {
      console.error('Error loading ride types:', err);
    } finally {
      if (showLoading) {
        setIsLoading(false);
      }
    }
  }, [userId]);

  // Load drafts initially, or when the signed-in user changes.
  useEffect(() => {
    void loadDrafts(true);
  }, [loadDrafts]);

  // Refresh only after returning from reviewing a pending ride.
  useFocusEffect(
    useCallback(() => {
      if (!shouldRefreshOnFocus.current) {
        return;
      }

      shouldRefreshOnFocus.current = false;
      void loadDrafts();
    }, [loadDrafts])
  );

  function handleContinue(draftId: string) {
    setIsModalVisible(false);
    shouldRefreshOnFocus.current = true;

    router.push({
      pathname: '/review-ride',
      params: { draftId },
    });
  }

  function formatDraftDate(timestamp: string): string {
    return new Date(timestamp).toLocaleDateString('es-BO', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  function getRideTypeName(rideTypeId: string): string {
    return (
      rideTypes.find((type) => type.id === rideTypeId)?.name ??
      'Viaje'
    );
  }

  if (isLoading || drafts.length === 0) {
    return null;
  }

  return (
    <>
      <Pressable
        onPress={() => setIsModalVisible(true)}
        style={styles.link}
      >
        <ThemedText themeColor="heroText" type="smallBold">
          Tienes trayectos pendientes · Revisar
        </ThemedText>
      </Pressable>

      <Modal
        visible={isModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.overlay}>
          <View
            style={[
              styles.modal,
              { backgroundColor: theme.background },
            ]}
          >
            <ThemedText type="title">
              Trayectos pendientes
            </ThemedText>

            <ThemedText themeColor="textSecondary">
              Tienes trayectos que no terminaste de guardar.
              Puedes continuar revisándolos o volver más tarde.
            </ThemedText>

            <ScrollView
              style={styles.draftList}
              showsVerticalScrollIndicator={false}
            >
              {drafts.map((draft) => (
                <View
                  key={draft.id}
                  style={[
                    styles.draftCard,
                    { borderColor: theme.border },
                  ]}
                >
                  <ThemedText type="smallBold">
                    Trayecto del {formatDraftDate(draft.startedAt)}
                  </ThemedText>

                  <ThemedText themeColor="textSecondary">
                    {getRideTypeName(draft.rideTypeId)} ·{' '}
                    {(draft.distanceMeters / 1000).toFixed(2)} km
                  </ThemedText>

                  <Button
                    title="Continuar"
                    onPress={() => handleContinue(draft.id)}
                  />
                </View>
              ))}
            </ScrollView>

            <Pressable
              onPress={() => setIsModalVisible(false)}
              style={styles.laterButton}
            >
              <ThemedText themeColor="textSecondary">
                Más tarde
              </ThemedText>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  link: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modal: {
    width: '100%',
    maxWidth: 440,
    maxHeight: '80%',
    borderRadius: 20,
    padding: 24,
    gap: 16,
  },
  draftList: {
    flexGrow: 0,
  },
  draftCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 12,
    marginBottom: 12,
  },
  laterButton: {
    alignItems: 'center',
    padding: 8,
  },
});
