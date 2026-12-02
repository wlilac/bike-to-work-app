import { router } from 'expo-router';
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
import { useTheme } from '@/hooks/use-theme';
import { supabase } from '@/lib/supabase';

export default function ResetPasswordScreen() {
  const theme = useTheme();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  async function handleResetPassword() {
    setError('');

    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setIsSubmitting(true);

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) throw updateError;

      setSuccess(true);
    } catch (err) {
      console.error('Password reset error:', err);
      setError(
        'No pudimos actualizar tu contraseña. Solicita un nuevo enlace e inténtalo otra vez.'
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

              <ThemedText type="subtitle" style={styles.title}>
                Restablecer contraseña
              </ThemedText>

              <ThemedText themeColor="textSecondary">
                Introduce tu nueva contraseña para recuperar el acceso a tu cuenta.
              </ThemedText>
            </View>

            {!success ? (
              <View style={styles.form}>
                <View style={styles.field}>
                  <ThemedText type="smallBold">
                    Nueva contraseña
                  </ThemedText>

                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Nueva contraseña"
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

                {error ? (
                  <ErrorMessage>{error}</ErrorMessage>
                ) : null}

                <Button
                  title={
                    isSubmitting
                      ? 'Actualizando...'
                      : 'Guardar nueva contraseña'
                  }
                  onPress={handleResetPassword}
                  disabled={isSubmitting}
                />
              </View>
            ) : (
              <View style={styles.form}>
                <ThemedText style={styles.success}>
                  ¡Tu contraseña se actualizó correctamente!
                </ThemedText>

                <Button
                  title="Volver a iniciar sesión"
                  onPress={async () => {
                    await supabase.auth.signOut();
                    router.replace('/sign-in');
                  }}
                />
              </View>
            )}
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
    gap: 32,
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
  success: {
    color: '#398044',
    fontSize: 15,
    lineHeight: 22,
  },
});
