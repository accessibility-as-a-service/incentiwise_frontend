import { create } from 'zustand';
import { Employee } from '@common/types/apiDataTypes';

export interface EmployeeStoreStates {
    employee: Employee | null;
    loading: boolean;
}

export interface EmployeeStoreActions {
    setEmployee: (employee: Employee | null) => void;
    setLoading: (loading: boolean) => void;
}

const employeeStore = create<EmployeeStoreStates & EmployeeStoreActions>((set) => ({
    employee: null,
    loading: true,

    setEmployee: (employee) => set({ employee }),
    setLoading: (loading) => set({ loading }),
}));

export default employeeStore;
