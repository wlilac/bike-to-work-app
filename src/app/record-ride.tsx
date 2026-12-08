import {
  router,
  useLocalSearchParams,
  usePreventRemove,
} from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/hooks/use-theme';
import { createRideRecorder } from '@/lib/create-ride-recorder';
import type { RideRecordingState } from '@/lib/ride-recorder';

function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export default function RecordRideScreen() {
  const theme = useTheme();

  const {
    rideTypeId,
    rideTypeName,
    transportModeId,
    transportModeName,
  } = useLocalSearchParams<{
    rideTypeId?: string;
    rideTypeName?: string;
    transportModeId?: string;
    transportModeName?: string;
  }>();

  const recorderRef = useRef(createRideRecorder());

  const [recordingState, setRecordingState] =
    useState<RideRecordingState>('idle');
  const [distanceMeters, setDistanceMeters] = useState(0);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [recordingError, setRecordingError] = useState('');
  const [startedAt, setStartedAt] = useState<string | null>(null);

  const shouldPreventRemoval =
  recordingState === 'recording' ||
  recordingState === 'paused';

  usePreventRemove(shouldPreventRemoval, ({ repeat }) => {
    Alert.alert(
      '¿Salir del registro?',
      'Si sales ahora, perderás el trayecto que estás grabando. ¿Quieres continuar?',
      [
        {
          text: 'Seguir grabando',
          style: 'cancel',
        },
        {
          text: 'Salir y descartar',
          style: 'destructive',
          onPress: () => {
            try {
              recorderRef.current.discard();
              setRecordingState('idle');
              repeat();
            } catch (err) {
              console.error('Error discarding ride:', err);
              setRecordingError(
                'No se pudo descartar el trayecto. Inténtalo de nuevo.'
              );
            }
          },
        },
      ]
    );
  });

  useEffect(() => {
    if (recordingState !== 'recording') {
      return;
    }

    const interval = setInterval(() => {
      setDurationSeconds(recorderRef.current.getDurationSeconds());
    }, 1000);

    return () => clearInterval(interval);
  }, [recordingState]);

  async function handleStartRecording() {
    setRecordingError('');
    setDistanceMeters(0);
    setDurationSeconds(0);
    setStartedAt(null);

    if (
      !rideTypeId ||
      !rideTypeName ||
      !transportModeId ||
      !transportModeName
    ) {
      setRecordingError(
        'Faltan datos del trayecto. Vuelve a seleccionar tus opciones.'
      );
      return;
    }

    try {
      await recorderRef.current.start((distance) => {
        setDistanceMeters(distance);
      });

      setStartedAt(new Date().toISOString());
      setRecordingState(recorderRef.current.getState());
    } catch (err) {
      console.error('Error starting ride:', err);
      setRecordingError(
        'No se pudo iniciar el trayecto. Comprueba los permisos de ubicación e inténtalo de nuevo.'
      );
    }
  }

  async function handlePauseRecording() {
    setRecordingError('');

    try {
      await recorderRef.current.pause();
      setRecordingState(recorderRef.current.getState());
      setDurationSeconds(recorderRef.current.getDurationSeconds());
    } catch (err) {
      console.error('Error pausing ride:', err);
      setRecordingError('No se pudo pausar el trayecto.');
    }
  }

  async function handleResumeRecording() {
    setRecordingError('');

    try {
      await recorderRef.current.resume((distance) => {
        setDistanceMeters(distance);
      });

      setRecordingState(recorderRef.current.getState());
    } catch (err) {
      console.error('Error resuming ride:', err);
      setRecordingError(
        'No se pudo reanudar el trayecto. Comprueba los permisos de ubicación.'
      );
    }
  }

  function handleStopRecording() {
    setRecordingError('');

    if (
      !rideTypeId ||
      !transportModeId ||
      !startedAt
    ) {
      setRecordingError(
        'No se pudieron recuperar los datos del trayecto.'
      );
      return;
    }

    try {
      const result = recorderRef.current.stop();
      const endedAt = new Date().toISOString();

      setDistanceMeters(result.distanceMeters);
      setDurationSeconds(result.durationSeconds);
      setRecordingState(recorderRef.current.getState());

      router.push({
        pathname: '/review-ride',
        params: {
          rideTypeId,
          transportModeId,
          distanceMeters: String(result.distanceMeters),
          durationSeconds: String(result.durationSeconds),
          startedAt,
          endedAt,
        },
      });
    } catch (err) {
      console.error('Error stopping ride:', err);
      setRecordingError('No se pudo finalizar el trayecto.');
    }
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.heading}>
            <ThemedText type="title">
              Registro del trayecto
            </ThemedText>

            <View
              style={[
                styles.selectionCard,
                {
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.border,
                },
              ]}
            >
              <ThemedText type="smallBold">
                Datos del trayecto
              </ThemedText>

              <View style={styles.selectionRow}>
                <ThemedText themeColor="textSecondary" type="small">
                  Propósito
                </ThemedText>
                <ThemedText type="smallBold">
                  {rideTypeName || 'No seleccionado'}
                </ThemedText>
              </View>

              <View style={styles.selectionRow}>
                <ThemedText themeColor="textSecondary" type="small">
                  Transporte alternativo
                </ThemedText>
                <ThemedText type="smallBold">
                  {transportModeName || 'No seleccionado'}
                </ThemedText>
              </View>

              {recordingState === 'idle' ? (
                <Button
                  title="Cambiar selección"
                  onPress={() => router.back()}
                />
              ) : null}
            </View>
          </View>

          <View style={styles.recordingSection}>
            <View
              style={[
                styles.recordingCard,
                {
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.border,
                },
              ]}
            >
              <ThemedText themeColor="textSecondary" type="small">
                Estado
              </ThemedText>

              <ThemedText type="smallBold">
                {recordingState === 'idle' && 'Listo para comenzar'}
                {recordingState === 'recording' && 'Grabando trayecto'}
                {recordingState === 'paused' && 'Trayecto pausado'}
                {recordingState === 'completed' && 'Trayecto finalizado'}
              </ThemedText>

              <View style={styles.statistics}>
                <View style={styles.statistic}>
                  <ThemedText themeColor="textSecondary" type="small">
                    Distancia
                  </ThemedText>
                  <ThemedText type="title">
                    {(distanceMeters / 1000).toFixed(2)} km
                  </ThemedText>
                </View>

                <View style={styles.statistic}>
                  <ThemedText themeColor="textSecondary" type="small">
                    Tiempo
                  </ThemedText>
                  <ThemedText type="title">
                    {formatDuration(durationSeconds)}
                  </ThemedText>
                </View>
              </View>

              {recordingState === 'idle' ? (
                <Button
                  title="Iniciar trayecto"
                  onPress={handleStartRecording}
                />
              ) : null}

              {recordingState === 'recording' ? (
                <Button
                  title="Pausar"
                  onPress={handlePauseRecording}
                />
              ) : null}

              {recordingState === 'paused' ? (
                <>
                  <Button
                    title="Reanudar"
                    onPress={handleResumeRecording}
                  />
                  <Button
                    title="Finalizar trayecto"
                    onPress={handleStopRecording}
                  />
                </>
              ) : null}
            </View>

            {recordingError ? (
              <ThemedText themeColor="text">
                {recordingError}
              </ThemedText>
            ) : null}
          </View>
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
  },
  content: {
    padding: 24,
    paddingBottom: 48,
    gap: 24,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  heading: {
    gap: 8,
  },
  recordingSection: {
    gap: 12,
    paddingTop: 8,
  },
  recordingCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 16,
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
  selectionCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  selectionRow: {
    gap: 4,
  },
});