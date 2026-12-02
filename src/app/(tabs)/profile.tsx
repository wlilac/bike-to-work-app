import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { ErrorMessage } from '@/components/ui/error-message';
import { useAuth } from '@/contexts/auth-context';

import { supabase } from '@/lib/supabase';

export default function ProfileScreen() {
  const {
    signOut,
    profile,
    isProfileLoading,
    profileError,
  } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  
  const [companyName, setCompanyName] = useState<string | null>(null);
  const [isCompanyLoading, setIsCompanyLoading] = useState(false);
  const [companyError, setCompanyError] = useState('');

  useEffect(() => {
    const companyId = profile?.company_id;

    if (typeof companyId !== 'string') {
      setCompanyName(null);
      setIsCompanyLoading(false);
      setCompanyError('');
      return;
    }

    let isActive = true;

    async function loadCompany(companyId: string) {
      setIsCompanyLoading(true);
      setCompanyError('');

      try {
        const { data, error } = await supabase
          .from('companies')
          .select('name')
          .eq('id', companyId)
          .single();

        if (error) throw error;

        if (isActive) {
          setCompanyName(data.name);
        }
      } catch (err) {
        console.error('Company fetch error:', err);

        if (isActive) {
          setCompanyError('No se pudo cargar tu organización.');
        }
      } finally {
        if (isActive) {
          setIsCompanyLoading(false);
        }
      }
    }

    loadCompany(companyId);

    return () => {
      isActive = false;
    };
  }, [profile?.company_id]);

  async function handleSignOut() {
    setError('');
    setIsSubmitting(true);

    try {
      await signOut();
    } catch (err) {
      console.error('Sign-out error:', err);
      setError('No pudimos cerrar tu sesión. Inténtalo de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.content}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <ThemedText type="title">Mi perfil</ThemedText>

            <ThemedText themeColor="textSecondary">
              Gestiona tu cuenta y tus preferencias.
            </ThemedText>
          </View>

          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>
              Información personal
            </ThemedText>

            {isProfileLoading ? (
              <ThemedText themeColor="textSecondary">
                Cargando información...
              </ThemedText>
            ) : profileError ? (
              <ErrorMessage>{profileError}</ErrorMessage>
            ) : profile ? (
              <View style={styles.infoCard}>
                <View style={styles.infoRow}>
                  <ThemedText themeColor="textSecondary">
                    Nombre
                  </ThemedText>
                  <ThemedText style={styles.infoValue}>
                    {profile.first_name} {profile.last_name}
                  </ThemedText>
                </View>

                <View style={styles.infoRow}>
                  <ThemedText themeColor="textSecondary">
                    Correo electrónico
                  </ThemedText>
                  <ThemedText style={styles.infoValue}>
                    {profile.email}
                  </ThemedText>
                </View>

                <View style={styles.infoRow}>
                  <ThemedText themeColor="textSecondary">
                    Organización
                  </ThemedText>

                  <ThemedText style={styles.infoValue}>
                    {isCompanyLoading
                      ? 'Cargando...'
                      : companyError
                        ? companyError
                        : companyName ?? 'Sin organización asignada'}
                  </ThemedText>
                </View>

              </View>
            ) : (
              <ThemedText themeColor="textSecondary">
                No se encontró información del perfil.
              </ThemedText>
            )}
          </View>

          {error ? (
            <ErrorMessage>{error}</ErrorMessage>
          ) : null}

          <Button
            title={isSubmitting ? 'Cerrando sesión...' : 'Cerrar sesión'}
            onPress={handleSignOut}
            disabled={isSubmitting}
          />
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 24,
    gap: 12,
  },
  header: {
    gap: 6,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  infoCard: {
    gap: 16,
    padding: 18,
    borderRadius: 16,
    backgroundColor: 'transparent',
  },
  infoRow: {
    gap: 5,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
  },
});
