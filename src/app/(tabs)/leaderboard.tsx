import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Card } from '@/components/ui/card';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import { MaxContentWidth } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/hooks/use-theme';

import {
  getCompanyLeaderboard,
  type CompanyStats,
} from '@/lib/company-stats';
import {
  getParticipantLeaderboard,
  type LeaderboardParticipant,
} from '@/lib/participant-leaderboard';

export default function LeaderboardScreen() {
  const theme = useTheme();
  const { profile, session } = useAuth();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [participants, setParticipants] =
    useState<LeaderboardParticipant[]>([]);
  const [companies, setCompanies] = useState<CompanyStats[]>([]);
  const [activeTab, setActiveTab] = useState<'people' | 'companies'>('people');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLeaderboard = useCallback(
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
        const [participantResults, companyResults] = await Promise.all([
          getParticipantLeaderboard(),
          getCompanyLeaderboard(),
        ]);

        if (isRequestActive()) {
          setParticipants(participantResults);
          setCompanies(companyResults);
        }
      } catch (err) {
        console.error('Error loading leaderboard:', err);

        if (isRequestActive()) {
          setError('No se pudo cargar la clasificación.');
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

  useEffect(() => {
    let isActive = true;

    if (session?.user.id) {
      loadLeaderboard(false, () => isActive);
    }

    return () => {
      isActive = false;
    };
  }, [session?.user.id, loadLeaderboard]);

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
              onRefresh={() => loadLeaderboard(true)}
              tintColor={theme.primary}
            />
          }
        >
          <View style={styles.header}>
            <ThemedText style={styles.title}>
              Clasificación
            </ThemedText>
          </View>

          <SegmentedTabs
            options={[
              { value: 'people', label: 'Personas' },
              { value: 'companies', label: 'Organizaciones' },
            ]}
            value={activeTab}
            onChange={setActiveTab}
          />

          {isLoading ? (
            <ThemedText themeColor="textSecondary">
              Cargando clasificación...
            </ThemedText>
          ) : error ? (
            <ThemedText themeColor="textSecondary">
              {error}
            </ThemedText>
          ) : activeTab === 'people' ? (
            participants.length === 0 ? (
              <Card style={styles.emptyCard}>
                <ThemedText style={styles.emptyTitle}>
                  ¡Es hora de empezar!
                </ThemedText>
                <ThemedText themeColor="textSecondary">
                  Todavía no hay participantes en tu organización.
                </ThemedText>
              </Card>
            ) : (
              <View style={styles.list}>
                {participants.map((participant, index) => {
                  const previousParticipant = participants[index - 1];

                  const rank =
                    index > 0 &&
                    participant.totalPoints === previousParticipant.totalPoints &&
                    participant.completedRides === previousParticipant.completedRides
                      ? participants.findIndex(
                          (item) =>
                            item.totalPoints === participant.totalPoints &&
                            item.completedRides === participant.completedRides
                        ) + 1
                      : index + 1;

                  const isCurrentUser =
                    participant.userId === profile?.id;

                  return (
                    <Card
                      key={participant.userId}
                      style={[
                        styles.participantCard,
                        isCurrentUser && {
                          backgroundColor: theme.backgroundSelected,
                          borderColor: theme.primary,
                        },
                      ]}
                    >
                      <View style={styles.rank}>
                        <ThemedText style={styles.rankText}>
                          {rank}
                        </ThemedText>
                      </View>

                      <View style={styles.participantInfo}>
                        <ThemedText style={styles.participantName}>
                          {participant.firstName} {participant.lastName}
                        </ThemedText>

                        <ThemedText type="small" themeColor="textSecondary">
                          {participant.completedRides}{' '}
                          {participant.completedRides === 1
                            ? 'viaje completado'
                            : 'viajes completados'}
                        </ThemedText>
                      </View>

                      <View style={styles.points}>
                        <ThemedText style={styles.pointsValue}>
                          {participant.totalPoints.toLocaleString('es-BO')}
                        </ThemedText>
                        <ThemedText type="small" themeColor="textSecondary">
                          puntos
                        </ThemedText>
                      </View>
                    </Card>
                  );
                })}
              </View>
            )
          ) : companies.length === 0 ? (
            <Card style={styles.emptyCard}>
              <ThemedText style={styles.emptyTitle}>
                Todavía no hay organizaciones.
              </ThemedText>
            </Card>
          ) : (
            <View style={styles.list}>
              {companies.map((company, index) => {
                const previousCompany = companies[index - 1];

                const rank =
                  index > 0 &&
                  company.totalPoints === previousCompany.totalPoints &&
                  company.completedRides === previousCompany.completedRides
                    ? companies.findIndex(
                        (item) =>
                          item.totalPoints === company.totalPoints &&
                          item.completedRides === company.completedRides
                      ) + 1
                    : index + 1;

                const isCurrentCompany =
                  company.companyId === profile?.company_id;

                return (
                  <Card
                    key={company.companyId}
                    style={[
                      styles.participantCard,
                      isCurrentCompany && {
                        backgroundColor: theme.backgroundSelected,
                        borderColor: theme.primary,
                      },
                    ]}
                  >
                    <View style={styles.rank}>
                      <ThemedText style={styles.rankText}>
                        {rank}
                      </ThemedText>
                    </View>

                    <View style={styles.participantInfo}>
                      <ThemedText style={styles.participantName}>
                        {company.companyName ?? 'Organización'}
                      </ThemedText>

                      <ThemedText type="small" themeColor="textSecondary">
                        {company.participantCount}{' '}
                        {company.participantCount === 1 ? 'participante' : 'participantes'}
                        {' · '}
                        {company.completedRides}{' '}
                        {company.completedRides === 1 ? 'viaje' : 'viajes'}
                      </ThemedText>

                      <ThemedText type="small" themeColor="textSecondary">
                        {company.totalDistanceKm.toFixed(1)} km
                        {' · '}
                        {company.totalCo2AvoidedKg.toFixed(1)} kg CO₂
                      </ThemedText>
                    </View>

                    <View style={styles.points}>
                      <ThemedText style={styles.pointsValue}>
                        {company.totalPoints.toLocaleString('es-BO')}
                      </ThemedText>
                      <ThemedText type="small" themeColor="textSecondary">
                        puntos
                      </ThemedText>
                    </View>
                  </Card>
                );
              })}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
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
    gap: 12,
  },
  participantCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
  },
  rank: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E6F3DE',
  },
  rankText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#24452D',
  },
  participantInfo: {
    flex: 1,
    gap: 4,
  },
  participantName: {
    fontSize: 15,
    fontWeight: '600',
  },
  points: {
    alignItems: 'flex-end',
    gap: 2,
  },
  pointsValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  emptyCard: {
    gap: 8,
    padding: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
});
