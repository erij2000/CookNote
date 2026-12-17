import React, { useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppInput } from '@/components/atoms/AppInput';
import { AppText } from '@/components/atoms/AppText';
import { RatingStars } from '@/components/molecules/RatingStars';
import { PhotoPickerModal } from '@/components/organisms/PhotoPickerModal';
import { AppLayout } from '@/components/templates/AppLayout';
import type { JournalStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useJournalStore } from '@/store/useJournalStore';
import {
  selectUserCustomRecipes,
  useRecipesStore,
} from '@/store/useRecipesStore';
import { useTheme } from '@/theme/ThemeContext';
import type { Recipe } from '@/types';

type Props = NativeStackScreenProps<JournalStackParamList, 'JournalForm'>;

export function JournalFormScreen({ route, navigation }: Props) {
  const scannedRecipeId = route.params?.scannedRecipeId;
  const { theme } = useTheme();
  const userId = useAuthStore((s) => s.currentUser?.id ?? '');

  const { catalog, customRecipes } = useRecipesStore(
    useShallow((s) => ({
      catalog: s.catalog,
      customRecipes: selectUserCustomRecipes(s, userId),
    })),
  );
  const addEntry = useJournalStore((s) => s.addEntry);

  const allRecipes = useMemo<Recipe[]>(
    () => [...customRecipes, ...catalog],
    [customRecipes, catalog],
  );

  const initialRecipe =
    allRecipes.find((r) => r.id === scannedRecipeId) ?? allRecipes[0];

  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(
    initialRecipe?.id ?? '',
  );
  const [photoUri, setPhotoUri] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [photoModalVisible, setPhotoModalVisible] = useState(false);

  const selectedRecipe = allRecipes.find((r) => r.id === selectedRecipeId);

  const handleSave = () => {
    if (!selectedRecipe) {
      Alert.alert('Recette requise', 'Veuillez sélectionner une recette.');
      return;
    }

    addEntry(userId, {
      recipeId: selectedRecipe.id,
      recipeTitle: selectedRecipe.title,
      photoUri,
      date: date.trim() || new Date().toISOString().slice(0, 10),
      rating,
      comment: comment.trim(),
    });
    navigation.goBack();
  };

  return (
    <AppLayout
      title="Nouvelle entrée"
      onBack={() => navigation.goBack()}
      scrollable
    >
      <AppText variant="label" style={styles.label}>
        Recette réalisée
      </AppText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.recipePicker}
      >
        {allRecipes.map((r) => {
          const active = r.id === selectedRecipeId;
          return (
            <Pressable
              key={r.id}
              onPress={() => setSelectedRecipeId(r.id)}
              style={[
                styles.recipeChip,
                {
                  backgroundColor: active
                    ? theme.colors.primary
                    : theme.colors.surface,
                  borderColor: active
                    ? theme.colors.primary
                    : theme.colors.border,
                  borderRadius: theme.radius.full,
                },
              ]}
            >
              <AppText
                variant="caption"
                bold={active}
                color={active ? theme.colors.primaryText : theme.colors.text}
              >
                {r.title}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>

      <AppText variant="label" style={styles.label}>
        Photo de votre plat
      </AppText>
      <View style={styles.photoBox}>
        {photoUri ? (
          <Image
            source={{ uri: photoUri }}
            style={[styles.preview, { borderRadius: theme.radius.md }]}
          />
        ) : null}
        <AppButton
          title={
            photoUri ? '📷 Changer la photo' : '📷 Ajouter une photo (Caméra / Galerie)'
          }
          variant="outline"
          onPress={() => setPhotoModalVisible(true)}
        />
      </View>

      <AppInput
        label="Date (AAAA-MM-JJ)"
        value={date}
        onChangeText={setDate}
        placeholder="2026-12-16"
      />

      <AppText variant="label" style={styles.label}>
        Note ({rating} / 5)
      </AppText>
      <View style={styles.starsBox}>
        <RatingStars rating={rating} onChange={setRating} size={32} />
      </View>

      <AppInput
        label="Commentaire"
        value={comment}
        onChangeText={setComment}
        placeholder="Vos remarques, ajustements d'assaisonnement..."
        multiline
        numberOfLines={4}
      />

      <AppButton title="Enregistrer dans mon carnet" onPress={handleSave} />

      <PhotoPickerModal
        visible={photoModalVisible}
        onClose={() => setPhotoModalVisible(false)}
        onPhotoSelected={setPhotoUri}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: 8,
  },
  recipePicker: {
    marginBottom: 16,
  },
  recipeChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    marginRight: 8,
  },
  photoBox: {
    marginBottom: 16,
    gap: 10,
  },
  preview: {
    width: '100%',
    height: 180,
  },
  starsBox: {
    marginBottom: 16,
  },
});
