import { create } from 'zustand';
import { MiscKeys } from '@common/keys';
import { PeoplePopupsTypes } from '@common/enumTypes';

export interface PopupStoreStates {
    [MiscKeys.POPUP]: PeoplePopupsTypes | null;
    [MiscKeys.DATA]: unknown;
}

export interface PopupStoreActions {
    setPopup: (data: Partial<PopupStoreStates>) => void;
}

const popupStore = create<PopupStoreStates & PopupStoreActions>((set) => ({
    [MiscKeys.POPUP]: null,
    [MiscKeys.DATA]: null,

    setPopup: (players) =>
        set((state) => ({
            ...state,
            ...players,
        })),
}));

export default popupStore;
