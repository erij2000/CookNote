# Guide Pédagogique & Préparation à la Soutenance — CookNote

Ce document explique l'architecture complète de **CookNote**, le rôle de chaque fichier, les réponses exactes aux **9 questions de soutenance du sujet**, les questions pièges possibles, et un plan de démonstration de 10 minutes.

---

## 1. Architecture & Flux de données

L'application suit une architecture en **4 couches strictes** :

```text
Écrans (src/screens/)
   ↓  lisent par sélecteurs (useShallow) et appellent les actions
Stores Zustand (src/store/) + persist MMKV (src/store/storage.ts)
   ↓  délèguent l'accès au catalogue
Repository (src/repositories/recipeRepository.ts)
   ↓  valide avec isRecipe() (src/utils/guards.ts)
Données statiques (assets/data/recipes.json)
```

**Règle d'or vérifiée** : Aucun écran n'importe `recipes.json` ni `mmkvInstance` directement. Tout passe par les stores Zustand.

---

## 2. Rôle détaillé des fichiers clés

### Types & Données
- `src/types/index.ts` : Définit `Category`, `Difficulty`, `Ingredient`, `Recipe`, `RecipeFormInput` (`Omit<Recipe, 'id'>`), `User`, `PublicUser`, `ShoppingItem`, `JournalEntry`, `AsyncStatus` et les dictionnaires `CATEGORY_LABELS` / `DIFFICULTY_LABELS`.
- `assets/data/recipes.json` : Catalogue de **25 recettes** (5 par catégorie).
- `src/utils/guards.ts` : Garde de type `isRecipe(value: unknown): value is Recipe` qui valide chaque champ du JSON à l'exécution (empêche les crashs si le JSON est malformé ou lors d'un import JSON).
- `src/repositories/recipeRepository.ts` : Seul point d'accès au catalogue. Expose `getAll`, `getById`, `getByCategory`, `search`, `getRandom` sous forme de `Promise` (délai simulé 300–800 ms), lève `RecipeNotFoundError` si l'ID n'existe pas, et gère le mode « Simuler des erreurs » (1 requête sur 3 échoue avec `SimulatedRepositoryError`).

### Utilitaires (`src/utils/`)
- `scaleQuantity.ts` : Recalcule proportionnellement la quantité d'un ingrédient selon le nombre de portions (`1–8`) et formate sans artefacts flottants.
- `validators.ts` : Validation champ par champ (nom, email, mot de passe ≥ 8 caractères, confirmation), validation du formulaire recette et parsing `cooknote://recipe/{id}`.
- `crypto.ts` : Hashage SHA-256 du mot de passe avec `react-native-quick-crypto` (JSI C++).
- `fileStorage.ts` : Copie les photos prises par caméra ou choisies dans la galerie vers `RNFS.DocumentDirectoryPath/cooknote_photos` pour survivre aux redémarrages, et gère l'export JSON.
- `shoppingMerge.ts` : Fusionne les ingrédients identiques (même nom normalisé + même unité) en additionnant leurs quantités (Bonus X2).

### Stores Zustand (`src/store/`)
- `storage.ts` : Instancie `createMMKV({ id: 'cooknote-storage' })` et expose `zustandMMKVStorage` via `createJSONStorage`.
- `useAuthStore.ts` : Comptes (`users` avec `passwordHash`), session (`currentUser`), `register` / `login` asynchrones (`status: 'idle' | 'loading' | 'success' | 'error'`), `logout`, `toggleSimulateErrors`, `deleteAccount`.
- `useRecipesStore.ts` : Catalogue, recette du jour, recettes personnelles isolées par `userId`, CRUD complet, export/import JSON validé par `isRecipe`.
- `useFavoritesStore.ts` : Favoris isolés par `userId`.
- `useShoppingStore.ts` : Liste de courses isolée par `userId`, progression dérivée `selectShoppingProgress` (`x / y articles achetés`), fusion des doublons.
- `useJournalStore.ts` : Entrées du carnet isolées par `userId`, note moyenne dérivée `selectJournalAverageRating`.

### Thème, Atomic Design & Navigation
- `src/theme/ThemeContext.tsx` : Context API gérant le thème clair/sombre persisté dans MMKV, consommé via `useTheme()`.
- `src/components/` :
  - **Atoms** : `AppText`, `AppButton`, `AppInput`, `Badge`.
  - **Molecules** : `SearchBar`, `RecipeCard`, `RatingStars`, `StateView`, `ProfileHeaderButton`.
  - **Organisms** : `Header`, `RecipeList`, `PhotoPickerModal`.
  - **Template** : `AppLayout` (SafeAreaView, StatusBar, Header, KeyboardAvoidingView, ScrollView optionnel).
