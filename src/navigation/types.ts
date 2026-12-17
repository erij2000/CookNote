import type { NavigatorScreenParams } from '@react-navigation/native';
import type { Category } from '@/types';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type DiscoverStackParamList = {
  DiscoverHome: undefined;
  CategoryRecipes: { category: Category };
  RecipeDetail: { recipeId: string };
};

export type MyRecipesStackParamList = {
  MyRecipesHome: undefined;
  RecipeForm: { recipeId?: string };
  RecipeDetail: { recipeId: string };
};

export type JournalStackParamList = {
  JournalHome: undefined;
  JournalForm: { scannedRecipeId?: string };
  JournalDetail: { entryId: string };
};

export type AppTabsParamList = {
  DiscoverTab: NavigatorScreenParams<DiscoverStackParamList>;
  MyRecipesTab: NavigatorScreenParams<MyRecipesStackParamList>;
  ShoppingTab: undefined;
  JournalTab: NavigatorScreenParams<JournalStackParamList>;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<AppTabsParamList>;
  ProfileModal: undefined;
  QRScannerModal: undefined;
};
