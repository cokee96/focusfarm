import AsyncStorage from '@react-native-async-storage/async-storage';

// Adapter compatible con zustand/middleware persist
// Usa AsyncStorage (compatible con Expo Go).
// En producción se puede sustituir por MMKV para mayor rendimiento.
export const storage = {
  getItem: async (key: string): Promise<string | null> => {
    return AsyncStorage.getItem(key);
  },
  setItem: async (key: string, value: string): Promise<void> => {
    await AsyncStorage.setItem(key, value);
  },
  removeItem: async (key: string): Promise<void> => {
    await AsyncStorage.removeItem(key);
  },
};
