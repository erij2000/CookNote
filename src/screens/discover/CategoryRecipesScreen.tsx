import React, { useEffect } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { RecipeList } from '@/components/organisms/RecipeList';
import { AppLayout } from '@/components/templates/AppLayout';
import type { DiscoverStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import {
  selectUserFavoriteIds,
  useFavoritesStore,
} from '@/store/useFavoritesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { CATEGORY_LABELS } from '@/types';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'CategoryRecipes'>;

export function CategoryRecipesScreen({ route, navigation }: Props) {
  const { category } = route.params;
  const userId = useAuthStore((s) => s.currentUser?.id ?? '');

  const {
    categoryRecipes,
    categoryStatus,
    categoryError,
    loadCategoryRecipes,
  } = useRecipesStore(
    useShallow((s) => ({
      categoryRecipes: s.categoryRecipes,
      categoryStatus: s.categoryStatus,
      categoryError: s.categoryError,
      loadCategoryRecipes: s.loadCategoryRecipes,
    })),
  );

  const favoriteIds = useFavoritesStore(
    useShallow((s) => selectUserFavoriteIds(s, userId)),
  );
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);

  useEffect(() => {
    loadCategoryRecipes(category);
  }, [category, loadCategoryRecipes]);

  return (
    <AppLayout
      title={CATEGORY_LABELS[category]}
      onBack={() => navigation.goBack()}
    >
      <RecipeList
        recipes={categoryRecipes}
        status={categoryStatus}
        error={categoryError}
        onRetry={() => loadCategoryRecipes(category)}
        onSelectRecipe={(recipe) =>
          navigation.navigate('RecipeDetail', { recipeId: recipe.id })
        }
        favoriteIds={favoriteIds}
        onToggleFavorite={(recipeId) => toggleFavorite(userId, recipeId)}
        emptyMessage="Aucune recette dans cette catégorie."
      />
    </AppLayout>
  );
}
