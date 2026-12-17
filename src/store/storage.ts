import { createMMKV, type MMKV } from 'react-native-mmkv';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';

export const mmkvInstance: MMKV = createMMKV({
  id: 'cooknote-storage',
});

export const mmkvStateStorage: StateStorage = {
  setItem: (name, value) => {
    mmkvInstance.set(name, value);
  },
  getItem: (name) => {
    const value = mmkvInstance.getString(name);
    return value ?? null;
  },
  removeItem: (name) => {
    mmkvInstance.remove(name);
  },
};

export const zustandMMKVStorage = createJSONStorage(() => mmkvStateStorage);
