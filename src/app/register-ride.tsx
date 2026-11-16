import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/hooks/use-theme';

function isValidDate(dateString: string): boolean {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dateString);

  if (!match) {
    return false;
  }

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export default function RegisterRideScreen() {
  const theme = useTheme();

  const [date, setDate] = useState(() => {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const year = today.getFullYear();

    return `${day}/${month}/${year}`;
    });
  const [distance, setDistance] = useState('');
  const [duration, setDuration] = useState('');
  const [notes, setNotes] = useState('');

  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  function handleSubmit() {
    setError('');
    setSuccess('');

    const distanceValue = Number(distance);
    const durationValue = Number(duration);

    if (!isValidDate(date)) {
      setError('Introduce una fecha válida en formato DD/MM/AAAA.');
      return;
    }

    if (!distance.trim() || !Number.isFinite(distanceValue) || distanceValue <= 0) {
      setError('Introduce una distancia válida mayor que cero.');
      return;
    }

    if (duration.trim() && (!Number.isFinite(durationValue) || durationValue <= 0)) {
      setError('Introduce una duración válida mayor que cero.');
      return;
    }

    setSuccess('Los datos del viaje son válidos. El registro aún no se ha guardado.');

    console.log({
      date,
      distance_km: distanceValue,
      duration_minutes: duration.trim() ? durationValue : null,
      notes: notes.trim() || null,
    });
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.keyboardView}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.heading}>
              <ThemedText type="title">Registrar viaje</ThemedText>
              <ThemedText themeColor="textSecondary">
                Registra tu trayecto en bicicleta.
              </ThemedText>
            </View>

            <View style={styles.field}>
              <ThemedText type="smallBold">Fecha</ThemedText>
              <TextInput
                value={date}
                onChangeText={setDate}
                placeholder="DD-MM-AAAA"
                placeholderTextColor={theme.textSecondary}
                style={[
                  styles.input,
                  {
                    color: theme.text,
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.border,
                  },
                ]}
              />
            </View>

            <View style={styles.field}>
              <ThemedText type="smallBold">
                Distancia (km) *
              </ThemedText>
              <TextInput
                value={distance}
                onChangeText={setDistance}
                placeholder="Ej. 5.2"
                placeholderTextColor={theme.textSecondary}
                keyboardType="decimal-pad"
                style={[
                  styles.input,
                  {
                    color: theme.text,
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.border,
                  },
                ]}
              />
            </View>

            <View style={styles.field}>
              <ThemedText type="smallBold">
                Duración (minutos)
              </ThemedText>
              <TextInput
                value={duration}
                onChangeText={setDuration}
                placeholder="Ej. 25"
                placeholderTextColor={theme.textSecondary}
                keyboardType="number-pad"
                style={[
                  styles.input,
                  {
                    color: theme.text,
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.border,
                  },
                ]}
              />
            </View>

            <View style={styles.field}>
              <ThemedText type="smallBold">Notas (opcional)</ThemedText>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="Añade algún detalle sobre tu viaje..."
                placeholderTextColor={theme.textSecondary}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                style={[
                  styles.input,
                  styles.notesInput,
                  {
                    color: theme.text,
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.border,
                  },
                ]}
              />
            </View>

            {error ? (
              <ThemedText themeColor="text">
                {error}
              </ThemedText>
            ) : null}

            {success ? (
              <ThemedText themeColor="primaryText">
                {success}
              </ThemedText>
            ) : null}

            <Button
              title="Guardar viaje"
              onPress={handleSubmit}
            />
          </ScrollView>
        </KeyboardAvoidingView>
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
  keyboardView: {
    flex: 1,
  },
  content: {
    padding: 24,
    gap: 24,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  heading: {
    gap: 8,
  },
  field: {
    gap: 8,
  },
  input: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
  },
  notesInput: {
    minHeight: 110,
    paddingTop: 14,
  },
});