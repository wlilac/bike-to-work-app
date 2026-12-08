import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  View
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScreenContainer } from '@/components/ui/screen-container';
import { useTheme } from '@/hooks/use-theme';
import {
  getDiscoverChallenges,
  joinChallenge,
  type DiscoverChallenge,
} from '@/lib/challenges';

function formatDate(dateString: string) {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('es-BO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatTarget(typeCode: string, targetValue: number) {
  const value = targetValue.toLocaleString('es-BO', {
    maximumFractionDigits: 1,
  });

  switch (typeCode) {
    case 'distance':
      return `${value} km`;
    case 'frequency':
      return `${value} trayectos`;
    case 'consistency':
      return `${value} días`;
    case 'team_distance':
      return `${value} km colectivos`;
    case 'co2_reduction':
      return `${value} kg de CO₂`;
    default:
      return value;
  }
}

export default function ChallengesScreen() {
  const theme = useTheme();

  const [challenges, setChallenges] = useState<DiscoverChallenge[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [joiningChallengeId, setJoiningChallengeId] = useState<string | null>(
    null
  );

  const loadChallenges = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const data = await getDiscoverChallenges();
      setChallenges(data);
    } catch (err) {
      console.error('Error loading discover challenges:', err);
      setError('No se pudieron cargar los desafíos. Inténtalo de nuevo.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadChallenges();
  }, [loadChallenges]);

  const handleJoin = async (challenge: DiscoverChallenge) => {
    setJoiningChallengeId(challenge.id);
    setActionError('');

    try {
      await joinChallenge(challenge.id);

      setChallenges((current) =>
        current.map((item) =>
          item.id === challenge.id
            ? { ...item, participationStatus: 'joined' }
            : item
        )
      );
    } catch (err) {
      console.error('Error joining challenge:', err);
      setActionError(
        'No se pudo completar tu inscripción. Inténtalo de nuevo.'
      );
    } finally {
      setJoiningChallengeId(null);
    }
  };

  const today = new Date();
  const todayKey = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-');

  return (
    <ScreenContainer
      refreshing={isLoading}
      onRefresh={() => {
        void loadChallenges();
      }}
    >
      <View style={styles.header}>
        <ThemedText style={styles.title}>
          Descubre desafíos
        </ThemedText>
      </View>

      {isLoading ? (
        <ActivityIndicator color={theme.primary} size="large" />
      ) : error ? (
        <Card style={styles.messageCard}>
          <ThemedText>{error}</ThemedText>
          <Button title="Reintentar" onPress={loadChallenges} />
        </Card>
      ) : challenges.length === 0 ? (
        <Card style={styles.messageCard}>
          <ThemedText>
            No hay desafíos disponibles en este momento. ¡Vuelve pronto!
          </ThemedText>
        </Card>
      ) : (
        <View style={styles.challengeList}>
          {challenges.map((challenge) => {
            const isEnded = challenge.endDate < todayKey;
            const isJoined = challenge.participationStatus === 'joined';
            const isJoining = joiningChallengeId === challenge.id;

            let buttonTitle = 'Unirme';

            if (isEnded) {
              buttonTitle = 'Finalizado';
            } else if (isJoined) {
              buttonTitle = 'Ya estás participando';
            } else if (challenge.participationStatus === 'withdrawn') {
              buttonTitle = 'Volver a unirme';
            }

            return (
              <Card key={challenge.id} style={styles.challengeCard}>
                <View style={styles.challengeHeader}>
                  <ThemedText type="subtitle">
                    {challenge.name}
                  </ThemedText>

                  <ThemedText type="small" themeColor="textSecondary">
                    {challenge.typeName}
                  </ThemedText>
                </View>

                {challenge.description ? (
                  <ThemedText>{challenge.description}</ThemedText>
                ) : null}

                <View style={styles.details}>
                  <View>
                    <ThemedText type="small" themeColor="textSecondary">
                      Objetivo
                    </ThemedText>
                    <ThemedText type="smallBold">
                      {formatTarget(challenge.typeCode, challenge.targetValue)}
                    </ThemedText>
                  </View>

                  <View>
                    <ThemedText type="small" themeColor="textSecondary">
                      Fecha de inicio
                    </ThemedText>
                    <ThemedText>
                      {formatDate(challenge.startDate)}
                    </ThemedText>
                  </View>

                  <View>
                    <ThemedText type="small" themeColor="textSecondary">
                      Fecha de finalización
                    </ThemedText>
                    <ThemedText>
                      {formatDate(challenge.endDate)}
                    </ThemedText>
                  </View>
                </View>

                <Button
                  title={isJoining ? 'Inscribiendo...' : buttonTitle}
                  onPress={() => handleJoin(challenge)}
                  disabled={isEnded || isJoined || joiningChallengeId !== null}
                />
              </Card>
            );
          })}
        </View>
      )}

      {actionError ? (
        <ThemedText themeColor="textSecondary">
          {actionError}
        </ThemedText>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 6,
  },
  title: {
    fontSize: 30,
    lineHeight: 38,
    fontWeight: '700',
  },
  challengeList: {
    gap: 16,
  },
  challengeCard: {
    gap: 16,
  },
  challengeHeader: {
    gap: 4,
  },
  details: {
    gap: 12,
  },
  messageCard: {
    gap: 16,
  },
});