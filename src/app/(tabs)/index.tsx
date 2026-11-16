import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { router } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { BottomTabInset, MaxContentWidth } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function HomeScreen() {
  const theme = useTheme();

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Greeting */}
          <View style={styles.header}>
            <View>
              <ThemedText themeColor="textSecondary" type="small">
                TU ESPACIO DE MOVILIDAD
              </ThemedText>
              <ThemedText style={styles.greeting}>
                ¡Hola! 👋
              </ThemedText>
            </View>
          </View>

          {/* Main action */}
          <Card
            style={[
              styles.heroCard,
              {
                backgroundColor: theme.heroBackground,
                borderColor: theme.heroBackground,
              },
            ]}
          >
            <ThemedText themeColor="heroText" type="smallBold">
              CADA VIAJE CUENTA
            </ThemedText>

            <ThemedText themeColor="heroText" style={styles.heroTitle}>
              Muévete diferente.
            </ThemedText>

            <ThemedText
              themeColor="heroText"
              style={styles.heroDescription}
            >
              Súmate a una forma de movilidad más saludable y sostenible.
            </ThemedText>

            <Button
              title="Registrar viaje"
              onPress={() => router.push('/register-ride')}
            />
          </Card>

          {/* Statistics */}
          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Tu impacto
            </ThemedText>

            <View style={styles.statsRow}>
              <Card style={styles.statCard}>
                <ThemedText themeColor="textSecondary" type="small">
                  DISTANCIA
                </ThemedText>
                <ThemedText style={styles.statValue}>
                  42.5
                </ThemedText>
                <ThemedText themeColor="textSecondary" type="small">
                  kilómetros
                </ThemedText>
              </Card>

              <Card style={styles.statCard}>
                <ThemedText themeColor="textSecondary" type="small">
                  CO₂ AHORRADO
                </ThemedText>
                <ThemedText style={styles.statValue}>
                  8.4
                </ThemedText>
                <ThemedText themeColor="textSecondary" type="small">
                  kilogramos
                </ThemedText>
              </Card>
            </View>
          </View>

          {/* Monthly challenge */}
          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Tu desafío
            </ThemedText>

            <Card style={styles.challengeCard}>
              <ThemedText type="smallBold" themeColor="textSecondary">
                DESAFÍO DEL MES
              </ThemedText>

              <ThemedText style={styles.challengeTitle}>
                60 km en bicicleta
              </ThemedText>

              <View style={styles.progressLabels}>
                <ThemedText type="small" themeColor="textSecondary">
                  Tu progreso
                </ThemedText>
                <ThemedText type="smallBold">
                  42.5 / 60 km
                </ThemedText>
              </View>

              <View
                style={[
                  styles.progressTrack,
                  { backgroundColor: theme.backgroundSelected },
                ]}
              >
                <View
                  style={[
                    styles.progressFill,
                    { backgroundColor: theme.primary },
                  ]}
                />
              </View>

              <ThemedText type="small" themeColor="textSecondary">
                ¡Ya completaste el 71% del desafío!
              </ThemedText>
            </Card>
          </View>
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
    alignItems: 'center',
  },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    padding: 24,
    paddingBottom: BottomTabInset + 24,
    gap: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 30,
    lineHeight: 38,
    fontWeight: '700',
  },
  heroCard: {
    padding: 24,
    gap: 14,
    borderRadius: 24,
  },
  heroTitle: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '700',
  },
  heroDescription: {
    fontSize: 15,
    lineHeight: 23,
  },
  section: {
    gap: 14,
  },
  sectionTitle: {
    fontSize: 21,
    lineHeight: 28,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    gap: 6,
    padding: 16,
  },
  statValue: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '700',
  },
  challengeCard: {
    gap: 12,
  },
  challengeTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTrack: {
    height: 10,
    borderRadius: 10,
    overflow: 'hidden',
  },
  progressFill: {
    width: '71%',
    height: '100%',
    borderRadius: 10,
  },
});
