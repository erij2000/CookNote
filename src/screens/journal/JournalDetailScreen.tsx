import React from 'react';
import { Alert, Image, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { RatingStars } from '@/components/molecules/RatingStars';
import { StateView } from '@/components/molecules/StateView';
import { AppLayout } from '@/components/templates/AppLayout';
import type { JournalStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import {
  selectUserJournalEntries,
  useJournalStore,
} from '@/store/useJournalStore';
import { useTheme } from '@/theme/ThemeContext';

type Props = NativeStackScreenProps<JournalStackParamList, 'JournalDetail'>;

export function JournalDetailScreen({ route, navigation }: Props) {
  const { entryId } = route.params;
  const { theme } = useTheme();
  const userId = useAuthStore((s) => s.currentUser?.id ?? '');

  const { entries, removeEntry } = useJournalStore(
    useShallow((s) => ({
      entries: selectUserJournalEntries(s, userId),
      removeEntry: s.removeEntry,
    })),
  );

  const entry = entries.find((e) => e.id === entryId);

  if (!entry) {
    return (
      <AppLayout title="Détail" onBack={() => navigation.goBack()}>
        <StateView type="error" message="Entrée introuvable." />
      </AppLayout>
    );
  }

  const handleDelete = () => {
    Alert.alert('Supprimer', 'Supprimer cette entrée du carnet ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          removeEntry(userId, entry.id);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <AppLayout
      title={entry.recipeTitle}
      onBack={() => navigation.goBack()}
      scrollable
    >
      {entry.photoUri ? (
        <Image
          source={{ uri: entry.photoUri }}
          style={[styles.photo, { borderRadius: theme.radius.lg }]}
          resizeMode="cover"
        />
      ) : null}

      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.md,
          },
        ]}
      >
        <AppText variant="h2">{entry.recipeTitle}</AppText>
        <AppText muted style={styles.date}>
          Réalisé le {entry.date}
        </AppText>
        <RatingStars rating={entry.rating} size={26} />
        <AppText style={styles.comment}>
          {entry.comment || 'Aucun commentaire.'}
        </AppText>
      </View>

      <AppButton
        title="Supprimer cette entrée"
        variant="danger"
        onPress={handleDelete}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  photo: {
    width: '100%',
    height: 240,
    marginBottom: 16,
  },
  card: {
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
    gap: 8,
  },
  date: {
    marginBottom: 4,
  },
  comment: {
    marginTop: 8,
    lineHeight: 22,
  },
});
