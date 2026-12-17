import { useAuthStore } from '@/store/useAuthStore';
import {
  selectUserFavoriteIds,
  useFavoritesStore,
} from '@/store/useFavoritesStore';
import {
  selectJournalAverageRating,
  useJournalStore,
} from '@/store/useJournalStore';
import {
  selectShoppingProgress,
  useShoppingStore,
} from '@/store/useShoppingStore';
import type { Recipe } from '@/types';

const SAMPLE_RECIPE: Recipe = {
  id: 'r-001',
  title: 'Pâtes au thon',
  category: 'plat',
  difficulty: 'facile',
  durationMin: 20,
  servings: 2,
  image: 'pates-thon.jpg',
  ingredients: [
    { name: 'Pâtes', quantity: 200, unit: 'g' },
    { name: 'Thon', quantity: 1, unit: 'boîte' },
  ],
  steps: ['Cuire', 'Mélanger'],
};

describe('Zustand Stores & isolation par utilisateur', () => {
  beforeEach(() => {
    useAuthStore.setState({
      users: [],
      currentUser: null,
      status: 'idle',
      error: null,
    });
    useFavoritesStore.setState({ favoritesByUser: {} });
    useShoppingStore.setState({ itemsByUser: {} });
    useJournalStore.setState({ entriesByUser: {} });
  });

  it('inscrit un utilisateur avec mot de passe hashé et empêche les doublons email', async () => {
    const ok = await useAuthStore
      .getState()
      .register('Camille', 'camille@univ.fr', 'password123');
    expect(ok).toBe(true);

    const state = useAuthStore.getState();
    expect(state.currentUser?.email).toBe('camille@univ.fr');
    expect(state.users[0]?.passwordHash).not.toBe('password123');
    expect(state.users[0]?.passwordHash).toHaveLength(64);

    const duplicate = await useAuthStore
      .getState()
      .register('Camille 2', 'camille@univ.fr', 'password123');
    expect(duplicate).toBe(false);
    expect(useAuthStore.getState().error).toBe(
      'Cette adresse email est déjà utilisée.',
    );
  });

  it('isole strictement les favoris et les courses entre deux utilisateurs', () => {
    useFavoritesStore.getState().toggleFavorite('user-1', 'r-001');
    expect(
      selectUserFavoriteIds(useFavoritesStore.getState(), 'user-1'),
    ).toEqual(['r-001']);
    expect(
      selectUserFavoriteIds(useFavoritesStore.getState(), 'user-2'),
    ).toEqual([]);

    useShoppingStore
      .getState()
      .addIngredientsFromRecipe('user-1', SAMPLE_RECIPE, 4);
    const itemsU1 = useShoppingStore.getState().itemsByUser['user-1'] ?? [];
    expect(itemsU1).toHaveLength(2);
    expect(itemsU1[0]?.quantity).toBe(400);

    const firstId = itemsU1[0]?.id;
    if (firstId) {
      useShoppingStore.getState().toggleItem('user-1', firstId);
    }

    expect(selectShoppingProgress(useShoppingStore.getState(), 'user-1')).toEqual({
      boughtCount: 1,
      totalCount: 2,
    });
    expect(selectShoppingProgress(useShoppingStore.getState(), 'user-2')).toEqual({
      boughtCount: 0,
      totalCount: 0,
    });
  });

  it('calcule la note moyenne du carnet par utilisateur', () => {
    useJournalStore.getState().addEntry('user-1', {
      recipeId: 'r-001',
      recipeTitle: 'Pâtes au thon',
      photoUri: '',
      date: '2026-12-16',
      rating: 4,
      comment: 'Bon',
    });
    useJournalStore.getState().addEntry('user-1', {
      recipeId: 'r-002',
      recipeTitle: 'Omelette',
      photoUri: '',
      date: '2026-12-16',
      rating: 5,
      comment: 'Top',
    });

    expect(
      selectJournalAverageRating(useJournalStore.getState(), 'user-1'),
    ).toBe(4.5);
    expect(
      selectJournalAverageRating(useJournalStore.getState(), 'user-2'),
    ).toBe(0);
  });
});
