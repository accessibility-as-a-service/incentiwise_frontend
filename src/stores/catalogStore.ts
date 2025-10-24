import { create } from 'zustand';
import { FilterDataType, PlaceOrder, PlaceOrderData } from '@common/types/apiDataTypes';
import { PlaceOrderPayload } from '@common/types/apiPayloadTypes';

export interface CatalogStoreStates {
    searchValue: string;
    filterValue: FilterDataType | undefined;
    fetchNext: boolean;
    placeOrderData: PlaceOrderPayload | undefined;
}

export interface CatalogStoreActions {
    setSearchValue: (searchValue: string) => void;
    setFilterValue: (
        update: FilterDataType | ((prev: FilterDataType | undefined) => FilterDataType | undefined),
    ) => void;
    setFetchNext: (update: ((fetchNext: boolean) => boolean) | boolean) => void;
    setPlaceOrderData: (placeOrderData: PlaceOrderPayload | undefined) => void;
}

const employeeStore = create<CatalogStoreStates & CatalogStoreActions>((set) => ({
    searchValue: '',
    filterValue: undefined,
    fetchNext: false,
    placeOrderData: undefined,
    setFetchNext: (update: ((data: boolean) => boolean) | boolean) => {
        set((state) => {
            const newVal = typeof update === 'function' ? update(state.fetchNext) : update;
            return { fetchNext: newVal };
        });
    },
    setFilterValue: (update) =>
        set((state) => ({
            filterValue: typeof update === 'function' ? update(state.filterValue) : update,
        })),
    setSearchValue: (searchValue: string) => set({ searchValue }),
    setPlaceOrderData: (placeOrderData: PlaceOrderPayload | undefined) => set({ placeOrderData }),
}));

export default employeeStore;
