import {
  router,
  useLocalSearchParams,
  usePreventRemove,
} from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/hooks/use-theme';
import { createRideRecorder } from '@/lib/create-ride-recorder';
import type {
  GpsStatus,
  RideRecordingState,
} from '@/lib/ride-recorder';
import { LocationTrackingError } from '@/lib/ride-tracker';

import { saveRideDraft } from '@/lib/ride-drafts';
import * as Crypto from 'expo-crypto';

function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export default function RecordRideScreen() {
  const theme = useTheme();
  const { session } = useAuth();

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

  const [showSettingsLink, setShowSettingsLink] = useState(false);

  const [gpsStatus, setGpsStatus] = useState<GpsStatus>('inactive');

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
      setGpsStatus('inactive');
      return;
    }

    const interval = setInterval(() => {
      setDurationSeconds(recorderRef.current.getDurationSeconds());
      setGpsStatus(recorderRef.current.getGpsStatus());
    }, 1000);

    return () => clearInterval(interval);
  }, [recordingState]);

  function getLocationErrorMessage(err: unknown): string {
    if (!(err instanceof LocationTrackingError)) {
      return 'No se pudo iniciar el seguimiento GPS. Inténtalo de nuevo.';
    }

    switch (err.code) {
      case 'permission_denied':
        return 'Necesitamos permiso de ubicación para registrar tu trayecto. Puedes concederlo e intentarlo nuevamente.';

      case 'permission_settings_required':
        return 'El permiso de ubicación está bloqueado. Actívalo desde los ajustes de tu dispositivo.';

      case 'services_disabled':
        return 'Los servicios de ubicación están desactivados. Actívalos para registrar tu trayecto.';
    }
  }

  async function handleStartRecording() {
    setRecordingError('');
    setShowSettingsLink(false);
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
      console.error('Location tracking error:', err);

      setRecordingError(getLocationErrorMessage(err));
      setShowSettingsLink(
        err instanceof LocationTrackingError &&
        err.code === 'permission_settings_required'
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
    setShowSettingsLink(false);

    try {
      await recorderRef.current.resume((distance) => {
        setDistanceMeters(distance);
      });

      setRecordingState(recorderRef.current.getState());
    } catch (err) {
      console.error('Location tracking error:', err);

      setRecordingError(getLocationErrorMessage(err));
      setShowSettingsLink(
        err instanceof LocationTrackingError &&
        err.code === 'permission_settings_required'
      );
    }
  }

  async function handleStopRecording() {
    setRecordingError('');

    if (!session?.user.id) {
      setRecordingError('No se pudo identificar tu cuenta. Inténtalo de nuevo.');
      return;
    }

    if (!rideTypeId || !transportModeId || !startedAt) {
      setRecordingError('No se pudieron recuperar los datos del trayecto.');
      return;
    }

    try {
      const result = recorderRef.current.stop();
      const endedAt = new Date().toISOString();

      const draftId = Crypto.randomUUID();

      await saveRideDraft({
        id: draftId,
        userId: session.user.id,
        rideTypeId,
        transportModeId,
        distanceMeters: result.distanceMeters,
        durationSeconds: result.durationSeconds,
        startedAt,
        endedAt,
        createdAt: new Date().toISOString(),
      });

      setDistanceMeters(result.distanceMeters);
      setDurationSeconds(result.durationSeconds);
      setRecordingState(recorderRef.current.getState());

      router.push({
        pathname: '/review-ride',
        params: {
          draftId,
          rideTypeId,
          transportModeId,
          distanceMeters: String(result.distanceMeters),
          durationSeconds: String(result.durationSeconds),
          startedAt,
          endedAt,
        },
      });
    } catch (err) {
      console.error('Error stopping or saving ride draft:', err);
      setRecordingError('No se pudo guardar el trayecto. Inténtalo de nuevo.');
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

              <View style={styles.statistics}>
                <View style={styles.statistic}>
                  <ThemedText themeColor="textSecondary" type="small">
                    Propósito
                  </ThemedText>
                  <ThemedText type="smallBold">
                    {rideTypeName || 'No disponible'}
                  </ThemedText>
                </View>

                <View style={styles.statistic}>
                  <ThemedText themeColor="textSecondary" type="small">
                    Transporte alt.
                  </ThemedText>
                  <ThemedText type="smallBold">
                    {transportModeName || 'No disponible'}
                  </ThemedText>
                </View>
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
              <View style={styles.selectionRow}>
                <ThemedText themeColor="textSecondary" type="small">
                  Estado
                </ThemedText>

                <View style={styles.statusRow}>
                  <ThemedText type="smallBold">
                    {recordingState === 'idle' && 'Listo para comenzar'}
                    {recordingState === 'recording' && 'Grabando'}
                    {recordingState === 'paused' && 'Pausado'}
                    {recordingState === 'completed' && 'Finalizado'}
                  </ThemedText>

                  {recordingState === 'recording' ? (
                    <>
                      <ThemedText type="small" themeColor="textSecondary">
                        ·
                      </ThemedText>

                      <ThemedText
                        type="small"
                        themeColor={gpsStatus === 'error' ? 'error' : 'textSecondary'}
                      >
                        {gpsStatus === 'acquiring' && 'Buscando señal GPS...'}
                        {gpsStatus === 'active' && 'Señal GPS activa'}
                        {gpsStatus === 'error' && 'Error en el seguimiento GPS.'}
                      </ThemedText>
                    </>
                  ) : null}
                </View>
              </View>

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
              <View style={styles.errorContainer}>
                <ThemedText themeColor="error">
                  {recordingError}
                </ThemedText>

                {showSettingsLink ? (
                  <Pressable onPress={() => void Linking.openSettings()}>
                    <ThemedText themeColor="text" type="link" underline>
                      Abrir ajustes de la aplicación
                    </ThemedText>
                  </Pressable>
                ) : null}
              </View>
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
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 4,
  },
  errorContainer: {
    gap: 8,
  },
});