import React, { useEffect, useState } from 'react';
import BootSplash from 'react-native-bootsplash';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from '@/navigation/RootNavigator';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useJournalStore } from '@/store/useJournalStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useShoppingStore } from '@/store/useShoppingStore';
import { ThemeProvider } from '@/theme/ThemeContext';

function checkAllStoresHydrated(): boolean {
  return (
    useAuthStore.persist.hasHydrated() &&
    useRecipesStore.persist.hasHydrated() &&
    useFavoritesStore.persist.hasHydrated() &&
    useShoppingStore.persist.hasHydrated() &&
    useJournalStore.persist.hasHydrated()
  );
}

export default function App() {
  const [hydrated, setHydrated] = useState<boolean>(checkAllStoresHydrated);

  useEffect(() => {
    if (checkAllStoresHydrated()) {
      setHydrated(true);
      return;
    }

    const unsubscribers = [
      useAuthStore.persist.onFinishHydration(() => {
        if (checkAllStoresHydrated()) setHydrated(true);
      }),
      useRecipesStore.persist.onFinishHydration(() => {
        if (checkAllStoresHydrated()) setHydrated(true);
      }),
      useFavoritesStore.persist.onFinishHydration(() => {
        if (checkAllStoresHydrated()) setHydrated(true);
      }),
      useShoppingStore.persist.onFinishHydration(() => {
        if (checkAllStoresHydrated()) setHydrated(true);
      }),
      useJournalStore.persist.onFinishHydration(() => {
        if (checkAllStoresHydrated()) setHydrated(true);
      }),
    ];

    return () => {
      unsubscribers.forEach((unsub) => unsub());
    };
  }, []);

  useEffect(() => {
    if (hydrated) {
      BootSplash.hide({ fade: true }).catch(() => {});
    }
  }, [hydrated]);

  if (!hydrated) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <RootNavigator />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
