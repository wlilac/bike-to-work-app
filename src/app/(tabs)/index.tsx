import { Alert, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/contexts/auth-context';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import {
  getChallengeProgress,
  type ChallengeProgress,
} from '@/lib/challenge-progress';
import { withdrawFromChallenge } from '@/lib/challenges';
import {
  getMyStats,
  type ParticipantStats,
} from '@/lib/participant-stats';

import { PendingRideRecovery } from '@/components/pending-ride-recovery';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ErrorMessage } from '@/components/ui/error-message';
import { BottomTabInset, MaxContentWidth } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

function getChallengeUnit(typeCode: string): string {
  switch (typeCode) {
    case 'distance':
      return 'km';
    case 'frequency':
      return 'trayectos';
    case 'consistency':
      return 'días';
    case 'co2_reduction':
      return 'kg CO₂';
    default:
      return '';
  }
}

function formatChallengeValue(
  value: number,
  typeCode: string
): string {
  return value.toLocaleString('es-BO', {
    maximumFractionDigits:
      typeCode === 'frequency' || typeCode === 'consistency' ? 0 : 1,
  });
}

function formatDate(date: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString('es-BO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatTimestampDate(timestamp: string): string {
  return new Date(timestamp).toLocaleDateString('es-BO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function HomeScreen() {
  const theme = useTheme();
  const { profile, session } = useAuth();

  const [stats, setStats] = useState<ParticipantStats | null>(null);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [statsError, setStatsError] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const [challenges, setChallenges] = useState<ChallengeProgress[]>([]);
  const [isLoadingChallenges, setIsLoadingChallenges] = useState(true);
  const [challengeError, setChallengeError] = useState('');
  const [withdrawingChallengeId, setWithdrawingChallengeId] = useState<string | null>(
    null
  );

  const loadHomeData = useCallback(
    async (
      isRefresh = false,
      isRequestActive: () => boolean = () => true
    ) => {
      if (isRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoadingStats(true);
        setIsLoadingChallenges(true);
      }

      setStatsError('');
      setChallengeError('');

      try {
        const [statsResult, challengesResult] = await Promise.allSettled([
          getMyStats(),
          getChallengeProgress(new Date().toISOString()),
        ]);

        if (!isRequestActive()) return;

        if (statsResult.status === 'fulfilled') {
          setStats(statsResult.value);
        } else {
          console.error('Error loading participant statistics:', statsResult.reason);
          setStatsError('No se pudieron cargar tus estadísticas.');
        }

        if (challengesResult.status === 'fulfilled') {
          setChallenges(challengesResult.value);
        } else {
          console.error('Error loading challenges:', challengesResult.reason);
          setChallengeError('No se pudieron cargar tus desafíos.');
        }
      } finally {
        if (isRequestActive()) {
          if (isRefresh) {
            setIsRefreshing(false);
          } else {
            setIsLoadingStats(false);
            setIsLoadingChallenges(false);
          }
        }
      }
    },
    []
  );

  useEffect(() => {
    let isActive = true;

    if (session?.user.id) {
      loadHomeData(false, () => isActive);
    }

    return () => {
      isActive = false;
    };
  }, [session?.user.id, loadHomeData]);

  const activeChallenges = challenges.filter(
    (challenge) => !challenge.hasReachedTarget
  );

  const handleWithdraw = async (challengeId: string) => {
    setWithdrawingChallengeId(challengeId);
    setChallengeError('');

    try {
      await withdrawFromChallenge(challengeId);
      await loadHomeData(true);
    } catch (err) {
      console.error('Error withdrawing from challenge:', err);
      setChallengeError('No se pudo abandonar el desafío. Inténtalo de nuevo.');
    } finally {
      setWithdrawingChallengeId(null);
    }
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
              onRefresh={() => loadHomeData(true)}
              tintColor={theme.primary}
            />
          }
        >
          {/* Greeting */}
          <View style={styles.header}>
            <View>
              <ThemedText style={styles.greeting}>
                ¡Hola, {profile?.first_name ?? 'participante'}! 👋
              </ThemedText>
            </View>
          </View>

          {/* Main action */}
          <Card
            style={[
              styles.heroCard,
              {
                backgroundColor: theme.heroBackground,
                borderColor: theme.heroBackground,
              },
            ]}
          >
            <ThemedText themeColor="heroText" type="smallBold">
              CADA VIAJE CUENTA
            </ThemedText>

            <ThemedText themeColor="heroText" style={styles.heroTitle}>
              Muévete diferente.
            </ThemedText>

            <ThemedText
              themeColor="heroText"
              style={styles.heroDescription}
            >
              Súmate a una forma de movilidad más saludable y sostenible.
            </ThemedText>

            <Button
              title="Registrar viaje"
              onPress={() => router.push('/register-ride')}
            />

            {session?.user.id ? (
              <PendingRideRecovery userId={session.user.id} />
            ) : null}
          </Card>

          {/* Statistics */}
          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Tu impacto
            </ThemedText>

            <View style={styles.statsRow}>
              <Card style={styles.statCard}>
                <ThemedText themeColor="textSecondary" type="small">
                  VIAJES
                </ThemedText>
                <ThemedText style={styles.statValue}>
                  {isLoadingStats
                    ? '…'
                    : stats?.completedRides ?? '--'}
                </ThemedText>
                <ThemedText themeColor="textSecondary" type="small">
                  completados
                </ThemedText>
              </Card>

              <Card style={styles.statCard}>
                <ThemedText themeColor="textSecondary" type="small">
                  DISTANCIA
                </ThemedText>
                <ThemedText style={styles.statValue}>
                  {isLoadingStats
                    ? '…'
                    : stats?.totalDistanceKm.toFixed(1) ?? '--'}
                </ThemedText>
                <ThemedText themeColor="textSecondary" type="small">
                  kilómetros
                </ThemedText>
              </Card>
            </View>

            <View style={styles.statsRow}>
              <Card style={styles.statCard}>
                <ThemedText themeColor="textSecondary" type="small">
                  CO₂ AHORRADO
                </ThemedText>
                <ThemedText style={styles.statValue}>
                  {isLoadingStats
                    ? '…'
                    : stats?.totalCo2AvoidedKg.toFixed(1) ?? '--'}
                </ThemedText>
                <ThemedText themeColor="textSecondary" type="small">
                  kilogramos
                </ThemedText>
              </Card>

              <Card style={styles.statCard}>
                <ThemedText themeColor="textSecondary" type="small">
                  PUNTOS
                </ThemedText>
                <ThemedText style={styles.statValue}>
                  {isLoadingStats
                    ? '…'
                    : stats?.totalPoints ?? '--'}
                </ThemedText>
                <ThemedText themeColor="textSecondary" type="small">
                  puntos acumulados
                </ThemedText>
              </Card>
            </View>

            {statsError ? (
              <ThemedText themeColor="textSecondary" type="small">
                {statsError}
              </ThemedText>
            ) : null}
          </View>

          {/* Active challenges */}
          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Tus desafíos en progreso
            </ThemedText>

            {isLoadingChallenges ? (
              <ThemedText themeColor="textSecondary">
                Cargando tus desafíos...
              </ThemedText>
            ) : null}

            {challengeError ? (
              <ErrorMessage>{challengeError}</ErrorMessage>
            ) : null}

            {!isLoadingChallenges &&
            !challengeError &&
            activeChallenges.length === 0 ? (
              <Card style={styles.challengeCard}>
                <ThemedText type="smallBold">
                  No tienes desafíos activos
                </ThemedText>
                <ThemedText themeColor="textSecondary">
                  Cuando te unas a un desafío, aparecerá aquí.
                </ThemedText>
              </Card>
            ) : null}

            {activeChallenges.map((challenge) => {
              const unit = getChallengeUnit(challenge.typeCode);

              return (
                <Card key={challenge.id} style={styles.challengeCard}>
                  <ThemedText style={styles.challengeTitle}>
                    {challenge.name}
                  </ThemedText>

                  {challenge.description ? (
                    <ThemedText themeColor="textSecondary">
                      {challenge.description}
                    </ThemedText>
                  ) : null}

                  {challenge.isSupported &&
                  challenge.currentValue !== null &&
                  challenge.targetValue !== null &&
                  challenge.progressPercentage !== null ? (
                    <>
                      <View style={styles.progressLabels}>
                        <ThemedText type="small" themeColor="textSecondary">
                          {(challenge.progressPercentage ?? 0).toFixed(0)}% completado
                        </ThemedText>

                        <ThemedText type="smallBold">
                          {formatChallengeValue(
                            challenge.currentValue,
                            challenge.typeCode
                          )}{' '}
                          /{' '}
                          {formatChallengeValue(
                            challenge.targetValue,
                            challenge.typeCode
                          )}{' '}
                          {unit}
                        </ThemedText>
                      </View>

                      <View
                        style={[
                          styles.progressTrack,
                          { backgroundColor: theme.backgroundSelected },
                        ]}
                      >
                        <View
                          style={[
                            styles.progressFill,
                            {
                              backgroundColor: theme.primary,
                              width: `${challenge.progressPercentage}%`,
                            },
                          ]}
                        />
                      </View>
                    </>
                  ) : (
                    <ThemedText type="small" themeColor="textSecondary">
                      {challenge.typeCode === 'team_distance'
                        ? 'El seguimiento del progreso grupal estará disponible próximamente.'
                        : 'El seguimiento de este desafío aún no está disponible.'}
                    </ThemedText>
                  )}
                  
                  <ThemedText type="small" themeColor="textSecondary">
                    Finaliza el {formatDate(challenge.endDate)}
                  </ThemedText>

                  <Button
                    title={
                      withdrawingChallengeId === challenge.id
                        ? 'Abandonando...'
                        : 'Abandonar desafío'
                    }
                    disabled={withdrawingChallengeId !== null}
                    onPress={() => {
                      Alert.alert(
                        'Abandonar desafío',
                        `¿Estás seguro de que quieres abandonar "${challenge.name}"? Tu progreso se conservará, pero dejarás de participar.`,
                        [
                          {
                            text: 'Cancelar',
                            style: 'cancel',
                          },
                          {
                            text: 'Abandonar',
                            style: 'destructive',
                            onPress: () => {
                              void handleWithdraw(challenge.id);
                            },
                          },
                        ]
                      );
                    }}
                  />
                </Card>
              );
            })}
          </View>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    width: '100%',
  },
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    alignItems:'center',
  },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    padding: 24,
    paddingBottom: BottomTabInset + 24,
    gap: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 30,
    lineHeight: 38,
    fontWeight: '700',
  },
  heroCard: {
    padding: 24,
    gap: 14,
    borderRadius: 24,
  },
  heroTitle: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '700',
  },
  heroDescription: {
    fontSize: 15,
    lineHeight: 23,
  },
  section: {
    gap: 14,
  },
  sectionTitle: {
    fontSize: 21,
    lineHeight: 28,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    gap: 6,
    padding: 16,
  },
  statValue: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '700',
  },
  challengeCard: {
    gap: 12,
  },
  challengeTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTrack: {
    height: 10,
    borderRadius: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 10,
  },
});
