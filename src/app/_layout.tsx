import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StyleSheet, useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { AuthProvider, useAuth } from '@/contexts/auth-context';


SplashScreen.preventAutoHideAsync();


function RootNavigator() {
  const {
    session,
    isLoading,
    profile,
    isProfileLoading,
    profileError,
    isRecoveringPassword,
  } = useAuth();

  // Don't activate protected routes until auth and profile
  // loading have finished successfully.
  const isAuthReady =
    !isLoading &&
    (!session || !isProfileLoading) &&
    !profileError;

  const isSignedIn = isAuthReady && !!session;

  const needsOnboarding =
    isSignedIn &&
    !isRecoveringPassword &&
    !profile?.company_id;

  const hasOrganization =
    isSignedIn &&
    !isRecoveringPassword &&
    !!profile?.company_id;

  return (
    <>
      <AnimatedSplashOverlay />

      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="entry" />
        <Stack.Screen name="auth/callback" />
        <Stack.Screen name="auth/reset-password" />

        <Stack.Protected
          guard={isAuthReady && (!isSignedIn || isRecoveringPassword)}
          redirectTo="/entry"
        >
          <Stack.Screen name="(auth)" />
        </Stack.Protected>

        <Stack.Protected
          guard={needsOnboarding}
          redirectTo="/entry"
        >
          <Stack.Screen name="onboarding" />
        </Stack.Protected>

        <Stack.Protected
          guard={hasOrganization}
          redirectTo="/entry"
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="register-ride" />
          <Stack.Screen name="record-ride" />
          <Stack.Screen name="review-ride" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
