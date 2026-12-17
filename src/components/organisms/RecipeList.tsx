import React, { useCallback } from 'react';
import { FlatList, StyleSheet, type ListRenderItem } from 'react-native';
import { RecipeCard } from '@/components/molecules/RecipeCard';
import { StateView } from '@/components/molecules/StateView';
import type { AsyncStatus, Recipe } from '@/types';

export interface RecipeListProps {
  recipes: Recipe[];
  status: AsyncStatus;
  error?: string | null;
  onRetry?: () => void;
  onSelectRecipe: (recipe: Recipe) => void;
  favoriteIds?: string[];
  onToggleFavorite?: (recipeId: string) => void;
  emptyMessage?: string;
  ListHeaderComponent?: React.ReactElement | null;
}

export function RecipeList({
  recipes,
  status,
  error,
  onRetry,
  onSelectRecipe,
  favoriteIds = [],
  onToggleFavorite,
  emptyMessage = 'Aucune recette trouvée.',
  ListHeaderComponent,
}: RecipeListProps) {
  const renderItem = useCallback<ListRenderItem<Recipe>>(
    ({ item }) => (
      <RecipeCard
        recipe={item}
        onPress={() => onSelectRecipe(item)}
        isFavorite={favoriteIds.includes(item.id)}
        onToggleFavorite={
          onToggleFavorite ? () => onToggleFavorite(item.id) : undefined
        }
      />
    ),
    [favoriteIds, onSelectRecipe, onToggleFavorite],
  );

  if (status === 'loading' && recipes.length === 0) {
    return (
      <>
        {ListHeaderComponent}
        <StateView type="loading" message="Chargement des recettes..." />
      </>
    );
  }

  if (status === 'error' && recipes.length === 0) {
    return (
      <>
        {ListHeaderComponent}
        <StateView
          type="error"
          message={error ?? 'Erreur de chargement.'}
          onRetry={onRetry}
        />
      </>
    );
  }

  return (
    <FlatList
      data={recipes}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      ListHeaderComponent={ListHeaderComponent ?? undefined}
      ListEmptyComponent={<StateView type="empty" message={emptyMessage} />}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
});