- `src/navigation/` : `RootNavigator` (bascule public/privé selon `currentUser !== null` + modales `ProfileModal` et `QRScannerModal`), `AuthStack` (`Login`, `Register`), `AppTabs` (4 onglets avec stacks imbriqués).

---

## 3. Réponses aux 9 questions de soutenance du PDF

### Q1. Pourquoi le repository renvoie-t-il des Promises alors que les données sont locales ?
**Réponse** :
1. Pour découpler l'interface utilisateur de la source de données (principe d'inversion de dépendance). Si demain l'application migre vers une API REST ou une base SQLite asynchrone, seul `recipeRepository.ts` change : les stores et les écrans restent identiques.
2. Pour forcer la gestion réaliste des états asynchrones (`loading`, `success`, `error`, bouton *Réessayer*) grâce au délai simulé de 300–800 ms.

### Q2. Pourquoi valider le JSON avec une garde de type alors qu'on l'a écrit soi-même ?
**Réponse** :
TypeScript ne vérifie les types qu'à la compilation (`tsc`), pas à l'exécution. Lorsqu'on importe un JSON (ou qu'un utilisateur importe un fichier JSON via le bonus X3), `JSON.parse` ou un import JSON peut contenir une erreur humaine (champ manquant, mauvaise catégorie, quantité négative). La garde `isRecipe(value: unknown): value is Recipe` vérifie la structure à l'exécution et garantit la sûreté du type `Recipe` dans toute l'application.

### Q3. Comment les données de deux utilisateurs restent-elles séparées dans MMKV ?
**Réponse** :
Dans `useRecipesStore`, `useFavoritesStore`, `useShoppingStore` et `useJournalStore`, toutes les collections persistées sont indexées par `userId` sous forme de dictionnaire `Record<string, T[]>` (ex. `favoritesByUser[userId]`, `itemsByUser[userId]`). Chaque sélecteur et chaque action prend `userId` (issu de `useAuthStore.currentUser.id`) en paramètre. Ainsi, deux comptes sur le même téléphone ne partagent aucune donnée, et la suppression d'un compte efface uniquement ses clés `userId`.

### Q4. Pourquoi lire le store avec un sélecteur plutôt que `const store = useShoppingStore()` ? À quoi sert `useShallow` ?
**Réponse** :
- Appeler `useShoppingStore()` sans sélecteur abonne le composant à **tout** le store : la moindre modification d'un autre champ déclenche un re-render inutile. Avec un sélecteur (`useShoppingStore((s) => s.clearAll)`), le composant ne se re-rend que si cette valeur change.
- Quand un sélecteur retourne un **nouvel objet ou tableau** (ex. `{ boughtCount, totalCount }` ou `({ catalog: s.catalog, status: s.status })`), la comparaison par référence (`Object.is`) échoue à chaque render et peut provoquer une boucle infinie. `useShallow` effectue une comparaison superficielle des propriétés de l'objet retourné pour éviter ces re-renders inutiles.

### Q5. Comment savez-vous que la réhydratation MMKV est terminée avant de masquer le bootsplash ?
**Réponse** :
Dans `App.tsx`, on vérifie `persist.hasHydrated()` et on s'abonne à `persist.onFinishHydration(...)` sur les 5 stores Zustand persistés (`useAuthStore`, `useRecipesStore`, `useFavoritesStore`, `useShoppingStore`, `useJournalStore`). Tant que `hydrated` est `false`, `App` retourne `null` et le splash natif reste affiché. Dès que tous les stores sont réhydratés, `BootSplash.hide({ fade: true })` est appelé.

### Q6. Où sont stockées les photos du carnet, et pourquoi s'affichent-elles encore après un redémarrage ?
**Réponse** :
Les photos capturées par VisionCamera ou sélectionnées via Image Picker ont initialement une URI temporaire (cache). La fonction `persistPhotoToDocuments` (`src/utils/fileStorage.ts`) les copie immédiatement via `react-native-fs` dans `RNFS.DocumentDirectoryPath/cooknote_photos/`. Ce répertoire appartient au stockage permanent de l'application et n'est pas purgé par Android au redémarrage.

