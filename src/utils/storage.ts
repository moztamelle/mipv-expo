import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/** Guardado no aparelho. O que dá acesso à conta (TOKEN) vai cifrado; no navegador não há SecureStore. */
const SECRETAS = ['TOKEN'];
type Key = 'TOKEN' | 'USER' | 'PUSH_TOKEN' | 'AUDIO';
const secure = (key: Key) => SECRETAS.includes(key) && Platform.OS !== 'web';

const storage = {
  get: async (key: Key): Promise<string | null> => {
    try {
      return await (secure(key) ? SecureStore.getItemAsync(key) : AsyncStorage.getItem(key));
    } catch {
      return null;
    }
  },
  set: async (key: Key, value: string) => {
    await (secure(key) ? SecureStore.setItemAsync(key, value) : AsyncStorage.setItem(key, value));
  },
  remove: async (key: Key) => {
    await (secure(key) ? SecureStore.deleteItemAsync(key) : AsyncStorage.removeItem(key));
  },
};

export default storage;
