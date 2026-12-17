import React from 'react';
import { Alert, StyleSheet, Switch, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { AppLayout } from '@/components/templates/AppLayout';
import { useUserStats } from '@/hooks/useDerivedStats';
import type { RootStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useJournalStore } from '@/store/useJournalStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useShoppingStore } from '@/store/useShoppingStore';
import { useTheme } from '@/theme/ThemeContext';

type Props = NativeStackScreenProps<RootStackParamList, 'ProfileModal'>;

export function ProfileModalScreen({ navigation }: Props) {
  const { theme, isDark, toggleTheme } = useTheme();

  const {
    currentUser,
    simulateErrors,
    toggleSimulateErrors,
    logout,
    deleteAccount,
  } = useAuthStore(
    useShallow((s) => ({
      currentUser: s.currentUser,
      simulateErrors: s.simulateErrors,
      toggleSimulateErrors: s.toggleSimulateErrors,
      logout: s.logout,
      deleteAccount: s.deleteAccount,
    })),
  );

  const clearUserRecipes = useRecipesStore((s) => s.clearUserRecipes);
  const clearUserFavorites = useFavoritesStore((s) => s.clearUserFavorites);
  const clearUserShopping = useShoppingStore((s) => s.clearUserShopping);
  const clearUserJournal = useJournalStore((s) => s.clearUserJournal);

  const userId = currentUser?.id ?? '';
  const stats = useUserStats(userId);

  const handleDeleteAccount = () => {
    Alert.alert(
      'Supprimer le compte',
      'Cette action supprimera définitivement votre compte ainsi que toutes vos recettes, favoris, courses et entrées du carnet.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer définitivement',
          style: 'destructive',
          onPress: () => {
            const deletedId = deleteAccount();
            if (deletedId) {
              clearUserRecipes(deletedId);
              clearUserFavorites(deletedId);
              clearUserShopping(deletedId);
              clearUserJournal(deletedId);
            }
          },
        },
      ],
    );
  };

  return (
    <AppLayout
      title="Profil & Réglages"
      onBack={() => navigation.goBack()}
      scrollable
    >
      {/* Infos utilisateur */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.lg,
          },
        ]}
      >
        <AppText variant="h2">{currentUser?.name ?? 'Étudiant'}</AppText>
        <AppText muted>{currentUser?.email ?? ''}</AppText>
      </View>

      {/* Statistiques dynamiques */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.lg,
          },
        ]}
      >
        <AppText variant="h3" style={styles.cardTitle}>
          Statistiques
        </AppText>
        <View style={styles.statRow}>
          <AppText>Recettes favorites</AppText>
          <AppText bold color={theme.colors.primary}>
            {stats.favoritesCount}
          </AppText>
        </View>
        <View style={styles.statRow}>
          <AppText>Recettes créées</AppText>
          <AppText bold color={theme.colors.primary}>
            {stats.customRecipesCount}
          </AppText>
        </View>
        <View style={styles.statRow}>
          <AppText>Plats réalisés (carnet)</AppText>
          <AppText bold color={theme.colors.primary}>
            {stats.journalCount}
          </AppText>
        </View>
        <View style={styles.statRow}>
          <AppText>Note moyenne du carnet</AppText>
          <AppText bold color={theme.colors.warning}>
            {stats.averageRating > 0 ? `${stats.averageRating} / 5 ★` : '—'}
          </AppText>
        </View>
      </View>

      {/* Réglages */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.lg,
          },
        ]}
      >
        <View style={styles.switchRow}>
          <View style={styles.switchInfo}>
            <AppText variant="label">Thème sombre</AppText>
            <AppText variant="caption" muted>
              Persisté automatiquement dans MMKV
            </AppText>
          </View>
          <Switch value={isDark} onValueChange={toggleTheme} />
        </View>

        <View
          style={[
            styles.divider,
            { backgroundColor: theme.colors.border },
          ]}
        />

        <View style={styles.switchRow}>
          <View style={styles.switchInfo}>
            <AppText variant="label">Simuler des erreurs</AppText>
            <AppText variant="caption" muted>
              Fait échouer 1 requête repository sur 3
            </AppText>
          </View>
          <Switch
            value={simulateErrors}
            onValueChange={toggleSimulateErrors}
          />
        </View>
      </View>

      <AppButton
        title="Se déconnecter"
        variant="outline"
        onPress={logout}
        style={styles.actionBtn}
      />

      <AppButton
        title="Supprimer mon compte et mes données"
        variant="danger"
        onPress={handleDeleteAccount}
        style={styles.actionBtn}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
  },
  cardTitle: {
    marginBottom: 10,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  switchInfo: {
    flex: 1,
    paddingRight: 12,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  actionBtn: {
    marginBottom: 10,
  },
});
