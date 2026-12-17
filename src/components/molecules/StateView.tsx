import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme/ThemeContext';

export interface StateViewProps {
  type: 'loading' | 'empty' | 'error';
  message?: string;
  onRetry?: () => void;
}

export function StateView({ type, message, onRetry }: StateViewProps) {
  const { theme } = useTheme();

  if (type === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <AppText muted style={styles.text}>
          {message ?? 'Chargement en cours...'}
        </AppText>
      </View>
    );
  }

  if (type === 'error') {
    return (
      <View style={styles.center}>
        <AppText style={styles.emoji}>⚠️</AppText>
        <AppText variant="h3" style={styles.title}>
          Oups, une erreur est survenue
        </AppText>
        <AppText muted style={styles.text}>
          {message ?? 'Impossible de récupérer les données.'}
        </AppText>
        {onRetry ? (
          <AppButton
            title="Réessayer"
            onPress={onRetry}
            variant="primary"
            compact
            style={styles.retryBtn}
          />
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.center}>
      <AppText style={styles.emoji}>🍽️</AppText>
      <AppText muted style={styles.text}>
        {message ?? 'Aucun élément à afficher.'}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    paddingVertical: 36,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 34,
    marginBottom: 8,
  },
  title: {
    marginBottom: 4,
    textAlign: 'center',
  },
  text: {
    textAlign: 'center',
    marginTop: 6,
  },
  retryBtn: {
    marginTop: 14,
  },
});
