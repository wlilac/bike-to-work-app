import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/hooks/use-theme';
import { getRideTypes, type RideTypeOption } from '@/lib/ride-types';
import {
  getTransportModes,
  type TransportModeOption,
} from '@/lib/transport-modes';

export default function RegisterRideScreen() {
  const theme = useTheme();

  const [rideTypes, setRideTypes] = useState<RideTypeOption[]>([]);
  const [transportModes, setTransportModes] = useState<
    TransportModeOption[]
  >([]);

  const [selectedRideTypeId, setSelectedRideTypeId] =
    useState<string | null>(null);
  const [selectedTransportModeId, setSelectedTransportModeId] =
    useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectionError, setSelectionError] = useState('');

  async function loadOptions() {
    setIsLoading(true);
    setError('');

    try {
      const [types, modes] = await Promise.all([
        getRideTypes(),
        getTransportModes(),
      ]);

      setRideTypes(types);
      setTransportModes(modes);
    } catch (err) {
      console.error('Error loading ride options:', err);
      setError('No se pudieron cargar las opciones del trayecto.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadOptions();
  }, []);

  function handleContinue() {
    const selectedRideType = rideTypes.find(
      (type) => type.id === selectedRideTypeId
    );

    const selectedTransportMode = transportModes.find(
      (mode) => mode.id === selectedTransportModeId
    );

    if (!selectedRideTypeId || !selectedTransportModeId) {
      setSelectionError(
        'Por favor, selecciona el propósito y el transporte alternativo.'
      );
      return;
    }

    if (!selectedRideType || !selectedTransportMode) {
      setSelectionError(
        'No se pudieron recuperar tus selecciones. Inténtalo de nuevo.'
      );
      return;
    }

    setSelectionError('');

    router.push({
      pathname: '/record-ride',
      params: {
        rideTypeId: selectedRideType.id,
        rideTypeName: selectedRideType.name,
        transportModeId: selectedTransportMode.id,
        transportModeName: selectedTransportMode.name,
      },
    });
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.heading}>
            <ThemedText type="title">
              Preparado para salir
            </ThemedText>

            <ThemedText themeColor="textSecondary">
              Cuéntanos un poco sobre tu trayecto antes de comenzar.
            </ThemedText>
          </View>

          {isLoading ? (
            <View style={styles.message}>
              <ActivityIndicator />
              <ThemedText themeColor="textSecondary">
                Cargando opciones...
              </ThemedText>
            </View>
          ) : error ? (
            <View style={styles.message}>
              <ThemedText themeColor="text">
                {error}
              </ThemedText>
              <Button
                title="Reintentar"
                onPress={loadOptions}
              />
            </View>
          ) : rideTypes.length === 0 || transportModes.length === 0 ? (
            <View style={styles.message}>
              <ThemedText themeColor="textSecondary">
                No hay opciones disponibles para registrar el trayecto.
              </ThemedText>
            </View>
          ) : (
            <>
              <View style={styles.section}>
                <View style={styles.sectionHeading}>
                  <ThemedText type="smallBold">
                    ¿Cuál es el propósito de tu trayecto?
                  </ThemedText>
                </View>

                <View style={styles.options}>
                  {rideTypes.map((type) => {
                    const isSelected = selectedRideTypeId === type.id;

                    return (
                      <Pressable
                        key={type.id}
                        onPress={() => {
                          setSelectedRideTypeId(type.id);
                          setSelectionError('');
                        }}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: isSelected }}
                        style={[
                          styles.option,
                          {
                            backgroundColor: theme.backgroundElement,
                            borderColor: isSelected
                              ? theme.text
                              : theme.border,
                            borderWidth: isSelected ? 2 : 1,
                          },
                        ]}
                      >
                        <View style={styles.optionText}>
                          <ThemedText type="smallBold">
                            {type.name}
                          </ThemedText>

                          {type.description ? (
                            <ThemedText
                              themeColor="textSecondary"
                              type="small"
                            >
                              {type.description}
                            </ThemedText>
                          ) : null}
                        </View>

                        <View
                          style={[
                            styles.radio,
                            {
                              borderColor: isSelected
                                ? theme.text
                                : theme.border,
                            },
                          ]}
                        >
                          {isSelected ? (
                            <View
                              style={[
                                styles.radioSelected,
                                { backgroundColor: theme.text },
                              ]}
                            />
                          ) : null}
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.section}>
                <View style={styles.sectionHeading}>
                  <ThemedText type="smallBold">
                    ¿Cómo habrías realizado este viaje sin bicicleta?
                  </ThemedText>

                  <ThemedText themeColor="textSecondary" type="small">
                    Selecciona el medio de transporte que habrías utilizado
                    en su lugar.
                  </ThemedText>
                </View>

                <View style={styles.options}>
                  {transportModes.map((mode) => {
                    const isSelected =
                      selectedTransportModeId === mode.id;

                    return (
                      <Pressable
                        key={mode.id}
                        onPress={() => {
                          setSelectedTransportModeId(mode.id);
                          setSelectionError('');
                        }}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: isSelected }}
                        style={[
                          styles.option,
                          {
                            backgroundColor: theme.backgroundElement,
                            borderColor: isSelected
                              ? theme.text
                              : theme.border,
                            borderWidth: isSelected ? 2 : 1,
                          },
                        ]}
                      >
                        <View style={styles.optionText}>
                          <ThemedText type="smallBold">
                            {mode.name}
                          </ThemedText>
                        </View>

                        <View
                          style={[
                            styles.radio,
                            {
                              borderColor: isSelected
                                ? theme.text
                                : theme.border,
                            },
                          ]}
                        >
                          {isSelected ? (
                            <View
                              style={[
                                styles.radioSelected,
                                { backgroundColor: theme.text },
                              ]}
                            />
                          ) : null}
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </>
          )}

          {selectionError ? (
            <ThemedText themeColor="text">
              {selectionError}
            </ThemedText>
          ) : null}

          {!isLoading &&
          !error &&
          rideTypes.length > 0 &&
          transportModes.length > 0 ? (
            <Button
              title="Continuar"
              onPress={handleContinue}
            />
          ) : null}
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
  section: {
    gap: 12,
  },
  sectionHeading: {
    gap: 6,
  },
  options: {
    gap: 12,
  },
  option: {
    minHeight: 72,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  optionText: {
    flex: 1,
    gap: 4,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  message: {
    gap: 16,
    alignItems: 'center',
    paddingVertical: 24,
  },
});