import React, { useMemo } from 'react';
import {
  Alert,
  Pressable,
  SectionList,
  StyleSheet,
  View,
} from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { ProfileHeaderButton } from '@/components/molecules/ProfileHeaderButton';
import { StateView } from '@/components/molecules/StateView';
import { AppLayout } from '@/components/templates/AppLayout';
import { useAuthStore } from '@/store/useAuthStore';
import {
  selectUserShoppingItems,
  useShoppingStore,
} from '@/store/useShoppingStore';
import { useTheme } from '@/theme/ThemeContext';
import type { ShoppingItem } from '@/types';
import { formatQuantity } from '@/utils/scaleQuantity';

interface ShoppingSection {
  title: string;
  data: ShoppingItem[];
}

export function ShoppingListScreen() {
  const { theme } = useTheme();
  const userId = useAuthStore((s) => s.currentUser?.id ?? '');

  const {
    items,
    toggleItem,
    removeChecked,
    clearAll,
    mergeDuplicates,
  } = useShoppingStore(
    useShallow((s) => ({
      items: selectUserShoppingItems(s, userId),
      toggleItem: s.toggleItem,
      removeChecked: s.removeChecked,
      clearAll: s.clearAll,
      mergeDuplicates: s.mergeDuplicates,
    })),
  );

  const progress = useMemo(
    () => ({
      boughtCount: items.reduce(
        (acc, item) => (item.checked ? acc + 1 : acc),
        0,
      ),
      totalCount: items.length,
    }),
    [items],
  );

  const sections = useMemo<ShoppingSection[]>(() => {
    const grouped = new Map<string, ShoppingItem[]>();
    for (const item of items) {
      const group = grouped.get(item.recipeTitle) ?? [];
      group.push(item);
      grouped.set(item.recipeTitle, group);
    }
    return Array.from(grouped.entries()).map(([title, data]) => ({
      title,
      data,
    }));
  }, [items]);

  const handleClearAll = () => {
    Alert.alert(
      'Vider la liste',
      'Voulez-vous supprimer tous les articles de la liste de courses ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Tout vider',
          style: 'destructive',
          onPress: () => clearAll(userId),
        },
      ],
    );
  };

  const handleMerge = () => {
    const mergedCount = mergeDuplicates(userId);
    Alert.alert(
      'Fusion des ingrédients',
      mergedCount > 0
        ? `${mergedCount} doublon(s) fusionné(s) avec succès.`
        : 'Aucun ingrédient identique à fusionner.',
    );
  };

  return (
    <AppLayout title="Courses" rightAction={<ProfileHeaderButton />}>
      <View
        style={[
          styles.summaryBar,
          {
            backgroundColor: theme.colors.surface,
            borderBottomColor: theme.colors.border,
          },
        ]}
      >
        <AppText variant="h3" color={theme.colors.primary}>
          {progress.boughtCount} / {progress.totalCount} articles achetés
        </AppText>
        <View style={styles.actionsRow}>
          <AppButton
            title="Fusionner"
            variant="outline"
            compact
            onPress={handleMerge}
            disabled={items.length < 2}
          />
          <AppButton
            title="Suppr. cochés"
            variant="secondary"
            compact
            onPress={() => removeChecked(userId)}
            disabled={progress.boughtCount === 0}
          />
          <AppButton
            title="Vider"
            variant="danger"
            compact
            onPress={handleClearAll}
            disabled={items.length === 0}
          />
        </View>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <StateView
            type="empty"
            message="Votre liste de courses est vide. Ajoutez des ingrédients depuis une recette !"
          />
        }
        renderSectionHeader={({ section }) => (
          <View
            style={[
              styles.sectionHeader,
              { backgroundColor: theme.colors.surfaceAlt },
            ]}
          >
            <AppText variant="label" color={theme.colors.primary}>
              📖 {section.title}
            </AppText>
          </View>
        )}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => toggleItem(userId, item.id)}
            style={[
              styles.itemRow,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.sm,
              },
            ]}
          >
            <AppText style={styles.checkbox}>
              {item.checked ? '☑️' : '⬜'}
            </AppText>
            <AppText
              style={[
                styles.itemName,
                item.checked ? styles.checkedText : undefined,
              ]}
              muted={item.checked}
            >
              {item.name}
            </AppText>
            <AppText bold color={theme.colors.secondary}>
              {formatQuantity(item.quantity)} {item.unit}
            </AppText>
          </Pressable>
        )}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  summaryBar: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 10,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  sectionHeader: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 8,
    marginBottom: 6,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    marginBottom: 6,
    gap: 10,
  },
  checkbox: {
    fontSize: 18,
  },
  itemName: {
    flex: 1,
  },
  checkedText: {
    textDecorationLine: 'line-through',
  },
});
