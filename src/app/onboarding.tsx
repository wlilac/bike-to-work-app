import { useState } from 'react';
import {
  KeyboardAvoidingView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { ErrorMessage } from '@/components/ui/error-message';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/hooks/use-theme';
import { supabase } from '@/lib/supabase';

export default function OnboardingScreen() {
  const theme = useTheme();
  const { refreshProfile, signOut } = useAuth();

  const [invitationCode, setInvitationCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleJoinCompany() {
    setError('');

    const normalizedCode = invitationCode.trim().toUpperCase();

    if (!normalizedCode) {
      setError('Introduce el código de invitación de tu organización.');
      return;
    }

    setIsSubmitting(true);

    try {
      const { error: joinError } = await supabase.rpc(
        'join_company_with_code',
        {
          invitation_code: normalizedCode,
        }
      );

      if (joinError) throw joinError;

      await refreshProfile();
    } catch (err) {
      console.error('Company onboarding error:', err);
      setError(
        'No pudimos completar tu registro. Verifica el código e inténtalo nuevamente.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior="padding"
          style={styles.keyboardView}
        >
          <View style={styles.content}>
            <View style={styles.header}>
              <ThemedText style={styles.logo}>
                GiroVerde
              </ThemedText>

              <ThemedText type="title" style={styles.title}>
                ¡Bienvenido!
              </ThemedText>

              <ThemedText themeColor="textSecondary">
                Para comenzar, únete a tu organización introduciendo
                el código de invitación que te proporcionaron.
              </ThemedText>
            </View>

            <View style={styles.form}>
              <View style={styles.field}>
                <ThemedText type="smallBold">
                  Código de invitación
                </ThemedText>

                <TextInput
                  value={invitationCode}
                  onChangeText={setInvitationCode}
                  placeholder="Ej. GV-..."
                  placeholderTextColor={theme.textSecondary}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  autoComplete="off"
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

              {error ? (
                <ErrorMessage>{error}</ErrorMessage>
              ) : null}

              <Button
                title={
                  isSubmitting
                    ? 'Verificando código...'
                    : 'Unirme a mi organización'
                }
                onPress={handleJoinCompany}
                disabled={isSubmitting}
              />
            </View>

            <View style={styles.footer}>
              <ThemedText themeColor="textSecondary">
                ¿No tienes un código de invitación?
              </ThemedText>

              <ThemedText
                type="linkPrimary"
                onPress={async () => {
                  try {
                    await signOut();
                  } catch (err) {
                    console.error('Sign-out error:', err);
                    setError(
                      'No pudimos cerrar tu sesión. Inténtalo nuevamente.'
                    );
                  }
                }}
              >
                Cerrar sesión
              </ThemedText>
            </View>
          </View>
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
    alignItems: 'center',
  },
  keyboardView: {
    flex: 1,
    width: '100%',
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 40,
  },
  header: {
    gap: 12,
  },
  logo: {
    fontSize: 30,
    fontWeight: '800',
    color: '#24452D',
    marginBottom: 12,
  },
  title: {
    fontSize: 36,
    lineHeight: 42,
  },
  form: {
    gap: 20,
  },
  field: {
    gap: 8,
  },
  input: {
    height: 54,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    letterSpacing: 1,
  },
  footer: {
    alignItems: 'center',
    gap: 8,
  },
});
