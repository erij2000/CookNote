import React from 'react';
import { FlatList, Image, Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { ProfileHeaderButton } from '@/components/molecules/ProfileHeaderButton';
import { RatingStars } from '@/components/molecules/RatingStars';
import { StateView } from '@/components/molecules/StateView';
import { AppLayout } from '@/components/templates/AppLayout';
import type {
  JournalStackParamList,
  RootStackParamList,
} from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import {
  selectUserJournalEntries,
  useJournalStore,
} from '@/store/useJournalStore';
import { useTheme } from '@/theme/ThemeContext';

type Props = NativeStackScreenProps<JournalStackParamList, 'JournalHome'>;

export function JournalScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const rootNav =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const userId = useAuthStore((s) => s.currentUser?.id ?? '');

  const entries = useJournalStore(
    useShallow((s) => selectUserJournalEntries(s, userId)),
  );

  return (
    <AppLayout title="Carnet" rightAction={<ProfileHeaderButton />}>
      <View style={styles.actionsBar}>
        <AppButton
          title="+ Nouvelle entrée"
          onPress={() => navigation.navigate('JournalForm', {})}
          compact
          style={styles.flexBtn}
        />
        <AppButton
          title="📷 Scanner QR"
          variant="secondary"
          onPress={() => rootNav.navigate('QRScannerModal')}
          compact
          style={styles.flexBtn}
        />
      </View>

      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <StateView
            type="empty"
            message="Votre carnet est vide. Photographiez un plat réalisé ou scannez un QR code !"
          />
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              navigation.navigate('JournalDetail', { entryId: item.id })
            }
            style={[
              styles.card,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.md,
              },
            ]}
          >
            {item.photoUri ? (
              <Image
                source={{ uri: item.photoUri }}
                style={[styles.thumb, { borderRadius: theme.radius.sm }]}
              />
            ) : (
              <View
                style={[
                  styles.thumb,
                  styles.noPhoto,
                  {
                    backgroundColor: theme.colors.surfaceAlt,
                    borderRadius: theme.radius.sm,
                  },
                ]}
              >
                <AppText style={styles.noPhotoEmoji}>🍽️</AppText>
              </View>
            )}
            <View style={styles.cardBody}>
              <AppText variant="h3" numberOfLines={1}>
                {item.recipeTitle}
              </AppText>
              <AppText variant="caption" muted style={styles.date}>
                {item.date}
              </AppText>
              <RatingStars rating={item.rating} size={18} />
              {item.comment ? (
                <AppText variant="caption" numberOfLines={2} style={styles.comment}>
                  {item.comment}
                </AppText>
              ) : null}
            </View>
          </Pressable>
        )}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  actionsBar: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
  },
  flexBtn: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  card: {
    flexDirection: 'row',
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
    gap: 12,
    alignItems: 'center',
  },
  thumb: {
    width: 78,
    height: 78,
  },
  noPhoto: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  noPhotoEmoji: {
    fontSize: 28,
  },
  cardBody: {
    flex: 1,
  },
  date: {
    marginVertical: 3,
  },
  comment: {
    marginTop: 4,
  },
});
