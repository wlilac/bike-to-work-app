import { supabase } from '@/lib/supabase';
import { makeRedirectUri } from 'expo-auth-session';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  TextInput,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { ErrorMessage } from '@/components/ui/error-message';
import { MaxContentWidth } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function SignInScreen() {
  const theme = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [isSendingRecovery, setIsSendingRecovery] = useState(false);
  const [recoverySuccess, setRecoverySuccess] = useState('');

  async function handleSignIn() {
    setError('');

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError('Introduce tu correo electrónico y contraseña.');
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (error) {
        throw error;
      }
    } catch (err) {
      console.error('Sign-in error:', err);
      setError('No pudimos iniciar sesión. Verifica tu correo y contraseña.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handlePasswordRecovery() {
    setError('');
    setRecoverySuccess('');

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Introduce tu correo electrónico para recuperar tu contraseña.');
      return;
    }

    setIsSendingRecovery(true);

    try {
      const redirectTo = makeRedirectUri({
        scheme: 'biketoworkapp',
        path: 'auth/callback',
      });

      const { error } = await supabase.auth.resetPasswordForEmail(
        normalizedEmail,
        { redirectTo }
      );

      if (error) throw error;

      setRecoverySuccess(
        'Si existe una cuenta asociada a este correo, recibirás un enlace para restablecer tu contraseña.'
      );
    } catch (err) {
      console.error('Password recovery request error:', err);
      setError(
        'No pudimos procesar tu solicitud. Inténtalo nuevamente más tarde.'
      );
    } finally {
      setIsSendingRecovery(false);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior='padding'
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.header}>
              <ThemedText style={styles.logo}>
                GiroVerde
              </ThemedText>

              <ThemedText type="subtitle" style={styles.title}>
                ¡Qué bueno tenerte aquí!
              </ThemedText>

              <ThemedText themeColor="textSecondary">
                Inicia sesión para continuar con tu recorrido.
              </ThemedText>
            </View>

            <View style={styles.form}>
              <View style={styles.field}>
                <ThemedText type="smallBold">Correo electrónico</ThemedText>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="tu@correo.com"
                  placeholderTextColor={theme.textSecondary}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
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
                <ThemedText type="smallBold">Contraseña</ThemedText>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Tu contraseña"
                  placeholderTextColor={theme.textSecondary}
                  secureTextEntry
                  autoCapitalize="none"
                  autoComplete="current-password"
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

              <View style={styles.forgotPassword}>
                <ThemedText
                  type="linkPrimary"
                  onPress={handlePasswordRecovery}
                >
                  {isSendingRecovery
                    ? 'Enviando enlace...'
                    : '¿Olvidaste tu contraseña?'}
                </ThemedText>
              </View>

              {error ? (
                <ErrorMessage align="center">{error}</ErrorMessage>
              ) : null}

              {recoverySuccess ? (
                <ThemedText style={styles.success}>
                  {recoverySuccess}
                </ThemedText>
              ) : null}

              <Button
                title={isSubmitting ? 'Iniciando sesión...' : 'Iniciar sesión'}
                onPress={handleSignIn}
                disabled={isSubmitting}
              />
            </View>

            <View style={styles.footer}>
              <ThemedText themeColor="textSecondary">
                ¿Todavía no tienes una cuenta?
              </ThemedText>

              <ThemedText
                type="linkPrimary"
                onPress={() => router.push('/sign-up')}
              >
                Crear una cuenta
              </ThemedText>
            </View>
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
    alignItems: 'center',
  },
  keyboardView: {
    flex: 1,
    width: '100%',
  },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    justifyContent: 'center',
    padding: 24,
    paddingBottom: 48,
    gap: 32,
  },
  header: {
    gap: 10,
  },
  logo: {
    fontSize: 30,
    fontWeight: '800',
    color: '#24452D',
    marginBottom: 20,
  },
  title: {
    fontSize: 25,
  },
  form: {
    gap: 20,
  },
  field: {
    gap: 8,
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  forgotPassword: {
    alignItems: 'flex-end',
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
  },
  success: {
    color: '#398044',
    fontSize: 14,
    lineHeight: 20,
  },
});