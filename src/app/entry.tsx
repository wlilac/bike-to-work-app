import { router } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';

import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/contexts/auth-context';

export default function EntryScreen() {
  const {
    session,
    isLoading,
    profile,
    isProfileLoading,
    profileError,
    isRecoveringPassword,
  } = useAuth();

  useEffect(() => {
    if (
      isLoading ||
      (session && isProfileLoading) ||
      profileError
    ) {
      return;
    }

    if (isRecoveringPassword) {
      router.replace('/auth/reset-password');
    } else if (!session) {
      router.replace('/sign-in');
    } else if (!profile?.company_id) {
      router.replace('/onboarding');
    } else {
      router.replace('/(tabs)');
    }
  }, [
    session,
    isLoading,
    profile,
    isProfileLoading,
    profileError,
    isRecoveringPassword,
  ]);

  return (
    <ThemedView style={styles.container}>
      <ActivityIndicator size="large" />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});