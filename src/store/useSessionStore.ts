import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

type SessionState = {
  token: string | null;
  hydrate: () => Promise<void>;
  setToken: (token: string | null) => Promise<void>;
};

export const useSessionStore = create<SessionState>((set) => ({
  token: null,
  hydrate: async () => {
    const token = await AsyncStorage.getItem('vejatv.session');
    set({ token });
  },
  setToken: async (token) => {
    if (token) {
      await AsyncStorage.setItem('vejatv.session', token);
    } else {
      await AsyncStorage.removeItem('vejatv.session');
    }
    set({ token });
  },
}));
