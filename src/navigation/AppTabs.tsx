import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type {
  AppTabsParamList,
  DiscoverStackParamList,
  JournalStackParamList,
  MyRecipesStackParamList,
} from '@/navigation/types';
import { CategoryRecipesScreen } from '@/screens/discover/CategoryRecipesScreen';
import { DiscoverScreen } from '@/screens/discover/DiscoverScreen';
import { JournalDetailScreen } from '@/screens/journal/JournalDetailScreen';
import { JournalFormScreen } from '@/screens/journal/JournalFormScreen';
import { JournalScreen } from '@/screens/journal/JournalScreen';
import { MyRecipesScreen } from '@/screens/myRecipes/MyRecipesScreen';
import { RecipeFormScreen } from '@/screens/myRecipes/RecipeFormScreen';
import { RecipeDetailScreen } from '@/screens/shared/RecipeDetailScreen';
import { ShoppingListScreen } from '@/screens/shopping/ShoppingListScreen';
import { useTheme } from '@/theme/ThemeContext';

const DiscoverNav = createNativeStackNavigator<DiscoverStackParamList>();
const MyRecipesNav = createNativeStackNavigator<MyRecipesStackParamList>();
const JournalNav = createNativeStackNavigator<JournalStackParamList>();
const Tab = createBottomTabNavigator<AppTabsParamList>();

function DiscoverStack() {
  return (
    <DiscoverNav.Navigator screenOptions={{ headerShown: false }}>
      <DiscoverNav.Screen name="DiscoverHome" component={DiscoverScreen} />
      <DiscoverNav.Screen
        name="CategoryRecipes"
        component={CategoryRecipesScreen}
      />
      <DiscoverNav.Screen name="RecipeDetail" component={RecipeDetailScreen} />
    </DiscoverNav.Navigator>
  );
}

function MyRecipesStack() {
  return (
    <MyRecipesNav.Navigator screenOptions={{ headerShown: false }}>
      <MyRecipesNav.Screen name="MyRecipesHome" component={MyRecipesScreen} />
      <MyRecipesNav.Screen name="RecipeForm" component={RecipeFormScreen} />
      <MyRecipesNav.Screen
        name="RecipeDetail"
        component={RecipeDetailScreen}
      />
    </MyRecipesNav.Navigator>
  );
}

function JournalStack() {
  return (
    <JournalNav.Navigator screenOptions={{ headerShown: false }}>
      <JournalNav.Screen name="JournalHome" component={JournalScreen} />
      <JournalNav.Screen name="JournalForm" component={JournalFormScreen} />
      <JournalNav.Screen
        name="JournalDetail"
        component={JournalDetailScreen}
      />
    </JournalNav.Navigator>
  );
}

function renderDiscoverIcon() {
  return <Text style={styles.tabEmoji}>🔍</Text>;
}
function renderMyRecipesIcon() {
  return <Text style={styles.tabEmoji}>📖</Text>;
}
function renderShoppingIcon() {
  return <Text style={styles.tabEmoji}>🛒</Text>;
}
function renderJournalIcon() {
  return <Text style={styles.tabEmoji}>📸</Text>;
}

const styles = StyleSheet.create({
  tabEmoji: {
    fontSize: 18,
  },
});

export function AppTabs() {
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
        },
      }}
    >
      <Tab.Screen
        name="DiscoverTab"
        component={DiscoverStack}
        options={{
          title: 'Découvrir',
          tabBarIcon: renderDiscoverIcon,
        }}
      />
      <Tab.Screen
        name="MyRecipesTab"
        component={MyRecipesStack}
        options={{
          title: 'Mes recettes',
          tabBarIcon: renderMyRecipesIcon,
        }}
      />
      <Tab.Screen
        name="ShoppingTab"
        component={ShoppingListScreen}
        options={{
          title: 'Courses',
          tabBarIcon: renderShoppingIcon,
        }}
      />
      <Tab.Screen
        name="JournalTab"
        component={JournalStack}
        options={{
          title: 'Carnet',
          tabBarIcon: renderJournalIcon,
        }}
      />
    </Tab.Navigator>
  );
}
