import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { ProfileHeaderButton } from '@/components/molecules/ProfileHeaderButton';
import { RecipeCard } from '@/components/molecules/RecipeCard';
import { StateView } from '@/components/molecules/StateView';
import { AppLayout } from '@/components/templates/AppLayout';
import type { MyRecipesStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import {
  selectUserFavoriteIds,
  useFavoritesStore,
} from '@/store/useFavoritesStore';
import {
  selectUserCustomRecipes,
  useRecipesStore,
} from '@/store/useRecipesStore';
import { useTheme } from '@/theme/ThemeContext';
import type { Recipe } from '@/types';
import { exportJsonToDocuments } from '@/utils/fileStorage';

type Props = NativeStackScreenProps<MyRecipesStackParamList, 'MyRecipesHome'>;

export function MyRecipesScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const userId = useAuthStore((s) => s.currentUser?.id ?? '');

  const {
    catalog,
    customRecipes,
    deleteRecipe,
    exportUserRecipesJson,
    importUserRecipesJson,
  } = useRecipesStore(
    useShallow((s) => ({
      catalog: s.catalog,
      customRecipes: selectUserCustomRecipes(s, userId),
      deleteRecipe: s.deleteRecipe,
      exportUserRecipesJson: s.exportUserRecipesJson,
      importUserRecipesJson: s.importUserRecipesJson,
    })),
  );

  const favoriteIds = useFavoritesStore(
    useShallow((s) => selectUserFavoriteIds(s, userId)),
  );
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);

  const [segment, setSegment] = useState<'favorites' | 'created'>('favorites');
  const [jsonModalMode, setJsonModalMode] = useState<
    'export' | 'import' | null
  >(null);
  const [jsonText, setJsonText] = useState('');
  const [exportPath, setExportPath] = useState<string | null>(null);

  const favoriteRecipes = useMemo(() => {
    const allById = new Map<string, Recipe>();
    for (const r of catalog) {
      allById.set(r.id, r);
    }
    for (const r of customRecipes) {
      allById.set(r.id, r);
    }
    return favoriteIds
      .map((id) => allById.get(id))
      .filter((r): r is Recipe => r !== undefined);
  }, [catalog, customRecipes, favoriteIds]);

  const displayedRecipes =
    segment === 'favorites' ? favoriteRecipes : customRecipes;

  const confirmDelete = (recipe: Recipe) => {
    Alert.alert(
      'Supprimer la recette',
      `Voulez-vous vraiment supprimer "${recipe.title}" ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => deleteRecipe(userId, recipe.id),
        },
      ],
    );
  };

  const handleOpenExport = async () => {
    const content = exportUserRecipesJson(userId);
    setJsonText(content);
    try {
      const savedPath = await exportJsonToDocuments(
        `cooknote_recipes_${Date.now()}.json`,
        content,
      );
      setExportPath(savedPath);
    } catch {
      setExportPath(null);
    }
    setJsonModalMode('export');
  };

  const handleImportJson = () => {
    const { imported, rejected } = importUserRecipesJson(userId, jsonText);
    setJsonModalMode(null);
    setJsonText('');
    Alert.alert(
      'Import JSON',
      `${imported} recette(s) importée(s), ${rejected} rejetée(s) (validation isRecipe).`,
    );
  };

  return (
    <AppLayout title="Mes recettes" rightAction={<ProfileHeaderButton />}>
      <View style={styles.topControls}>
        {/* Segments */}
        <View
          style={[
            styles.segmentBar,
            {
              backgroundColor: theme.colors.surfaceAlt,
              borderRadius: theme.radius.md,
            },
          ]}
        >
          <Pressable
            onPress={() => setSegment('favorites')}
            style={[
              styles.segmentBtn,
              segment === 'favorites' && {
                backgroundColor: theme.colors.primary,
                borderRadius: theme.radius.md,
              },
            ]}
          >
            <AppText
              variant="label"
              color={
                segment === 'favorites'
                  ? theme.colors.primaryText
                  : theme.colors.text
              }
            >
              ❤️ Favoris ({favoriteRecipes.length})
            </AppText>
          </Pressable>
          <Pressable
            onPress={() => setSegment('created')}
            style={[
              styles.segmentBtn,
              segment === 'created' && {
                backgroundColor: theme.colors.primary,
                borderRadius: theme.radius.md,
              },
            ]}
          >
            <AppText
              variant="label"
              color={
                segment === 'created'
                  ? theme.colors.primaryText
                  : theme.colors.text
              }
            >
              👨‍🍳 Créées ({customRecipes.length})
            </AppText>
          </Pressable>
        </View>

        {segment === 'created' ? (
          <View style={styles.createdActions}>
            <AppButton
              title="+ Nouvelle recette"
              onPress={() => navigation.navigate('RecipeForm', {})}
              compact
              style={styles.flexBtn}
            />
            <AppButton
              title="Export JSON"
              variant="outline"
              compact
              onPress={handleOpenExport}
            />
            <AppButton
              title="Import JSON"
              variant="outline"
              compact
              onPress={() => {
                setJsonText('');
                setExportPath(null);
                setJsonModalMode('import');
              }}
            />
          </View>
        ) : null}
      </View>

      <FlatList
        data={displayedRecipes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <StateView
            type="empty"
            message={
              segment === 'favorites'
                ? 'Aucune recette en favori pour le moment.'
                : 'Vous n’avez pas encore créé de recette.'
            }
          />
        }
        renderItem={({ item }) => (
          <View>
            <RecipeCard
              recipe={item}
              onPress={() =>
                navigation.navigate('RecipeDetail', { recipeId: item.id })
              }
              isFavorite={favoriteIds.includes(item.id)}
              onToggleFavorite={() => toggleFavorite(userId, item.id)}
            />
            {segment === 'created' ? (
              <View style={styles.itemActions}>
                <AppButton
                  title="Modifier"
                  variant="outline"
                  compact
                  onPress={() =>
                    navigation.navigate('RecipeForm', { recipeId: item.id })
                  }
                  style={styles.flexBtn}
                />
                <AppButton
                  title="Supprimer"
                  variant="danger"
                  compact
                  onPress={() => confirmDelete(item)}
                  style={styles.flexBtn}
                />
              </View>
            ) : null}
          </View>
        )}
      />

      {/* Bonus X3 : Modal Export / Import JSON */}
      <Modal
        visible={jsonModalMode !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setJsonModalMode(null)}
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
              {jsonModalMode === 'export'
                ? 'Export JSON des recettes'
                : 'Importer des recettes JSON'}
            </AppText>
            {exportPath ? (
              <AppText variant="caption" muted style={styles.pathNote}>
                Fichier sauvegardé : {exportPath}
              </AppText>
            ) : null}
            <TextInput
              value={jsonText}
              onChangeText={setJsonText}
              editable={jsonModalMode === 'import'}
              multiline
              placeholder='[{"id":"r-999","title":"...","category":"plat",...}]'
              placeholderTextColor={theme.colors.textMuted}
              style={[
                styles.jsonBox,
                {
                  color: theme.colors.text,
                  borderColor: theme.colors.border,
                  backgroundColor: theme.colors.background,
                  borderRadius: theme.radius.md,
                },
              ]}
            />
            <View style={styles.modalBtns}>
              <AppButton
                title="Fermer"
                variant="outline"
                onPress={() => setJsonModalMode(null)}
                style={styles.flexBtn}
              />
              {jsonModalMode === 'import' ? (
                <AppButton
                  title="Importer"
                  onPress={handleImportJson}
                  style={styles.flexBtn}
                />
              ) : null}
            </View>
          </View>
        </View>
      </Modal>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  topControls: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  segmentBar: {
    flexDirection: 'row',
    padding: 4,
    marginBottom: 10,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  createdActions: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  itemActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: -4,
    marginBottom: 14,
  },
  flexBtn: {
    flex: 1,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    padding: 18,
  },
  modalTitle: {
    marginBottom: 8,
  },
  pathNote: {
    marginBottom: 8,
  },
  jsonBox: {
    borderWidth: 1,
    minHeight: 180,
    maxHeight: 260,
    padding: 10,
    textAlignVertical: 'top',
    fontSize: 12,
    marginBottom: 14,
  },
  modalBtns: {
    flexDirection: 'row',
    gap: 10,
  },
});
