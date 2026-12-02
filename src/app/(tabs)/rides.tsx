import { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Card } from '@/components/ui/card';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import { MaxContentWidth } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/hooks/use-theme';
import {
  getChallengeHistory,
  type ChallengeProgress,
} from '@/lib/challenge-progress';
import { getMyRides } from '@/lib/rides';

type MyRide = Awaited<ReturnType<typeof getMyRides>>[number];

type HistorySection = 'rides' | 'challenges' | 'stats';

function formatDuration(seconds: number): string {
  const totalMinutes = Math.floor(seconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 0) {
    return `${hours} h ${minutes} min`;
  }

  return `${totalMinutes} min`;
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('es-BO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatDateKey(dateString: string): string {
  const [year, month, day] = dateString.split('-').map(Number);

  return new Date(year, month - 1, day).toLocaleDateString('es-BO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatTime(dateString: string): string {
  return new Date(dateString).toLocaleTimeString('es-BO', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getChallengeStatus(challenge: ChallengeProgress): string {
  if (!challenge.active) {
    return 'Desactivado';
  }

  if (challenge.hasReachedTarget) {
    return 'Objetivo alcanzado';
  }

  if (challenge.endDate < new Date().toISOString().slice(0, 10)) {
    return 'Finalizado sin alcanzar la meta';
  }

  return 'En progreso';
}

export default function RidesScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [activeSection, setActiveSection] =
    useState<HistorySection>('rides');

  const [rides, setRides] = useState<MyRide[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedRide, setSelectedRide] = useState<MyRide | null>(null);

  const [challenges, setChallenges] = useState<ChallengeProgress[]>([]);
  const [isLoadingChallenges, setIsLoadingChallenges] = useState(true);
  const [challengeError, setChallengeError] = useState('');

  const loadRides = useCallback(
    async (
      isRefresh = false,
      isRequestActive: () => boolean = () => true
    ) => {
      if (isRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      setError('');

      try {
        const results = await getMyRides();

        if (isRequestActive()) {
          setRides(results);
        }
      } catch (err) {
        console.error('Error loading ride history:', err);

        if (isRequestActive()) {
          setError('No se pudo cargar tu historial de viajes.');
        }
      } finally {
        if (isRequestActive()) {
          if (isRefresh) {
            setIsRefreshing(false);
          } else {
            setIsLoading(false);
          }
        }
      }
    },
    []
  );

  const loadChallenges = useCallback(
    async (
      isRequestActive: () => boolean = () => true
    ) => {
      setIsLoadingChallenges(true);
      setChallengeError('');

      try {
        const results = await getChallengeHistory();

        if (isRequestActive()) {
          setChallenges(results);
        }
      } catch (err) {
        console.error('Error loading challenge history:', err);

        if (isRequestActive()) {
          setChallengeError('No se pudo cargar tu historial de desafíos.');
        }
      } finally {
        if (isRequestActive()) {
          setIsLoadingChallenges(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    let isActive = true;

    if (session?.user.id) {
      loadRides(false, () => isActive);
      loadChallenges(() => isActive);
    }

    return () => {
      isActive = false;
    };
  }, [session?.user.id, loadRides, loadChallenges]);

  const completedChallenges = challenges.filter(
    (challenge) => challenge.hasReachedTarget
  );

  const incompleteChallenges = challenges.filter(
    (challenge) => !challenge.hasReachedTarget
  );

  const renderChallengeCards = (
    items: ChallengeProgress[],
    emptyMessage: string
  ) => {
    if (items.length === 0) {
      return (
        <Card style={styles.emptyCard}>
          <ThemedText themeColor="textSecondary">
            {emptyMessage}
          </ThemedText>
        </Card>
      );
    }

    return (
      <View style={styles.list}>
        {items.map((challenge) => (
          <Card key={challenge.id} style={styles.rideCard}>
            <View style={styles.rideHeader}>
              <View style={styles.rideHeading}>
                <ThemedText style={styles.rideType}>
                  {challenge.name}
                </ThemedText>

                <ThemedText type="small" themeColor="textSecondary">
                  {formatDate(challenge.startDate)} – {formatDate(challenge.endDate)}
                </ThemedText>
              </View>
            </View>

            <ThemedText type="small" themeColor="textSecondary">
              {challenge.hasReachedTarget && challenge.achievedDate
                ? `Objetivo alcanzado el ${formatDateKey(challenge.achievedDate)}`
                : getChallengeStatus(challenge)}
            </ThemedText>

            {challenge.description && (
              <ThemedText themeColor="textSecondary">
                {challenge.description}
              </ThemedText>
            )}

            {challenge.isSupported &&
              challenge.currentValue !== null &&
              challenge.targetValue !== null && (
                <View style={styles.challengeProgress}>
                  <View style={styles.rideHeader}>
                    <ThemedText type="small" themeColor="textSecondary">
                      {(challenge.progressPercentage ?? 0).toFixed(0)}% completado
                    </ThemedText>

                    <ThemedText type="small">
                      {Math.min(
                        challenge.currentValue,
                        challenge.targetValue
                      ).toFixed(1)} / {challenge.targetValue}
                    </ThemedText>
                  </View>

                  <View
                    style={[
                      styles.progressTrack,
                      { backgroundColor: theme.border },
                    ]}
                  >
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${challenge.progressPercentage ?? 0}%`,
                          backgroundColor: theme.primary,
                        },
                      ]}
                    />
                  </View>
                </View>
              )}
          </Card>
        ))}
      </View>
    );
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => loadRides(true)}
              tintColor={theme.primary}
            />
          }
        >
          <View style={styles.header}>
            <ThemedText style={styles.title}>
              Historial
            </ThemedText>
          </View>

          {/* History section selector */}
          <SegmentedTabs
            options={[
              { value: 'rides', label: 'Trayectos' },
              { value: 'challenges', label: 'Desafíos' },
              { value: 'stats', label: 'Estadísticas' },
            ]}
            value={activeSection}
            onChange={setActiveSection}
          />

          {/* History section content */}
          {activeSection === 'rides' ? (
            isLoading ? (
              <ThemedText themeColor="textSecondary">
                Cargando tus viajes...
              </ThemedText>
            ) : error ? (
              <ThemedText themeColor="textSecondary">
                {error}
              </ThemedText>
            ) : rides.length === 0 ? (
              <Card style={styles.emptyCard}>
                <ThemedText style={styles.emptyTitle}>
                  Todavía no tienes viajes registrados.
                </ThemedText>

                <ThemedText themeColor="textSecondary">
                  Cuando completes tu primer trayecto, aparecerá aquí.
                </ThemedText>
              </Card>
            ) : (
              <View style={styles.list}>
                {rides.map((ride) => (
                  <Pressable
                    key={ride.id}
                    onPress={() => setSelectedRide(ride)}
                    accessibilityRole="button"
                    accessibilityLabel={`Ver detalles de ${ride.ride_type_details?.name ?? 'viaje'}`}
                  >
                    <Card style={styles.rideCard}>
                      <View style={styles.rideHeader}>
                        <View style={styles.rideHeading}>
                          <ThemedText style={styles.rideType}>
                            {ride.ride_type_details?.name ?? 'Viaje'}
                          </ThemedText>

                          <ThemedText type="small" themeColor="textSecondary">
                            {formatDate(ride.started_at)}
                          </ThemedText>
                        </View>

                        <View style={styles.points}>
                          <ThemedText style={styles.pointsValue}>
                            +{ride.points.toLocaleString('es-BO')}
                          </ThemedText>

                          <ThemedText type="small" themeColor="textSecondary">
                            puntos
                          </ThemedText>
                        </View>
                      </View>
                    </Card>
                  </Pressable>
                ))}
              </View>
            )
          ) : activeSection === 'challenges' ? (
            isLoadingChallenges ? (
              <ThemedText themeColor="textSecondary">
                Cargando tus desafíos...
              </ThemedText>
            ) : challengeError ? (
              <ThemedText themeColor="textSecondary">
                {challengeError}
              </ThemedText>
            ) : challenges.length === 0 ? (
              <Card style={styles.emptyCard}>
                <ThemedText style={styles.emptyTitle}>
                  Todavía no tienes desafíos finalizados.
                </ThemedText>

                <ThemedText themeColor="textSecondary">
                  Cuando alcances una meta o finalice un desafío, aparecerá aquí.
                </ThemedText>
              </Card>
            ) : (
              <View style={{ gap: 20 }}>
                <View style={{ gap: 12 }}>
                  <ThemedText type="subtitle" style={styles.sectionTitle}>
                    Desafíos completados
                  </ThemedText>

                  {renderChallengeCards(
                    completedChallenges,
                    'Todavía no has completado ningún desafío.'
                  )}
                </View>

                <View style={{ gap: 12 }}>
                  <ThemedText type="subtitle" style={styles.sectionTitle}>
                    Desafíos no completados
                  </ThemedText>

                  {renderChallengeCards(
                    incompleteChallenges,
                    'No tienes desafíos desactivados o finalizados sin alcanzar la meta.'
                  )}
                </View>
              </View>
            )
          ) : (
            <Card style={styles.emptyCard}>
              <ThemedText style={styles.emptyTitle}>
                Tus estadísticas
              </ThemedText>

              <ThemedText themeColor="textSecondary">
                Aquí podrás consultar cómo ha evolucionado tu actividad a lo largo del tiempo.
              </ThemedText>
            </Card>
          )}
        </ScrollView>
      </SafeAreaView>

      <Modal
        visible={selectedRide !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedRide(null)}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setSelectedRide(null)}
            accessibilityLabel="Cerrar detalles"
          />

          {selectedRide && (
            <View
              style={[
                styles.modalContent,
                {
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.border,
                },
              ]}
            >
              <View style={styles.modalHeader}>
                <View style={styles.modalHeading}>
                  <ThemedText style={styles.modalTitle}>
                    Detalles del viaje
                  </ThemedText>
                </View>

                <ThemedText style={styles.modalPoints}>
                  +{selectedRide.points.toLocaleString('es-BO')} pts
                </ThemedText>
              </View>

              <View
                style={[
                  styles.divider,
                  { backgroundColor: theme.border },
                ]}
              />

              <View style={styles.detailsList}>
                <View style={styles.detailRow}>
                  <ThemedText themeColor="textSecondary">
                    Propósito del viaje:
                  </ThemedText>
                  <ThemedText style={styles.detailValue}>
                    {selectedRide.ride_type_details?.description ?? 'No especificado'}
                  </ThemedText>
                </View>

                <View style={styles.detailRow}>
                  <ThemedText themeColor="textSecondary">Fecha:</ThemedText>
                  <ThemedText style={styles.detailValue}>
                    {formatDate(selectedRide.started_at)}
                  </ThemedText>
                </View>

                <View style={styles.detailRow}>
                  <ThemedText themeColor="textSecondary">Hora de inicio:</ThemedText>
                  <ThemedText style={styles.detailValue}>
                    {formatTime(selectedRide.started_at)}
                  </ThemedText>
                </View>

                <View style={styles.detailRow}>
                  <ThemedText themeColor="textSecondary">Hora de finalización:</ThemedText>
                  <ThemedText style={styles.detailValue}>
                    {formatTime(selectedRide.ended_at)}
                  </ThemedText>
                </View>

                <View style={styles.detailRow}>
                  <ThemedText themeColor="textSecondary">Distancia:</ThemedText>
                  <ThemedText style={styles.detailValue}>
                    {selectedRide.distance_km.toFixed(2)} km
                  </ThemedText>
                </View>

                <View style={styles.detailRow}>
                  <ThemedText themeColor="textSecondary">Duración:</ThemedText>
                  <ThemedText style={styles.detailValue}>
                    {formatDuration(selectedRide.duration_seconds)}
                  </ThemedText>
                </View>

                <View style={styles.detailRow}>
                  <ThemedText themeColor="textSecondary">CO₂ evitado:</ThemedText>
                  <ThemedText style={styles.detailValue}>
                    {selectedRide.co2_avoided_kg.toFixed(2)} kg
                  </ThemedText>
                </View>

                <View style={styles.detailRow}>
                  <ThemedText themeColor="textSecondary">
                    ¿Qué transporte habrías utilizado?:
                  </ThemedText>
                  <ThemedText style={styles.detailValue}>
                    {selectedRide.transport_mode_details?.name ?? 'No especificado'}
                  </ThemedText>
                </View>
              </View>

              <Pressable
                style={[
                  styles.closeButton,
                  { backgroundColor: theme.primary },
                ]}
                onPress={() => setSelectedRide(null)}
              >
                <ThemedText style={styles.closeButtonText}>
                  Cerrar
                </ThemedText>
              </Pressable>
            </View>
          )}
        </View>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    alignItems: 'center',
  },
  scrollView: {
    width: '100%',
  },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    padding: 24,
    paddingBottom: 120,
    gap: 24,
  },
  header: {
    gap: 6,
  },
  title: {
    fontSize: 30,
    lineHeight: 38,
    fontWeight: '700',
  },
  list: {
    gap: 14,
  },
  rideCard: {
    gap: 14,
    padding: 18,
  },
  rideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  rideHeading: {
    flex: 1,
    gap: 5,
  },
  rideType: {
    fontSize: 18,
    fontWeight: '600',
  },
  points: {
    alignItems: 'flex-end',
    gap: 2,
  },
  pointsValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  divider: {
    height: 1,
  },
  metrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  metric: {
    flex: 1,
    minWidth: 80,
    gap: 4,
  },
  metricValue: {
    fontSize: 15,
    fontWeight: '600',
  },
  emptyCard: {
    gap: 8,
    padding: 20,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    maxWidth: 440,
    borderRadius: 20,
    borderWidth: 1,
    padding: 22,
    gap: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  modalHeading: {
    flex: 1,
    gap: 5,
  },
  modalTitle: {
    fontSize: 21,
    fontWeight: '700',
  },
  modalPoints: {
    fontSize: 16,
    fontWeight: '700',
  },
  detailsList: {
    gap: 14,
    alignItems: 'flex-start',
  },
  detailRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    gap: 5,
  },
  detailValue: {
    fontWeight: '600',
    textAlign: 'left',
    flexShrink: 1,
  },
  closeButton: {
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  closeButtonText: {
    fontWeight: '700',
    color: '#24452D',
  },
  challengeProgress: {
    gap: 8,
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  sectionTitle: {
    fontSize: 21,
    lineHeight: 28,
  },
});
