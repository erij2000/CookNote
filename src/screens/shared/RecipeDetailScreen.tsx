import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Image, Modal, Pressable, StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { Badge } from '@/components/atoms/Badge';
import { StateView } from '@/components/molecules/StateView';
import { AppLayout } from '@/components/templates/AppLayout';
import type {
  DiscoverStackParamList,
  MyRecipesStackParamList,
} from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import {
  selectUserFavoriteIds,
  useFavoritesStore,
} from '@/store/useFavoritesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useShoppingStore } from '@/store/useShoppingStore';
import { useTheme } from '@/theme/ThemeContext';
import {
  CATEGORY_LABELS,
  DIFFICULTY_LABELS,
  type Recipe,
} from '@/types';
import { resolveRecipeImageSource } from '@/utils/recipeImages';
import { formatQuantity, scaleQuantity } from '@/utils/scaleQuantity';

type Props =
  | NativeStackScreenProps<DiscoverStackParamList, 'RecipeDetail'>
  | NativeStackScreenProps<MyRecipesStackParamList, 'RecipeDetail'>;

export function RecipeDetailScreen({ route, navigation }: Props) {
  const { recipeId } = route.params;
  const { theme } = useTheme();
  const userId = useAuthStore((s) => s.currentUser?.id ?? '');

  const getRecipeById = useRecipesStore((s) => s.getRecipeById);
  const favoriteIds = useFavoritesStore(
    useShallow((s) => selectUserFavoriteIds(s, userId)),
  );
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);
  const addIngredientsFromRecipe = useShoppingStore(
    (s) => s.addIngredientsFromRecipe,
  );

  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [servings, setServings] = useState(2);
  const [qrVisible, setQrVisible] = useState(false);

  const loadRecipe = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const found = await getRecipeById(userId, recipeId);
      setRecipe(found);
      setServings(Math.min(8, Math.max(1, found.servings)));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Impossible de charger la recette.',
      );
    } finally {
      setLoading(false);
    }
  }, [getRecipeById, recipeId, userId]);

  useEffect(() => {
    loadRecipe();
  }, [loadRecipe]);

  if (loading) {
    return (
      <AppLayout title="Détail recette" onBack={() => navigation.goBack()}>
        <StateView type="loading" message="Chargement de la recette..." />
      </AppLayout>
    );
  }

  if (error || !recipe) {
    return (
      <AppLayout title="Détail recette" onBack={() => navigation.goBack()}>
        <StateView
          type="error"
          message={error ?? 'Recette introuvable.'}
          onRetry={loadRecipe}
        />
      </AppLayout>
    );
  }

  const isFavorite = favoriteIds.includes(recipe.id);

  const handleAddToShopping = () => {
    addIngredientsFromRecipe(userId, recipe, servings);
    Alert.alert(
      'Liste de courses',
      `${recipe.ingredients.length} ingrédient(s) ajoutés pour ${servings} personne(s).`,
    );
  };

  return (
    <AppLayout
      title={recipe.title}
      onBack={() => navigation.goBack()}
      scrollable
      rightAction={
        <Pressable onPress={() => toggleFavorite(userId, recipe.id)} hitSlop={8}>
          <AppText style={styles.heart}>{isFavorite ? '❤️' : '🤍'}</AppText>
        </Pressable>
      }
    >
      <Image
        source={resolveRecipeImageSource(recipe.image, recipe.category)}
        style={[styles.heroImage, { borderRadius: theme.radius.lg }]}
        resizeMode="cover"
      />

      <View style={styles.badges}>
        <Badge label={CATEGORY_LABELS[recipe.category]} tone="primary" />
        <Badge label={DIFFICULTY_LABELS[recipe.difficulty]} tone="neutral" />
        <Badge label={`${recipe.durationMin} min`} tone="secondary" />
      </View>

      {/* Sélecteur de portions 1..8 */}
      <View
        style={[
          styles.sectionCard,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.md,
          },
        ]}
      >
        <View style={styles.servingsRow}>
          <AppText variant="h3">Portions : {servings} pers.</AppText>
          <View style={styles.stepper}>
            <AppButton
              title="−"
              variant="outline"
              compact
              onPress={() => setServings((s) => Math.max(1, s - 1))}
              disabled={servings <= 1}
            />
            <AppButton
              title="+"
              variant="outline"
              compact
              onPress={() => setServings((s) => Math.min(8, s + 1))}
              disabled={servings >= 8}
            />
          </View>
        </View>
      </View>

      {/* Ingrédients */}
      <View
        style={[
          styles.sectionCard,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.md,
          },
        ]}
      >
        <AppText variant="h3" style={styles.sectionTitle}>
          Ingrédients
        </AppText>
        {recipe.ingredients.map((ing, idx) => {
          const qty = scaleQuantity(ing.quantity, recipe.servings, servings);
          return (
            <View key={`${ing.name}-${idx}`} style={styles.ingredientRow}>
              <AppText>• {ing.name}</AppText>
              <AppText bold color={theme.colors.primary}>
                {formatQuantity(qty)} {ing.unit}
              </AppText>
            </View>
          );
        })}
      </View>

      {/* Étapes */}
      <View
        style={[
          styles.sectionCard,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.md,
          },
        ]}
      >
        <AppText variant="h3" style={styles.sectionTitle}>
          Préparation
        </AppText>
        {recipe.steps.map((step, index) => (
          <View key={index} style={styles.stepRow}>
            <Badge label={`${index + 1}`} tone="primary" />
            <AppText style={styles.stepText}>{step}</AppText>
          </View>
        ))}
      </View>

      <AppButton
        title="🛒 Ajouter à ma liste de courses"
        onPress={handleAddToShopping}
        style={styles.actionBtn}
      />

      {/* Bonus X1 : QR Code de partage */}
      <AppButton
        title="📱 Partager via QR Code"
        variant="outline"
        onPress={() => setQrVisible(true)}
        style={styles.actionBtn}
      />

      <Modal
        visible={qrVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setQrVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: theme.colors.surface,
                borderRadius: theme.radius.lg,
              },
            ]}
          >
            <AppText variant="h2" style={styles.modalTitle}>
              Partager la recette
            </AppText>
            <View style={styles.qrWrapper}>
              <QRCode
                value={`cooknote://recipe/${recipe.id}`}
                size={200}
              />
            </View>
            <AppText muted style={styles.qrCodeCaption}>
              cooknote://recipe/{recipe.id}
            </AppText>
            <AppButton title="Fermer" onPress={() => setQrVisible(false)} />
          </View>
        </View>
      </Modal>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  heart: {
    fontSize: 22,
  },
  heroImage: {
    width: '100%',
    height: 200,
    marginBottom: 14,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  sectionCard: {
    borderWidth: 1,
    padding: 14,
    marginBottom: 14,
  },
  servingsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepper: {
    flexDirection: 'row',
    gap: 8,
  },
  sectionTitle: {
    marginBottom: 10,
  },
  ingredientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 10,
  },
  stepText: {
    flex: 1,
    lineHeight: 21,
  },
  actionBtn: {
    marginBottom: 10,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    padding: 24,
    alignItems: 'center',
  },
  modalTitle: {
    marginBottom: 16,
  },
  qrWrapper: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
  },
  qrCodeCaption: {
    marginBottom: 16,
  },
});
