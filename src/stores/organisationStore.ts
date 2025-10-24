import { create } from 'zustand';
import { Department, Employee, Team } from '@common/types/apiDataTypes';

export interface OrganisationStoreStates {
    totalEmployees: number;
    totalTeams: number;
    totalDepartments: number;
    totalAdmins: number;
    totalImports: number;
    searchValue: string;
    filterValue: string;
    fetchNext: boolean;
    addNew: Employee | null;
    addNewTeam: Team | null;
    addNewDepartment: Department | null;
}

export interface OrganisationStoreActions {
    setTotalEmployees: (totalEmployees: number) => void;
    setTotalTeams: (totalTeams: number) => void;
    setTotalDepartments: (totalDepartments: number) => void;
    setTotalAdmins: (totalAdmins: number) => void;
    setTotalImports: (totalImports: number) => void;
    setSearchValue: (searchValue: string) => void;
    setFilterValue: (filterValue: string) => void;
    setResetFilterValue: () => void;
    setFetchNext: (update: ((fetchNext: boolean) => boolean) | boolean) => void;
    setAddNew: (addNew: Employee | null) => void;
    setAddNewTeam: (addNew: Team | null) => void;
    setAddNewDepartment: (addNewDepartment: Department | null) => void;
}

const organisationStore = create<OrganisationStoreStates & OrganisationStoreActions>((set) => ({
    totalEmployees: 0,
    totalTeams: 0,
    totalDepartments: 0,
    totalAdmins: 0,
    totalImports: 0,
    searchValue: '',
    filterValue: '',
    fetchNext: false,
    addNew: null,
    addNewTeam: null,
    addNewDepartment: null,

    setAddNew: (addNew: Employee | null) => set({ addNew }),
    setAddNewTeam: (addNewTeam: Team | null) => set({ addNewTeam }),
    setAddNewDepartment: (addNewDepartment: Department | null) => set({ addNewDepartment }),
    setFetchNext: (update: ((data: boolean) => boolean) | boolean) => {
        set((state) => {
            const newVal = typeof update === 'function' ? update(state.fetchNext) : update;
            return { fetchNext: newVal };
        });
    },
    setTotalEmployees: (totalEmployees) => set({ totalEmployees }),
    setTotalTeams: (totalTeams) => set({ totalTeams }),
    setTotalDepartments: (totalDepartments) => set({ totalDepartments }),
    setTotalAdmins: (totalAdmins) => set({ totalAdmins }),
    setTotalImports: (totalImports) => set({ totalImports }),
    setSearchValue: (searchValue: string) => set({ searchValue }),
    setFilterValue: (filterValue: string) => set({ filterValue }),
    setResetFilterValue: () => set({ filterValue: '', searchValue: '' }),
}));

export default organisationStore;
