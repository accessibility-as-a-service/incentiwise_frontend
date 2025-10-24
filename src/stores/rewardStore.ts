import { create } from 'zustand';
import { Badge, BadgeDetail } from '@common/types/apiDataTypes';

export interface RewardStoreStates {
    fetchNext: boolean;
    searchValue: string;
    filterValue: string;
    newBadge: BadgeDetail | Badge | null;
    editBadge: BadgeDetail | Badge | null;
    deleteBadge: BadgeDetail | Badge | null;
    pageNo: number | null;
}

export interface RewardStoreActions {
    setFetchNext: (update: ((fetchNext: boolean) => boolean) | boolean) => void;
    setSearchValue: (searchValue: string) => void;
    setFilterValue: (filterValue: string) => void;
    setResetFilterValue: () => void;
    setNewBadge: (newBadge: BadgeDetail | Badge | null) => void;
    setEditBadge: (editBadge: BadgeDetail | Badge | null) => void;
    setDeleteBadge: (deleteBadge: BadgeDetail | Badge | null) => void;
    setPageNo: (pageNo: number | null) => void;
}

const rewardStore = create<RewardStoreStates & RewardStoreActions>((set) => ({
    fetchNext: false,
    searchValue: '',
    filterValue: '',
    newBadge: null,
    editBadge: null,
    deleteBadge: null,
    pageNo: null,
    setSearchValue: (searchValue: string) => set({ searchValue }),
    setFilterValue: (filterValue: string) => set({ filterValue }),
    setResetFilterValue: () => set({ filterValue: '', searchValue: '' }),
    setFetchNext: (update: ((data: boolean) => boolean) | boolean) => {
        set((state) => {
            const newVal = typeof update === 'function' ? update(state.fetchNext) : update;
            return { fetchNext: newVal };
        });
    },
    setNewBadge: (newBadge: BadgeDetail | Badge | null) => set({ newBadge }),
    setEditBadge: (editBadge: BadgeDetail | Badge | null) => set({ editBadge }),
    setDeleteBadge: (deleteBadge: BadgeDetail | Badge | null) => set({ deleteBadge }),
    setPageNo: (pageNo: number | null) => set({ pageNo }),
}));
export default rewardStore;
