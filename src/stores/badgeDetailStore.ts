import { create } from 'zustand';
import { Badge, BadgeDetail } from '@common/types/apiDataTypes';

export interface BadgeDetailStoreStates {
    badgeDetail: BadgeDetail | Badge | null;
}

export interface BadgeDetailStoreActions {
    setBadgeDetail: (badgeDetail: BadgeDetail | Badge | null) => void;
    clearBadgeDetail: () => void;
}

const badgeDetailStore = create<BadgeDetailStoreStates & BadgeDetailStoreActions>((set) => ({
    badgeDetail: null,

    setBadgeDetail: (badgeDetail) => set({ badgeDetail }),
    clearBadgeDetail: () => set({ badgeDetail: null }),
}));

export default badgeDetailStore;
