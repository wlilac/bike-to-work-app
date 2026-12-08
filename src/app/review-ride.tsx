import {
  useLocalSearchParams,
  usePreventRemove,
  useRouter,
} from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTheme } from '@/hooks/use-theme';

import { getAppSettings } from '@/lib/app-settings';
import { calculateRideStats, type RideCalculations } from '@/lib/ride-calculations';
import { getRideTypes } from '@/lib/ride-types';
import { getTransportModes } from '@/lib/transport-modes';

import {
  getChallengeProgress,
  type ChallengeProgress,
} from '@/lib/challenge-progress';
import { submitCompletedRide } from '@/lib/rides';

function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours} h ${minutes} min`;
  }

  return `${minutes} min ${String(seconds).padStart(2, '0')} s`;
}

function formatChallengeValue(
  typeCode: string,
  value: number
): string {
  switch (typeCode) {
    case 'distance':
      return `${value.toFixed(2)} km`;

    case 'frequency':
      return `${value} ${value === 1 ? 'trayecto' : 'trayectos'}`;

    case 'consistency':
      return `${value} ${value === 1 ? 'día' : 'días'}`;

    case 'co2_reduction':
      return `${value.toFixed(3)} kg`;

    default:
      return String(value);
  }
}

export default function ReviewRideScreen() {
  const theme = useTheme();
  const router = useRouter();

  const {
    rideTypeId,
    transportModeId,
    distanceMeters,
    durationSeconds,
    startedAt,
    endedAt,
  } = useLocalSearchParams<{
    rideTypeId?: string;
    transportModeId?: string;
    distanceMeters?: string;
    durationSeconds?: string;
    startedAt?: string;
    endedAt?: string;
  }>();

  const [calculations, setCalculations] =
    useState<RideCalculations | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [hasSaved, setHasSaved] = useState(false);

  const [isDiscarding, setIsDiscarding] = useState(false);

  const disablePrevention = usePreventRemove(
    !hasSaved && !isDiscarding,
    () => {
      handleDiscardRide();
    }
  );

  const [challenges, setChallenges] = useState<ChallengeProgress[]>([]);
  const [isLoadingChallenges, setIsLoadingChallenges] = useState(false);
  const [challengeError, setChallengeError] = useState('');

  function handleDiscardRide() {
    if (isSaving) {
      Alert.alert(
        'Guardando trayecto',
        'Espera a que termine el proceso de guardado antes de salir.'
      );
      return;
    }

    Alert.alert(
      'Descartar trayecto',
      '¿Estás seguro de que quieres descartar este trayecto? Perderás los resultados y no se guardará en tu historial.',
      [
        {
          text: 'Seguir revisando',
          style: 'cancel',
        },
        {
          text: 'Descartar trayecto',
          style: 'destructive',
          onPress: () => {
            setIsDiscarding(true);
            disablePrevention();
            router.dismissTo('/register-ride');
          },
        },
      ]
    );
  }

  useEffect(() => {
    let isActive = true;

    async function loadRideCalculations() {
      setIsLoading(true);
      setError('');

      setCalculations(null);
      setChallenges([]);

      try {
        if (
          !rideTypeId ||
          !transportModeId ||
          !distanceMeters ||
          !durationSeconds ||
          !startedAt ||
          !endedAt
        ) {
          throw new Error('Faltan datos necesarios para revisar el trayecto.');
        }

        const parsedDistance = Number(distanceMeters);
        const parsedDuration = Number(durationSeconds);

        if (
          !Number.isFinite(parsedDistance) ||
          parsedDistance < 0 ||
          !Number.isFinite(parsedDuration) ||
          parsedDuration < 0
        ) {
          throw new Error('Los datos de distancia o duración no son válidos.');
        }

        const [settings, rideTypes, transportModes] = await Promise.all([
          getAppSettings(),
          getRideTypes(),
          getTransportModes(),
        ]);

        const selectedRideType = rideTypes.find(
          (type) => type.id === rideTypeId
        );

        const selectedTransportMode = transportModes.find(
          (mode) => mode.id === transportModeId
        );

        if (!selectedRideType || !selectedTransportMode) {
          throw new Error(
            'No se pudieron identificar las opciones seleccionadas.'
          );
        }

        const result = calculateRideStats({
          distanceMeters: parsedDistance,
          rideTypeCode: selectedRideType.code,
          transportModeCode: selectedTransportMode.code,
          settings,
        });

        if (isActive) {
          setCalculations(result);
        }
      } catch (err) {
        console.error('Error calculating ride:', err);

        if (isActive) {
          setError(
            err instanceof Error
              ? err.message
              : 'No se pudo calcular el resumen del trayecto.'
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadRideCalculations();

    return () => {
      isActive = false;
    };
  }, [
    rideTypeId,
    transportModeId,
    distanceMeters,
    durationSeconds,
    startedAt,
    endedAt,
  ]);

  async function handleSaveRide() {
    if (isSaving || hasSaved) return;

    if (
      !calculations ||
      !rideTypeId ||
      !transportModeId ||
      !startedAt ||
      !endedAt
    ) {
      setSaveError('Faltan datos necesarios para guardar el trayecto.');
      return;
    }

    setIsSaving(true);
    setSaveError('');
    setChallengeError('');

    try {
      await submitCompletedRide({
        ride_type: rideTypeId,
        alternative_transport_mode: transportModeId,
        started_at: startedAt,
        ended_at: endedAt,
        distance_km: calculations.distanceKm,
        duration_seconds: Number(durationSeconds),
        co2_avoided_kg: calculations.co2AvoidedKg,
        points: calculations.totalPoints,
      });

    } catch (err) {
      console.error('Error saving ride:', err);

      setSaveError(
        err instanceof Error
          ? err.message
          : 'No se pudo guardar el trayecto. Inténtalo nuevamente.'
      );

      setIsSaving(false);
      return;
    }

    // The ride is saved. Do not attempt to save it again if
    // the challenge-progress request fails.
    setHasSaved(true);
    setIsLoadingChallenges(true);

    try {
      const updatedChallenges = await getChallengeProgress(startedAt);
      setChallenges(updatedChallenges);
    } catch (err) {
      console.error('Error loading challenge progress:', err);
      setChallengeError(
        'Tu trayecto se guardó, pero no se pudo actualizar el progreso de tus desafíos.'
      );
    } finally {
      setIsLoadingChallenges(false);
      setIsSaving(false);
    }
  }

  const parsedDuration = Number(durationSeconds);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.heading}>
            <ThemedText type="title">
              Tu trayecto
            </ThemedText>

            <ThemedText themeColor="textSecondary">
              Revisa los resultados de tu recorrido antes de guardarlo.
            </ThemedText>
          </View>

          {isLoading ? (
            <View style={styles.message}>
              <ActivityIndicator />
              <ThemedText themeColor="textSecondary">
                Calculando resultados...
              </ThemedText>
            </View>
          ) : error ? (
            <View style={styles.message}>
              <ThemedText themeColor="text">
                {error}
              </ThemedText>
            </View>
          ) : calculations ? (
            <>
              {/* Ride statistics */}
              <View
                style={[
                  styles.card,
                  {
                    backgroundColor: theme.backgroundSelected,
                    borderColor: theme.primary,
                  },
                ]}
              >
                <ThemedText type="smallBold" style={{ color: theme.text }}>
                  Tu recorrido
                </ThemedText>

                <View style={styles.statistics}>
                  <View style={styles.statistic}>
                    <ThemedText themeColor="textSecondary" type="small">
                      Distancia
                    </ThemedText>
                    <ThemedText
                      type="title"
                      style={[styles.statisticValue, { color: theme.text }]}
                    >
                      {calculations.distanceKm.toFixed(2)} km
                    </ThemedText>
                  </View>

                  <View style={styles.statistic}>
                    <ThemedText themeColor="textSecondary" type="small">
                      Duración
                    </ThemedText>
                    <ThemedText
                      type="title"
                      style={[styles.statisticValue, { color: theme.text }]}
                    >
                      {formatDuration(parsedDuration)}
                    </ThemedText>
                  </View>
                </View>
              </View>

              {/* Impact */}
              <View
                style={[
                  styles.card,
                  styles.impactCard,
                  {
                    backgroundColor: theme.heroBackground,
                    borderColor: theme.heroBackground,
                  },
                ]}
              >
                <ThemedText
                  type="smallBold"
                  style={{ color: theme.heroText }}
                >
                  Tu impacto
                </ThemedText>

                <View style={styles.statistics}>
                  <View style={styles.statistic}>
                    <ThemedText
                      type="small"
                      style={{ color: theme.heroText, opacity: 0.8 }}
                    >
                      Puntos obtenidos
                    </ThemedText>
                    <ThemedText
                      type="title"
                      style={[styles.statisticValue, { color: theme.primary }]}
                    >
                      {calculations.totalPoints}
                    </ThemedText>
                    <ThemedText
                      type="small"
                      style={{ color: theme.heroText, opacity: 0.8 }}
                    >
                      {calculations.distancePoints} por distancia
                      {' + '}
                      {calculations.commuteBonus} por traslado
                    </ThemedText>
                  </View>

                  <View style={styles.statistic}>
                    <ThemedText
                      type="small"
                      style={{ color: theme.heroText, opacity: 0.8 }}
                    >
                      CO₂ evitado
                    </ThemedText>
                    <ThemedText
                      type="title"
                      style={[styles.statisticValue, { color: theme.primary }]}
                    >
                      {calculations.co2AvoidedKg.toFixed(3)}
                    </ThemedText>
                    <ThemedText
                      type="small"
                      style={{ color: theme.heroText, opacity: 0.8 }}
                    >
                      kilogramos
                    </ThemedText>
                  </View>
                </View>
              </View>

              {saveError ? (
                <ThemedText themeColor="text">
                  {saveError}
                </ThemedText>
              ) : null}

              <Pressable
                onPress={handleSaveRide}
                disabled={isSaving || hasSaved}
                style={[
                  styles.saveButton,
                  {
                    backgroundColor: hasSaved ? theme.backgroundSelected : theme.primary,
                    opacity: isSaving ? 0.7 : 1,
                  },
                ]}
              >
                {isSaving ? (
                  <ActivityIndicator color={theme.heroText} />
                ) : (
                  <ThemedText
                    type="smallBold"
                    style={{
                      color: hasSaved ? theme.text : theme.primaryText,
                    }}
                  >
                    {hasSaved ? 'Trayecto guardado' : 'Guardar trayecto'}
                  </ThemedText>
                )}
              </Pressable>

              <Pressable
                onPress={handleDiscardRide}
                disabled={isSaving || hasSaved}
                style={[
                  styles.saveButton,
                  { backgroundColor: theme.danger },
                ]}
              >
                <ThemedText
                  type="smallBold"
                  style={{ color: theme.onDanger }}
                >
                  Descartar trayecto
                </ThemedText>
              </Pressable>
            </>
          ) : null}
        </ScrollView>

          <Modal
            visible={hasSaved}
            transparent
            animationType="fade"
            onRequestClose={() => router.replace('/(tabs)')}
          >
            <View style={styles.modalOverlay}>
              <View
                style={[
                  styles.modalContent,
                  {
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.border,
                  },
                ]}
              >
                <ScrollView
                  style={{ flexShrink: 1 }}
                  contentContainerStyle={{ gap: 20 }}
                  showsVerticalScrollIndicator
                >
                  <ThemedText type="title" style={{ textAlign: 'center' }}>
                    🎉 ¡Trayecto guardado! 🎉
                  </ThemedText>

                  <ThemedText
                    themeColor="textSecondary"
                    style={{ textAlign: 'center' }}
                  >
                    ¡Buen trabajo! Estos son los resultados de tu recorrido.
                  </ThemedText>

                  {calculations ? (
                    <View style={styles.modalStats}>
                      <View style={styles.modalStat}>
                        <ThemedText themeColor="textSecondary" type="small">
                          Distancia
                        </ThemedText>
                        <ThemedText type="title">
                          {calculations.distanceKm.toFixed(2)} km
                        </ThemedText>
                      </View>

                      <View style={styles.modalStat}>
                        <ThemedText themeColor="textSecondary" type="small">
                          Puntos obtenidos
                        </ThemedText>
                        <ThemedText type="title" themeColor="accentText">
                          {calculations.totalPoints}
                        </ThemedText>
                      </View>

                      <View style={styles.modalStat}>
                        <ThemedText themeColor="textSecondary" type="small">
                          CO₂ evitado
                        </ThemedText>
                        <ThemedText type="title">
                          {calculations.co2AvoidedKg.toFixed(3)} kg
                        </ThemedText>
                      </View>
                    </View>
                  ) : null}
                </ScrollView>

                <Pressable
                  onPress={() => router.replace('/(tabs)')}
                  style={[
                    styles.saveButton,
                    { backgroundColor: theme.primary },
                  ]}
                >
                  <ThemedText
                    type="smallBold"
                    style={{ color: theme.primaryText }}
                  >
                    Volver al inicio
                  </ThemedText>
                </Pressable>
              </View>
            </View>
          </Modal>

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
  },
  content: {
    padding: 24,
    paddingBottom: 48,
    gap: 20,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  heading: {
    gap: 8,
  },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 20,
  },
  statistics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  statistic: {
    flex: 1,
    gap: 6,
  },
  message: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 12,
  },
  impactCard: {
    borderWidth: 0,
  },
  statisticValue: {
    fontSize: 32,
    lineHeight: 38,
  },
  challengeList: {
    gap: 20,
  },
  challenge: {
    gap: 10,
  },
  challengeHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  challengeTitle: {
    flex: 1,
    gap: 4,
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
    modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '90%',
    borderWidth: 1,
    borderRadius: 20,
    padding: 24,
    gap: 20,
  },
  modalStats: {
    gap: 16,
  },
  modalStat: {
    gap: 4,
    alignItems: 'center',
  },
  modalChallenges: {
    gap: 16,
  },
  saveButton: {
    minHeight: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
});
