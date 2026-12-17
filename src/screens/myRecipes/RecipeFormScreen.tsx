import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppInput } from '@/components/atoms/AppInput';
import { AppText } from '@/components/atoms/AppText';
import { PhotoPickerModal } from '@/components/organisms/PhotoPickerModal';
import { AppLayout } from '@/components/templates/AppLayout';
import type { MyRecipesStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import {
  selectUserCustomRecipes,
  useRecipesStore,
} from '@/store/useRecipesStore';
import { useTheme } from '@/theme/ThemeContext';
import {
  CATEGORY_LABELS,
  CATEGORY_LIST,
  type Category,
  DIFFICULTY_LABELS,
  type Difficulty,
  type Ingredient,
  type RecipeFormInput,
} from '@/types';
import { resolveRecipeImageSource } from '@/utils/recipeImages';
import {
  type RecipeValidationErrors,
  validateRecipeForm,
} from '@/utils/validators';

type Props = NativeStackScreenProps<MyRecipesStackParamList, 'RecipeForm'>;

interface IngredientDraft {
  name: string;
  quantityText: string;
  unit: string;
}

export function RecipeFormScreen({ route, navigation }: Props) {
  const { recipeId } = route.params;
  const { theme } = useTheme();
  const userId = useAuthStore((s) => s.currentUser?.id ?? '');

  const { customRecipes, createRecipe, updateRecipe } = useRecipesStore(
    useShallow((s) => ({
      customRecipes: selectUserCustomRecipes(s, userId),
      createRecipe: s.createRecipe,
      updateRecipe: s.updateRecipe,
    })),
  );

  const existing = recipeId
    ? customRecipes.find((r) => r.id === recipeId)
    : undefined;

  const [title, setTitle] = useState(existing?.title ?? '');
  const [category, setCategory] = useState<Category>(
    existing?.category ?? 'plat',
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(
    existing?.difficulty ?? 'facile',
  );
  const [durationText, setDurationText] = useState(
    existing ? String(existing.durationMin) : '20',
  );
  const [servingsText, setServingsText] = useState(
    existing ? String(existing.servings) : '2',
  );
  const [photoUri, setPhotoUri] = useState(existing?.image ?? '');
  const [ingredients, setIngredients] = useState<IngredientDraft[]>(
    existing
      ? existing.ingredients.map((i) => ({
          name: i.name,
          quantityText: String(i.quantity),
          unit: i.unit,
        }))
      : [{ name: '', quantityText: '1', unit: 'g' }],
  );
  const [steps, setSteps] = useState<string[]>(existing?.steps ?? ['']);
  const [errors, setErrors] = useState<RecipeValidationErrors>({});
  const [photoModalVisible, setPhotoModalVisible] = useState(false);

  const handleSave = () => {
    const parsedIngredients: Ingredient[] = ingredients.map((item) => ({
      name: item.name.trim(),
      quantity: Number(item.quantityText.replace(',', '.')),
      unit: item.unit.trim() || 'unité',
    }));

    const payload: RecipeFormInput = {
      title: title.trim(),
      category,
      difficulty,
      durationMin: Number(durationText),
      servings: Number(servingsText),
      image: photoUri || `${category}.png`,
      ingredients: parsedIngredients,
      steps: steps.map((s) => s.trim()),
    };

    const validationErrors = validateRecipeForm(payload);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    if (existing) {
      updateRecipe(userId, existing.id, payload);
    } else {
      createRecipe(userId, payload);
    }
    navigation.goBack();
  };

  return (
    <AppLayout
      title={existing ? 'Modifier la recette' : 'Nouvelle recette'}
      onBack={() => navigation.goBack()}
      scrollable
    >
      <AppInput
        label="Titre de la recette"
        value={title}
        onChangeText={setTitle}
        placeholder="Ex : Gratin de pâtes express"
        error={errors.title}
      />

      <AppText variant="label" style={styles.sectionLabel}>
        Catégorie
      </AppText>
      <View style={styles.chipRow}>
        {CATEGORY_LIST.map((cat) => {
          const active = category === cat;
          return (
            <Pressable
              key={cat}
              onPress={() => setCategory(cat)}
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
                {CATEGORY_LABELS[cat]}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <AppText variant="label" style={styles.sectionLabel}>
        Difficulté
      </AppText>
      <View style={styles.chipRow}>
        {(['facile', 'moyen', 'difficile'] as const).map((diff) => {
          const active = difficulty === diff;
          return (
            <Pressable
              key={diff}
              onPress={() => setDifficulty(diff)}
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
                {DIFFICULTY_LABELS[diff]}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.twoCols}>
        <AppInput
          label="Durée (min)"
          value={durationText}
          onChangeText={setDurationText}
          keyboardType="numeric"
          error={errors.durationMin}
          containerStyle={styles.halfCol}
        />
        <AppInput
          label="Personnes"
          value={servingsText}
          onChangeText={setServingsText}
          keyboardType="numeric"
          error={errors.servings}
          containerStyle={styles.halfCol}
        />
      </View>

      {/* Photo */}
      <AppText variant="label" style={styles.sectionLabel}>
        Photo du plat
      </AppText>
      <View style={styles.photoRow}>
        <Image
          source={resolveRecipeImageSource(photoUri, category)}
          style={[styles.preview, { borderRadius: theme.radius.md }]}
        />
        <AppButton
          title="📷 Choisir / Prendre une photo"
          variant="outline"
          compact
          onPress={() => setPhotoModalVisible(true)}
          style={styles.flex1}
        />
      </View>

      {/* Liste dynamique ingrédients */}
      <View style={styles.dynamicHeader}>
        <AppText variant="h3">Ingrédients</AppText>
        <AppButton
          title="+ Ingrédient"
          variant="outline"
          compact
          onPress={() =>
            setIngredients((prev) => [
              ...prev,
              { name: '', quantityText: '1', unit: 'g' },
            ])
          }
        />
      </View>
      {errors.ingredients ? (
        <AppText color={theme.colors.danger} style={styles.errText}>
          {errors.ingredients}
        </AppText>
      ) : null}

      {ingredients.map((ing, index) => (
        <View
          key={index}
          style={[
            styles.dynamicRow,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.md,
            },
          ]}
        >
          <AppInput
            label="Nom"
            value={ing.name}
            onChangeText={(text) =>
              setIngredients((prev) =>
                prev.map((item, idx) =>
                  idx === index ? { ...item, name: text } : item,
                ),
              )
            }
            placeholder="Pâtes"
            containerStyle={styles.ingName}
          />
          <AppInput
            label="Qté"
            value={ing.quantityText}
            onChangeText={(text) =>
              setIngredients((prev) =>
                prev.map((item, idx) =>
                  idx === index ? { ...item, quantityText: text } : item,
                ),
              )
            }
            keyboardType="numeric"
            containerStyle={styles.ingQty}
          />
          <AppInput
            label="Unité"
            value={ing.unit}
            onChangeText={(text) =>
              setIngredients((prev) =>
                prev.map((item, idx) =>
                  idx === index ? { ...item, unit: text } : item,
                ),
              )
            }
            placeholder="g"
            containerStyle={styles.ingUnit}
          />
          {ingredients.length > 1 ? (
            <Pressable
              onPress={() =>
                setIngredients((prev) =>
                  prev.filter((_, idx) => idx !== index),
                )
              }
              style={styles.removeBtn}
            >
              <AppText color={theme.colors.danger} bold>
                ✕
              </AppText>
            </Pressable>
          ) : null}
        </View>
      ))}

      {/* Liste dynamique étapes */}
      <View style={styles.dynamicHeader}>
        <AppText variant="h3">Étapes</AppText>
        <AppButton
          title="+ Étape"
          variant="outline"
          compact
          onPress={() => setSteps((prev) => [...prev, ''])}
        />
      </View>
      {errors.steps ? (
        <AppText color={theme.colors.danger} style={styles.errText}>
          {errors.steps}
        </AppText>
      ) : null}

      {steps.map((step, index) => (
        <View key={index} style={styles.stepRow}>
          <AppInput
            label={`Étape ${index + 1}`}
            value={step}
            onChangeText={(text) =>
              setSteps((prev) =>
                prev.map((s, idx) => (idx === index ? text : s)),
              )
            }
            placeholder="Décrivez l'étape..."
            multiline
            containerStyle={styles.flex1}
          />
          {steps.length > 1 ? (
            <Pressable
              onPress={() =>
                setSteps((prev) => prev.filter((_, idx) => idx !== index))
              }
              style={styles.removeStepBtn}
            >
              <AppText color={theme.colors.danger} bold>
                ✕
              </AppText>
            </Pressable>
          ) : null}
        </View>
      ))}

      <AppButton
        title={existing ? 'Enregistrer les modifications' : 'Créer la recette'}
        onPress={handleSave}
        style={styles.saveBtn}
      />

      <PhotoPickerModal
        visible={photoModalVisible}
        onClose={() => setPhotoModalVisible(false)}
        onPhotoSelected={setPhotoUri}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  sectionLabel: {
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
  },
  twoCols: {
    flexDirection: 'row',
    gap: 12,
  },
  halfCol: {
    flex: 1,
  },
  photoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  preview: {
    width: 72,
    height: 72,
  },
  flex1: {
    flex: 1,
  },
  dynamicHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 10,
  },
  errText: {
    marginBottom: 8,
  },
  dynamicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    padding: 8,
    marginBottom: 8,
  },
  ingName: {
    flex: 2,
    marginBottom: 0,
  },
  ingQty: {
    flex: 1,
    marginBottom: 0,
  },
  ingUnit: {
    flex: 1,
    marginBottom: 0,
  },
  removeBtn: {
    padding: 6,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  removeStepBtn: {
    padding: 8,
  },
  saveBtn: {
    marginTop: 12,
    marginBottom: 24,
  },
});
