import { create } from 'zustand';

export interface ThemeStoreStates {
    theme: string | boolean | null;
}

export interface ThemeStoreActions {
    setTheme: (popup: string | boolean | null) => void;
}

const themeStore = create<ThemeStoreStates & ThemeStoreActions>((set) => ({
    theme: null,
    setTheme: (theme) => set({ theme }),
}));

export default themeStore;
