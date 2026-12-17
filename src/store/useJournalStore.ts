import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { zustandMMKVStorage } from '@/store/storage';
import type { JournalEntry } from '@/types';

export interface JournalState {
  entriesByUser: Record<string, JournalEntry[]>;
}

export interface NewJournalEntryInput {
  recipeId: string;
  recipeTitle: string;
  photoUri: string;
  date: string;
  rating: number;
  comment: string;
}

export interface JournalActions {
  addEntry: (userId: string, input: NewJournalEntryInput) => JournalEntry;
  removeEntry: (userId: string, entryId: string) => void;
  clearUserJournal: (userId: string) => void;
}

export type JournalStore = JournalState & JournalActions;

const EMPTY_ENTRIES: JournalEntry[] = [];

export const useJournalStore = create<JournalStore>()(
  persist(
    (set) => ({
      entriesByUser: {},

      addEntry: (userId, input) => {
        const entry: JournalEntry = {
          ...input,
          id: `journal-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          userId,
        };
        set((state) => {
          const existing = state.entriesByUser[userId] ?? EMPTY_ENTRIES;
          return {
            entriesByUser: {
              ...state.entriesByUser,
              [userId]: [entry, ...existing],
            },
          };
        });
        return entry;
      },

      removeEntry: (userId, entryId) => {
        set((state) => {
          const existing = state.entriesByUser[userId] ?? EMPTY_ENTRIES;
          return {
            entriesByUser: {
              ...state.entriesByUser,
              [userId]: existing.filter((entry) => entry.id !== entryId),
            },
          };
        });
      },

      clearUserJournal: (userId) => {
        set((state) => {
          const next = { ...state.entriesByUser };
          delete next[userId];
          return { entriesByUser: next };
        });
      },
    }),
    {
      name: 'cooknote-journal-store',
      storage: zustandMMKVStorage,
    },
  ),
);

export function selectUserJournalEntries(
  state: JournalStore,
  userId: string,
): JournalEntry[] {
  return state.entriesByUser[userId] ?? EMPTY_ENTRIES;
}

export function selectJournalAverageRating(
  state: JournalStore,
  userId: string,
): number {
  const entries = state.entriesByUser[userId] ?? EMPTY_ENTRIES;
  if (entries.length === 0) {
    return 0;
  }
  const sum = entries.reduce((acc, entry) => acc + entry.rating, 0);
  return Math.round((sum / entries.length) * 10) / 10;
}
