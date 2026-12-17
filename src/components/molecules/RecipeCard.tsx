import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { Badge } from '@/components/atoms/Badge';
import { useTheme } from '@/theme/ThemeContext';
import {
  CATEGORY_LABELS,
  DIFFICULTY_LABELS,
  type Recipe,
} from '@/types';
import { resolveRecipeImageSource } from '@/utils/recipeImages';

export interface RecipeCardProps {
  recipe: Recipe;
  onPress: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
}

export function RecipeCard({
  recipe,
  onPress,
  isFavorite = false,
  onToggleFavorite,
}: RecipeCardProps) {
  const { theme } = useTheme();
  const imageSource = resolveRecipeImageSource(recipe.image, recipe.category);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.md,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <Image source={imageSource} style={styles.image} resizeMode="cover" />
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <AppText variant="h3" numberOfLines={2} style={styles.title}>
            {recipe.title}
          </AppText>
          {onToggleFavorite ? (
            <Pressable onPress={onToggleFavorite} hitSlop={8}>
              <AppText style={styles.heart}>
                {isFavorite ? '❤️' : '🤍'}
              </AppText>
            </Pressable>
          ) : null}
        </View>
        <View style={styles.badges}>
          <Badge label={CATEGORY_LABELS[recipe.category]} tone="primary" />
          <Badge label={DIFFICULTY_LABELS[recipe.difficulty]} tone="neutral" />
          <Badge label={`${recipe.durationMin} min`} tone="secondary" />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 12,
  },
  image: {
    width: '100%',
    height: 130,
  },
  content: {
    padding: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  title: {
    flex: 1,
  },
  heart: {
    fontSize: 18,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
});
