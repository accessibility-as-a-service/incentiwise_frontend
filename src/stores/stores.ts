import { create } from 'zustand';
import themeStore, { ThemeStoreActions, ThemeStoreStates } from './themeStore';
import userStore, { UserStoreActions, UserStoreStates } from './userStore';

interface useStoreStats extends ThemeStoreStates, UserStoreStates {}

interface useStoreActions extends ThemeStoreActions, UserStoreActions {}

export type StoreTypes = useStoreStats & useStoreActions;

const useStore = create<StoreTypes>((set) => {
    const store = {
        ...themeStore.getState(),
        ...userStore.getState(),
    };

    themeStore.subscribe((state) => set({ ...state }));
    userStore.subscribe((state) => set({ ...state }));

    return store;
});

export default useStore;