### Q7. Pourquoi hasher le mot de passe même s'il n'y a pas de serveur ? Quelles sont les limites de cette « authentification » locale ?
**Réponse** :
- **Pourquoi hasher** : Par bonne pratique de sécurité (défense en profondeur). Si un tiers inspecte le fichier MMKV sur un appareil rooté ou via une sauvegarde, le mot de passe en clair n'est pas lisible directement.
- **Limites** : Sans serveur, il n'y a ni contrôle d'accès distant, ni révocation de session, ni protection contre un accès physique complet au téléphone. De plus, un sel statique côté client protège contre la lecture directe mais pas contre une attaque par force brute ciblée sur le téléphone.

### Q8. Montrez un de vos commits (`git log --author`) et expliquez ce qu'il modifie.
**Réponse** :
Exécuter `git log --oneline -n 10` ou `git show <hash>` devant le jury et expliquer l'objectif du commit atomique choisi (ex. `feat: add validated 25-recipe catalog, Promise repository, and Discover flow` qui ajoute le JSON, la garde `isRecipe`, le repository en Promises et l'écran Découvrir).

### Q9. En direct : ajoutez une catégorie « boisson ». Quels fichiers TypeScript signalent une erreur ?
**Réponse** :
Si on ajoute `'boisson'` à l'union `Category` dans `src/types/index.ts`, TypeScript (`strict: true`) signale immédiatement une erreur de complétude (`TS2741` / propriété manquante) dans tous les objets typés `Record<Category, ...>` :
1. `src/types/index.ts` : `CATEGORY_LABELS: Record<Category, string>` (il manque la clé `boisson`).
2. `src/utils/recipeImages.ts` : `CATEGORY_IMAGES: Record<Category, ImageSourcePropType>` (il manque l'image pour `boisson`).
3. `src/screens/discover/DiscoverScreen.tsx` : `CATEGORY_EMOJIS: Record<Category, string>` (il manque l'émoji pour `boisson`).
4. Et pour que la catégorie soit validée et listée, il faut aussi ajouter `'boisson'` dans `CATEGORY_LIST` (`src/types/index.ts`) et `VALID_CATEGORIES` (`src/utils/guards.ts`).

---

## 4. Questions pièges supplémentaires possibles

- **Pourquoi `noUncheckedIndexedAccess: true` ?**
  Parce qu'accéder à `array[0]` ou `record[key]` retourne `T | undefined` au lieu de `T`. Cela oblige à gérer le cas `undefined` et évite des crashs silencieux à l'exécution.
- **Que se passe-t-il si on scanne un QR code `cooknote://recipe/r-999` inexistant ?**
  `parseCookNoteQrCode` extrait `r-999`, appelle `getRecipeById`, qui lève une instance de `RecipeNotFoundError`. `QRScannerModalScreen` l'attrape (`err instanceof RecipeNotFoundError`) et affiche un message d'erreur clair avec un bouton « Scanner à nouveau ».
- **Pourquoi `AppLayout` utilise-t-il `KeyboardAvoidingView` et `SafeAreaView` ?**
  Pour éviter que les champs de formulaire ne soient masqués par le clavier virtuel et que l'interface ne chevauche les encoches (notch) ou la barre système Android/iOS.

---

## 5. Plan de démonstration (10 minutes)

1. **0:00 – 1:30 | Démarrage & Auth** : Lancement de l'app (bootsplash), inscription d'un nouvel étudiant (montrer validation champ par champ), déconnexion puis reconnexion avec erreur « Identifiants incorrects. » et bouton « Afficher ».
2. **1:30 – 3:30 | Découvrir & Erreur simulée** : Recette du jour + bouton « Autre », recherche avec debounce (ex. « thon ») et filtre durée/difficulté, navigation dans une catégorie.
3. **3:30 – 5:00 | Détail, Portions & QR Code** : Ouverture d'une recette, changement du nombre de personnes `2 -> 6` (quantités recalculées), ajout aux favoris, ajout à la liste de courses, affichage du QR Code de partage (Bonus X1).
4. **5:00 – 6:30 | Mes recettes & Export/Import JSON** : Création d'une recette personnalisée avec photo et listes dynamiques, modification/suppression, démonstration de l'export/import JSON (Bonus X3).
5. **6:30 – 7:30 | Courses** : `SectionList` groupée, cochage, compteur `x / y`, fusion des ingrédients identiques (Bonus X2).
6. **7:30 – 9:00 | Carnet & Scan QR** : Ajout d'une entrée (photo persistée + note 1–5), démonstration du scan QR en modale (valide + identifiant inconnu).
7. **9:00 – 10:00 | Profil, Thème & Isolation** : Bascule thème clair/sombre, activation de « Simuler des erreurs » pour montrer l'état d'erreur + « Réessayer », déconnexion et création d'un 2e compte pour prouver l'isolation des données.
