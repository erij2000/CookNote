import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  View,
  type ListRenderItem,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { Badge } from '@/components/atoms/Badge';
import { ProfileHeaderButton } from '@/components/molecules/ProfileHeaderButton';
import { SearchBar } from '@/components/molecules/SearchBar';
import { StateView } from '@/components/molecules/StateView';
import { RecipeList } from '@/components/organisms/RecipeList';
import { AppLayout } from '@/components/templates/AppLayout';
import { useDebounce } from '@/hooks/useDebounce';
import type { DiscoverStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import {
  selectUserFavoriteIds,
  useFavoritesStore,
} from '@/store/useFavoritesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme/ThemeContext';
import {
  CATEGORY_LABELS,
  CATEGORY_LIST,
  type Category,
  DIFFICULTY_LABELS,
  type Difficulty,
} from '@/types';
import { resolveRecipeImageSource } from '@/utils/recipeImages';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'DiscoverHome'>;

const CATEGORY_EMOJIS: Record<Category, string> = {
  entree: '🥗',
  plat: '🍝',
  dessert: '🍫',
  'petit-dejeuner': '🥞',
  snack: '🥑',
};

const DURATION_FILTERS: Array<{ label: string; maxMin: number | null }> = [
  { label: 'Toutes durées', maxMin: null },
  { label: '≤ 15 min', maxMin: 15 },
  { label: '≤ 30 min', maxMin: 30 },
];

export function DiscoverScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const userId = useAuthStore((s) => s.currentUser?.id ?? '');

  const {
    catalog,
    dailyRecipe,
    status,
    dailyStatus,
    error,
    dailyError,
    loadCatalog,
    loadDailyRecipe,
  } = useRecipesStore(
    useShallow((s) => ({
      catalog: s.catalog,
      dailyRecipe: s.dailyRecipe,
      status: s.status,
      dailyStatus: s.dailyStatus,
      error: s.error,
      dailyError: s.dailyError,
      loadCatalog: s.loadCatalog,
      loadDailyRecipe: s.loadDailyRecipe,
    })),
  );

  const favoriteIds = useFavoritesStore(
    useShallow((s) => selectUserFavoriteIds(s, userId)),
  );
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);

  const [searchText, setSearchText] = useState('');
  const debouncedSearch = useDebounce(searchText, 400);
  const [selectedDifficulty, setSelectedDifficulty] = useState<
    Difficulty | 'all'
  >('all');
  const [maxDuration, setMaxDuration] = useState<number | null>(null);

  useEffect(() => {
    loadCatalog();
    loadDailyRecipe();
  }, [loadCatalog, loadDailyRecipe]);

  const isFiltering =
    debouncedSearch.trim().length > 0 ||
    selectedDifficulty !== 'all' ||
    maxDuration !== null;

  const filteredRecipes = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    return catalog.filter((recipe) => {
      if (query) {
        const matchTitle = recipe.title.toLowerCase().includes(query);
        const matchIngredient = recipe.ingredients.some((ing) =>
          ing.name.toLowerCase().includes(query),
        );
        if (!matchTitle && !matchIngredient) {
          return false;
        }
      }
      if (
        selectedDifficulty !== 'all' &&
        recipe.difficulty !== selectedDifficulty
      ) {
        return false;
      }
      if (maxDuration !== null && recipe.durationMin > maxDuration) {
        return false;
      }
      return true;
    });
  }, [catalog, debouncedSearch, selectedDifficulty, maxDuration]);

  const renderCategoryItem = useCallback<ListRenderItem<Category>>(
    ({ item }) => (
      <Pressable
        onPress={() =>
          navigation.navigate('CategoryRecipes', { category: item })
        }
        style={({ pressed }) => [
          styles.categoryTile,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.md,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <AppText style={styles.catEmoji}>{CATEGORY_EMOJIS[item]}</AppText>
        <AppText variant="h3" style={styles.catTitle}>
          {CATEGORY_LABELS[item]}
        </AppText>
        <AppText variant="caption" muted>
          {catalog.filter((r) => r.category === item).length} recettes
        </AppText>
      </Pressable>
    ),
    [catalog, navigation, theme],
  );

  const headerSection = (
    <View>
      {/* Recette du jour */}
      <View
        style={[
          styles.dailyCard,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.lg,
          },
        ]}
      >
        <View style={styles.dailyHeader}>
          <AppText variant="h3">✨ Recette du jour</AppText>
          <AppButton
            title="Autre"
            variant="outline"
            compact
            onPress={loadDailyRecipe}
            loading={dailyStatus === 'loading'}
          />
        </View>

        {dailyStatus === 'loading' && !dailyRecipe ? (
          <StateView type="loading" message="Tirage en cours..." />
        ) : dailyStatus === 'error' ? (
          <StateView
            type="error"
            message={dailyError ?? 'Erreur de chargement.'}
            onRetry={loadDailyRecipe}
          />
        ) : dailyRecipe ? (
          <Pressable
            onPress={() =>
              navigation.navigate('RecipeDetail', { recipeId: dailyRecipe.id })
            }
            style={styles.dailyBody}
          >
            <Image
              source={resolveRecipeImageSource(
                dailyRecipe.image,
                dailyRecipe.category,
              )}
              style={[
                styles.dailyImage,
                { borderRadius: theme.radius.md },
              ]}
            />
            <View style={styles.dailyInfo}>
              <AppText variant="h3" numberOfLines={2}>
                {dailyRecipe.title}
              </AppText>
              <View style={styles.dailyBadges}>
                <Badge
                  label={CATEGORY_LABELS[dailyRecipe.category]}
                  tone="primary"
                />
                <Badge
                  label={`${dailyRecipe.durationMin} min`}
                  tone="secondary"
                />
              </View>
            </View>
          </Pressable>
        ) : null}
      </View>

      {/* Recherche et filtres */}
      <SearchBar value={searchText} onChangeText={setSearchText} />

      <View style={styles.filtersRow}>
        {(['all', 'facile', 'moyen', 'difficile'] as const).map((diff) => {
          const active = selectedDifficulty === diff;
          return (
            <Pressable
              key={diff}
              onPress={() => setSelectedDifficulty(diff)}
              style={[
                styles.chip,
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
                {diff === 'all' ? 'Toutes' : DIFFICULTY_LABELS[diff]}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.filtersRow}>
        {DURATION_FILTERS.map((df) => {
          const active = maxDuration === df.maxMin;
          return (
            <Pressable
              key={df.label}
              onPress={() => setMaxDuration(df.maxMin)}
              style={[
                styles.chip,
                {
                  backgroundColor: active
                    ? theme.colors.secondary
                    : theme.colors.surface,
                  borderColor: active
                    ? theme.colors.secondary
                    : theme.colors.border,
                  borderRadius: theme.radius.full,
                },
              ]}
            >
              <AppText
                variant="caption"
                bold={active}
                color={active ? '#FFFFFF' : theme.colors.text}
              >
                {df.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <AppText variant="h2" style={styles.sectionTitle}>
        {isFiltering ? `Résultats (${filteredRecipes.length})` : 'Catégories'}
      </AppText>
    </View>
  );

  return (
    <AppLayout title="Découvrir" rightAction={<ProfileHeaderButton />}>
      {isFiltering ? (
        <RecipeList
          recipes={filteredRecipes}
          status={status}
          error={error}
          onRetry={loadCatalog}
          onSelectRecipe={(recipe) =>
            navigation.navigate('RecipeDetail', { recipeId: recipe.id })
          }
          favoriteIds={favoriteIds}
          onToggleFavorite={(recipeId) => toggleFavorite(userId, recipeId)}
          emptyMessage="Aucune recette ne correspond à vos filtres."
          ListHeaderComponent={headerSection}
        />
      ) : status === 'loading' && catalog.length === 0 ? (
        <View style={styles.gridContainer}>
          {headerSection}
          <StateView type="loading" message="Chargement du catalogue..." />
        </View>
      ) : status === 'error' && catalog.length === 0 ? (
        <View style={styles.gridContainer}>
          {headerSection}
          <StateView
            type="error"
            message={error ?? 'Erreur lors du chargement.'}
            onRetry={loadCatalog}
          />
        </View>
      ) : (
        <FlatList
          data={CATEGORY_LIST}
          keyExtractor={(item) => item}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          renderItem={renderCategoryItem}
          ListHeaderComponent={headerSection}
          contentContainerStyle={styles.gridContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  gridContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  dailyCard: {
    borderWidth: 1,
    padding: 14,
    marginBottom: 14,
  },
  dailyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  dailyBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dailyImage: {
    width: 82,
    height: 82,
  },
  dailyInfo: {
    flex: 1,
  },
  dailyBadges: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
  },
  filtersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
  },
  sectionTitle: {
    marginTop: 6,
    marginBottom: 12,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    gap: 12,
  },
  categoryTile: {
    flex: 1,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
  },
  catEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  catTitle: {
    textAlign: 'center',
    marginBottom: 4,
  },
});
