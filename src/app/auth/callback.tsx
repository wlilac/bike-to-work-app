import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ErrorMessage } from '@/components/ui/error-message';
import { useTheme } from '@/hooks/use-theme';
import { supabase } from '@/lib/supabase';

export default function AuthCallbackScreen() {
  const theme = useTheme();
  const url = Linking.useLinkingURL();

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const processedUrl = useRef<string | null>(null);

  useEffect(() => {
    if (!url || processedUrl.current === url) return;

    processedUrl.current = url;

    console.log('[Auth Callback] Screen received a link');

    async function handleCallback() {
      try {
        if (!url) return;

        const parsedUrl = new URL(url);

        // Supabase can return parameters in either the query
        // string or the URL fragment.
        const queryParams = new URLSearchParams(parsedUrl.search);
        const fragmentParams = new URLSearchParams(
          parsedUrl.hash.slice(1)
        );

        // Look in both locations for each parameter.
        const getParam = (key: string) =>
          queryParams.get(key) ?? fragmentParams.get(key);

        const errorCode = getParam('error_code');
        const errorDescription = getParam('error_description');

        if (errorCode) {
          throw new Error(errorDescription || errorCode);
        }

        const code = getParam('code');
        const accessToken = getParam('access_token');
        const refreshToken = getParam('refresh_token');
        const type = getParam('type');

        console.log('[Auth Callback] Link details:', {
          path: parsedUrl.pathname,
          hasCode: Boolean(code),
          hasAccessToken: Boolean(accessToken),
          hasRefreshToken: Boolean(refreshToken),
          type,
        });

        // Handle an authorization code if one is returned.
        if (code) {
          const { error } =
            await supabase.auth.exchangeCodeForSession(
              code
            );

          if (error) throw error;
        }

        // Handle access and refresh tokens.
        else if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (error) throw error;
        }

        else {
          throw new Error(
            'No encontramos información de autenticación en el enlace.'
          );
        }

        if (type === 'recovery') {
          router.replace('/auth/reset-password');
        } else {
          router.replace('/entry');
        }
      } catch (err) {
        console.error('Authentication callback error:', err);

        setError(
          'No pudimos procesar el enlace. ' +
          'Es posible que haya expirado o ya se haya utilizado. ' +
          'Intenta solicitar uno nuevo.'
        );
      } finally {
        setIsLoading(false);
      }
    }

    handleCallback();
  }, [url]);

  return (
    <ThemedView style={styles.container}>
      {isLoading ? (
        <>
          <ActivityIndicator
            size="large"
            color={theme.primary}
          />
          <ThemedText>
            Verificando tu correo electrónico...
          </ThemedText>
        </>
      ) : error ? (
        <ErrorMessage align="center">{error}</ErrorMessage>
      ) : (
        <ThemedText>
          ¡Correo electrónico verificado!
        </ThemedText>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
});
