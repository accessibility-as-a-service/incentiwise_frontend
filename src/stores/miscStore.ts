import { create } from 'zustand';
import { MiscKeys } from '@common/keys';
import { PagesTypes } from '@common/enumTypes';
import { NavListPages } from '@common/enum';
import { LeaderBoardRes, NotificationCount, NotificationDetails } from '@common/types/apiDataTypes';

export type SnackbarType = {
    message: string;
    type: 'w' | 's' | 'e' | 'i';
};

export interface MiscStoreStates {
    [MiscKeys.PAGE]: PagesTypes;
    notification: SnackbarType | null;
    isFullscreen: boolean;
    appLoading: boolean;
    fetchNext: boolean;
    userImage: string | undefined;
    notificationCount: NotificationCount;
    userNotification: NotificationDetails | null;
    leaderBoard: LeaderBoardRes[] | null;
    wsMessage: unknown;
    searchValue: string;
    isSideBarOpen: boolean;
}

export interface MiscStoreActions {
    setPage: (page: PagesTypes) => void;
    setNotification: (msg: SnackbarType | null) => void;
    setIsFullscreen: (isFullscreen: boolean) => void;
    setAppLoading: (appLoading: boolean) => void;
    setFetchNext: (update: ((fetchNext: boolean) => boolean) | boolean) => void;
    setUserImage: (userImage: string | undefined) => void;
    setNotificationCount: (notificationCount: NotificationCount) => void;
    setUserNotification: (userNotification: NotificationDetails | undefined) => void;
    setLeaderBoard: (leaderBoard: LeaderBoardRes[] | undefined) => void;
    setWsMessage: (wsMessage: unknown) => void;
    setSearchValue: (searchValue: string) => void;
    setIsSideBarOpen: (isSideBarOpen: boolean) => void;
}

const miscStore = create<MiscStoreStates & MiscStoreActions>((set) => ({
    [MiscKeys.PAGE]: NavListPages.FEED,
    notification: null,
    isFullscreen: false,
    appLoading: true,
    fetchNext: false,
    userImage: undefined,
    notificationCount: { unread_count: 0 },
    userNotification: null,
    leaderBoard: null,
    searchValue: '',
    wsMessage: null,
    isSideBarOpen: false,
    setAppLoading: (appLoading) => set({ appLoading }),
    setIsFullscreen: (isFullscreen) => set({ isFullscreen }),
    setNotification: (notification) => set({ notification }),
    setPage: (page) => set({ [MiscKeys.PAGE]: page }),
    setFetchNext: (update: ((data: boolean) => boolean) | boolean) => {
        set((state) => {
            const newVal = typeof update === 'function' ? update(state.fetchNext) : update;
            return { fetchNext: newVal };
        });
    },
    setUserImage: (userImage) => set({ userImage }),
    setNotificationCount: (notificationCount) => set({ notificationCount }),
    setUserNotification: (userNotification) => set({ userNotification }),
    setLeaderBoard: (leaderBoard) => set({ leaderBoard }),
    setWsMessage: (wsMessage: unknown) => set({ wsMessage }),
    setSearchValue: (searchValue: string) => set({ searchValue }),
    setIsSideBarOpen: (isSideBarOpen: boolean) => set({ isSideBarOpen }),
}));

export default miscStore;
