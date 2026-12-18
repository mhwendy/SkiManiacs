import { create } from 'zustand';
import { readJson, writeJson } from '@/storage/kv';

export type ThemePreference = 'system' | 'light' | 'dark';

const THEME_KEY = 'theme';

type ThemeState = {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
  hydrate: () => Promise<void>;
};

function isPreference(value: unknown): value is ThemePreference {
  return value === 'system' || value === 'light' || value === 'dark';
}

export const useThemeStore = create<ThemeState>((set) => ({
  preference: 'system',
  setPreference: (preference) => {
    set({ preference });
    void writeJson(THEME_KEY, preference);
  },
  hydrate: async () => {
    const stored = await readJson<unknown>(THEME_KEY);
    if (isPreference(stored)) set({ preference: stored });
  },
}));
