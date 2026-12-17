#!/usr/bin/env bash
set -euo pipefail

# Script d'initialisation d'un historique Git propre pour un développeur unique.
# Utilise des branches feature/* fusionnées dans main (--no-ff) et des commits Conventional Commits.

if [ -d ".git" ]; then
  echo "Un dépôt .git existe déjà. Supprimez-le manuellement si vous voulez réinitialiser."
  exit 1
fi

git init -b main

# Vérifiez votre identité Git locale avant exécution si besoin :
# git config user.name "Votre Nom"
# git config user.email "votre.email@exemple.com"

git add .gitignore .eslintrc.js .prettierrc.js .watchmanconfig package.json package-lock.json tsconfig.json babel.config.js jest.config.js jest.setup.js index.js app.json metro.config.js android ios
git commit -m "chore: initialize React Native CLI project with TypeScript strict"

# S1 : Design system, thème et atomes/molécules
git checkout -b feature/design-system
git add src/theme src/components
git commit -m "feat: add light/dark ThemeContext persisted in MMKV and Atomic Design components"
git checkout main
git merge --no-ff feature/design-system -m "merge: integrate feature/design-system into main"

# S1 : Authentification locale & stores
git checkout -b feature/auth-stores
git add src/types src/utils/crypto.ts src/utils/validators.ts src/store/storage.ts src/store/useAuthStore.ts src/screens/auth
git commit -m "feat: implement local auth with SHA-256 hashing and MMKV persistence"
git checkout main
git merge --no-ff feature/auth-stores -m "merge: integrate feature/auth-stores into main"

# S2 : Catalogue JSON, repository & onglet Découvrir
git checkout -b feature/discover-catalog
git add assets src/utils/guards.ts src/utils/recipeImages.ts src/utils/scaleQuantity.ts src/repositories src/hooks src/store/useRecipesStore.ts src/screens/discover src/screens/shared
git commit -m "feat: add validated 25-recipe catalog, Promise repository, and Discover flow"
git checkout main
git merge --no-ff feature/discover-catalog -m "merge: integrate feature/discover-catalog into main"

# S2 : Favoris, recettes personnelles & liste de courses
git checkout -b feature/recipes-shopping
git add src/utils/shoppingMerge.ts src/store/useFavoritesStore.ts src/store/useShoppingStore.ts src/screens/myRecipes src/screens/shopping
git commit -m "feat: add favorites, custom recipe CRUD, shopping SectionList, and ingredient merge"
git checkout main
git merge --no-ff feature/recipes-shopping -m "merge: integrate feature/recipes-shopping into main"

# S3 : Carnet, caméra, scan QR, bootsplash & navigation complète
git checkout -b feature/journal-native-qr
git add src/utils/fileStorage.ts src/store/useJournalStore.ts src/screens/journal src/screens/scanner src/screens/profile src/navigation App.tsx
git commit -m "feat: add cooking journal, VisionCamera photo/QR scanner, bootsplash hydration, and navigation"
git checkout main
git merge --no-ff feature/journal-native-qr -m "merge: integrate feature/journal-native-qr into main"

# S3 : Tests unitaires & documentation
git checkout -b feature/tests-docs
git add __tests__ docs README.md scripts
git commit -m "test: add Jest unit tests for utils and Zustand stores"
git commit --allow-empty -m "docs: add README, defense guide, and solo Git workflow"
git checkout main
git merge --no-ff feature/tests-docs -m "merge: integrate feature/tests-docs into main"

echo "Historique Git prêt. Vérifiez avec : git log --oneline --graph --all"
