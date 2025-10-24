import { create } from 'zustand';
import { AppreciationPost, BadgeResponse, Comment } from '@common/types/apiDataTypes';

export interface FeedStoreStates {
    searchValue: string;
    filterValue: string;
    fetchNext: boolean;
    newAppreciation: Partial<AppreciationPost> | null;
    comment: Comment | null;
    badges: BadgeResponse | null;
}

export interface FeedStoreActions {
    setSearchValue: (searchValue: string) => void;
    setFilterValue: (filterValue: string) => void;
    setFetchNext: (update: ((fetchNext: boolean) => boolean) | boolean) => void;
    setNewAppreciation: (newAppreciation: Partial<AppreciationPost> | null) => void;
    setComment: (comment: Comment | null) => void;
    setBadges: (badges: BadgeResponse | null) => void;
}

const feedStore = create<FeedStoreStates & FeedStoreActions>((set) => ({
    searchValue: '',
    filterValue: '',
    fetchNext: false,
    newAppreciation: null,
    comment: null,
    badges: null,
    setFetchNext: (update: ((data: boolean) => boolean) | boolean) => {
        set((state) => {
            const newVal = typeof update === 'function' ? update(state.fetchNext) : update;
            return { fetchNext: newVal };
        });
    },
    setFilterValue: (filterValue: string) => set({ filterValue }),
    setSearchValue: (searchValue: string) => set({ searchValue }),
    setNewAppreciation: (newAppreciation: Partial<AppreciationPost> | null) =>
        set({ newAppreciation }),
    setComment: (comment: Comment | null) => set({ comment }),
    setBadges: (badges: BadgeResponse | null) => set({ badges }),
}));

export default feedStore;
