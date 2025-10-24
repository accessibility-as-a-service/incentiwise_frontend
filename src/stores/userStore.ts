import { create } from 'zustand';
import { MeApiRes } from '@common/types/apiDataTypes';
import { UserRoles } from '@common/enum';

export interface UserStoreStates extends Partial<MeApiRes> {
    fetchNext: boolean;
}

export interface UserStoreActions {
    setUser: (stateValues: Partial<UserStoreStates>) => void;
    setFetchNext: (update: ((fetchNext: boolean) => boolean) | boolean) => void;
}

const userStore = create<UserStoreStates & UserStoreActions>((set) => ({
    user_role: UserRoles.EMPLOYEE,
    fetchNext: false,
    setFetchNext: (update: ((data: boolean) => boolean) | boolean) => {
        set((state) => {
            const newVal = typeof update === 'function' ? update(state.fetchNext) : update;
            return { fetchNext: newVal };
        });
    },
    setUser: (user) =>
        set((state) => ({
            ...state,
            ...user,
        })),
}));

export default userStore;
