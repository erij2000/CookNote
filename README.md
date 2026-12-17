# CookNote — Application React Native (CLI)

Application mobile **100 % hors-ligne** destinée aux étudiants souhaitant cuisiner avec un petit budget : catalogue de recettes local, création de recettes personnelles, liste de courses intelligente et carnet de cuisine avec photos et scan QR.

> **Modalité** : Projet réalisé en **développeur individuel**.

---

## 1. Choix techniques & Architecture

- **Framework** : **React Native CLI (`0.89.1`)** avec **TypeScript strict** (`"strict": true`, `"noUncheckedIndexedAccess": true`, alias `@/*`, zéro `any`, zéro `@ts-ignore`).
- **Navigation** : **React Navigation v7** (`@react-navigation/native`, `native-stack`, `bottom-tabs`).
  - *Justification* : React Navigation offre un typage natif précis des `ParamList` imbriqués (Stack public `AuthStack`, onglets privés `AppTabs` contenant chacun son propre Stack, et modales globales `ProfileModal` / `QRScannerModal` au niveau du `RootNavigator`), sans dépendance à un routeur basé sur les fichiers.
- **Gestion d'état & Persistance** : **Zustand v5** + **MMKV (`react-native-mmkv`)**.
  - Flux strict : `Écran -> Store Zustand -> Repository / MMKV`. Aucun écran n'accède directement au JSON ni à MMKV.
  - Données strictement isolées par `userId` (`customRecipesByUser`, `favoritesByUser`, `itemsByUser`, `entriesByUser`).
  - Mots de passe hashés localement en **SHA-256** via `react-native-quick-crypto` (JSI C++).
- **Fonctionnalités natives** :
  - `react-native-bootsplash` masqué uniquement après la fin de réhydratation de tous les stores Zustand (`hasHydrated` / `onFinishHydration`).
  - `react-native-vision-camera` (v5) : prise de photo et scan de QR codes `cooknote://recipe/{id}` avec gestion du refus de permission et lien vers les réglages.
  - `react-native-image-picker` + `react-native-fs` : copie systématique des photos dans `DocumentDirectoryPath/cooknote_photos` pour survivre aux redémarrages.
  - `react-native-qrcode-svg` : génération de QR codes de partage de recettes.

---

## 2. Arborescence du projet

```text
├── assets/
│   ├── data/recipes.json          # 25 recettes réparties dans 5 catégories
│   └── images/                    # Images locales des catégories & logo
├── src/
│   ├── components/
│   │   ├── atoms/                 # AppText, AppButton, AppInput, Badge
│   │   ├── molecules/             # SearchBar, RecipeCard, RatingStars, StateView, ProfileHeaderButton
│   │   ├── organisms/             # Header, RecipeList, PhotoPickerModal
│   │   └── templates/             # AppLayout (SafeArea, StatusBar, Header, KeyboardAvoidingView)
│   ├── hooks/                     # useDebounce (400 ms), useUserStats
│   ├── navigation/                # types.ts, AuthStack, AppTabs, RootNavigator
│   ├── repositories/              # recipeRepository.ts (Promises 300-800 ms, RecipeNotFoundError)
│   ├── screens/                   # auth/, discover/, myRecipes/, shopping/, journal/, profile/, scanner/, shared/
│   ├── store/                     # storage.ts (MMKV), useAuthStore, useRecipesStore, useFavoritesStore, useShoppingStore, useJournalStore
│   ├── theme/                     # tokens.ts, ThemeContext.tsx (clair/sombre persisté)
│   ├── types/                     # index.ts (Recipe, Ingredient, Category, Difficulty, User, ShoppingItem, JournalEntry)
│   └── utils/                     # guards.ts, scaleQuantity.ts, validators.ts, crypto.ts, fileStorage.ts, shoppingMerge.ts
├── __tests__/                     # Tests unitaires Jest
├── docs/GUIDE_SOUTENANCE.md       # Guide pédagogique & réponses aux 9 questions de soutenance
└── scripts/setup-git-history.sh   # Script d'initialisation de l'historique Git propre
```

---

## 3. Installation & Lancement (Android)

### Prérequis
- Node.js `>= 22.11`
- JDK 17 & Android Studio (SDK Android + émulateur ou téléphone en débogage USB)

### Commandes

```bash
# 1. Installer les dépendances
npm install

# 2. Vérifier le typage strict TypeScript
npx tsc --noEmit

# 3. Lancer les tests unitaires Jest
npm test

# 4. Démarrer Metro et compiler sur Android
npx react-native run-android
```

---

## 4. Fonctionnalités & Bonus implémentés

- **Partie publique** : Inscription (validation champ par champ, email unique, hash SHA-256), Connexion (erreur générique « Identifiants incorrects. », afficher/masquer mot de passe), auto-login si session active.
- **Découvrir** : Recette du jour aléatoire (`getRandom()`), grille 2 colonnes des 5 catégories, recherche avec debounce 400 ms (titre + ingrédients), filtres difficulté et durée max, états `loading / empty / error + Réessayer`.
- **Détail recette** : Sélecteur de portions `1–8` recalculant les quantités, favoris, ajout à la liste de courses, **Bonus X1 (QR Code de partage)**.
- **Mes recettes** : Segments *Favoris* / *Créées par moi*, formulaire dynamique (`Omit<Recipe, 'id'>`) avec photo persistée, suppression avec `Alert`, **Bonus X3 (Export / Import JSON validé par `isRecipe`)**.
- **Courses** : `SectionList` groupée par recette, cocher/décocher, supprimer les cochés, vider, compteur `x / y articles achetés`, **Bonus X2 (fusion des ingrédients identiques)**.
- **Carnet** : Entrées avec photo persistée, date, note 1–5, commentaire, ajout manuel ou via **scan QR en modale**.
- **Profil** : Thème clair/sombre persisté, statistiques dynamiques, mode *Simuler des erreurs (1/3)*, déconnexion et **Bonus suppression complète du compte et de ses données**.
- **Tests unitaires (Bonus X4)** : Couverture Jest de `scaleQuantity`, `validators`, `isRecipe`, `mergeIdenticalShoppingItems` et des stores Zustand.
