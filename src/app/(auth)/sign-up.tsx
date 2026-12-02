import { router } from 'expo-router';
import { useEffect, useState } from 'react';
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

import { supabase } from '@/lib/supabase';
import { makeRedirectUri } from 'expo-auth-session';

export default function SignUpScreen() {
  const theme = useTheme();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [accountCreated, setAccountCreated] = useState(false);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (countdown <= 0) return;

    const timer = setInterval(() => {
      setCountdown((current) => Math.max(0, current - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown]);

  
async function handleSignUp() {
  setError('');
  setSuccess('');

  const normalizedEmail = email.trim().toLowerCase();

  // Validate the email for both operations.
  if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    setError('Introduce un correo electrónico válido.');
    return;
  }

  // If the account already exists, resend its confirmation email.
  if (accountCreated) {
    if (countdown > 0) return;

    setIsSubmitting(true);

    try {
      const redirectTo = makeRedirectUri({
        scheme: 'biketoworkapp',
        path: 'auth/callback',
      });

      const { error: resendError } = await supabase.auth.resend({
        type: 'signup',
        email: normalizedEmail,
        options: {
          emailRedirectTo: redirectTo,
        },
      });

      if (resendError) throw resendError;

      setCountdown(120);
      setSuccess(
        'Te enviamos otro correo de verificación. Revisa tu bandeja de entrada.'
      );
    } catch (err) {
      console.error('Resend confirmation error:', err);
      setError(
        'No pudimos enviar otro correo. Inténtalo nuevamente más tarde.'
      );
    } finally {
      setIsSubmitting(false);
    }

    return;
  }

  // Validate the additional fields required for account creation.
  if (!firstName.trim() || !lastName.trim()) {
    setError('Por favor, introduce tu nombre y apellido.');
    return;
  }

  if (!password) {
    setError('Introduce una contraseña.');
    return;
  }

  if (password !== confirmPassword) {
    setError('Las contraseñas no coinciden.');
    return;
  }

  setIsSubmitting(true);

  try {
    const redirectTo = makeRedirectUri({
      scheme: 'biketoworkapp',
      path: 'auth/callback',
    });

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        emailRedirectTo: redirectTo,
        data: {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
        },
      },
    });

    if (signUpError) throw signUpError;

    if (data.session) {
      setSuccess(
        '¡Cuenta creada! Ahora podrás continuar con la vinculación a tu organización.'
      );
    } else {
      setAccountCreated(true);
      setCountdown(120);
      setSuccess(
        '¡Cuenta creada! Revisa tu correo para verificar tu dirección. Podrás solicitar otro correo en 120 segundos.'
      );
    }
  } catch (err) {
    console.error('Sign-up error:', err);
    setError(
      'No pudimos crear tu cuenta. Verifica tus datos e inténtalo de nuevo.'
    );
  } finally {
    setIsSubmitting(false);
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
                Crea tu cuenta
              </ThemedText>

              <ThemedText themeColor="textSecondary">
                Empieza a registrar tus viajes y descubrir tu impacto.
              </ThemedText>
            </View>

            <View style={styles.form}>
              {!accountCreated && (
                <>
                  <View style={styles.field}>
                    <ThemedText type="smallBold">Nombre</ThemedText>
                    <TextInput
                      value={firstName}
                      onChangeText={setFirstName}
                      placeholder="Tu nombre"
                      placeholderTextColor={theme.textSecondary}
                      autoCapitalize="words"
                      autoComplete="given-name"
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
                    <ThemedText type="smallBold">Apellido</ThemedText>
                    <TextInput
                      value={lastName}
                      onChangeText={setLastName}
                      placeholder="Tu apellido"
                      placeholderTextColor={theme.textSecondary}
                      autoCapitalize="words"
                      autoComplete="family-name"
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
                </>
              )}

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
                  editable={!accountCreated}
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

              {!accountCreated && (
                <>
                  <View style={styles.field}>
                    <ThemedText type="smallBold">Contraseña</ThemedText>
                    <TextInput
                      value={password}
                      onChangeText={setPassword}
                      placeholder="Crea una contraseña"
                      placeholderTextColor={theme.textSecondary}
                      secureTextEntry
                      autoCapitalize="none"
                      autoComplete="new-password"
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
                      Confirmar contraseña
                    </ThemedText>
                    <TextInput
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      placeholder="Repite tu contraseña"
                      placeholderTextColor={theme.textSecondary}
                      secureTextEntry
                      autoCapitalize="none"
                      autoComplete="new-password"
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
                </>
              )}

              {error ? (
                <ErrorMessage>{error}</ErrorMessage>
              ) : null}

              {success ? (
                <ThemedText style={styles.success}>
                  {success}
                </ThemedText>
              ) : null}

              <Button
                title={
                  isSubmitting
                    ? accountCreated
                      ? 'Enviando correo...'
                      : 'Creando cuenta...'
                    : accountCreated
                      ? countdown > 0
                        ? `Reenviar correo (${countdown}s)`
                        : 'Reenviar correo de verificación'
                      : 'Crear cuenta'
                }
                onPress={handleSignUp}
                disabled={isSubmitting || (accountCreated && countdown > 0)}
              />
            </View>

            <View style={styles.footer}>
              <ThemedText themeColor="textSecondary">
                ¿Ya tienes una cuenta?
              </ThemedText>

              <ThemedText
                type="linkPrimary"
                onPress={() => router.replace('/sign-in')}
              >
                Iniciar sesión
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
    padding: 24,
    paddingBottom: 48,
    gap: 28,
  },
  header: {
    gap: 10,
  },
  logo: {
    fontSize: 30,
    fontWeight: '800',
    color: '#24452D',
    marginBottom: 12,
  },
  title: {
    fontSize: 25,
  },
  form: {
    gap: 18,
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
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    paddingBottom: 20,
  },
  success: {
    color: '#398044',
    fontSize: 14,
    lineHeight: 20,
  },
});
