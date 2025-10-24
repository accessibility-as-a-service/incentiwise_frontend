import React, { memo, MouseEvent, useCallback, useMemo, useState } from 'react';
import SearchBar from '@components/SearchBar/SearchBar';
import { Button, Modal } from '@contentful/f36-components';
import { PlusIcon } from '@contentful/f36-icons';
import { EndPoints, Pages, Popups } from '@common/enum';
import AddMemberPopup from './AddMemberPopup/AddMemberPopup';
import AddRolesPopup from './AddRolesPopup/AddRolesPopup';
import AddTeamPopup from './AddTeamPopup/AddTeamPopup';
import AddDepartmentPopup from './AddDepartmentPopup/AddDepartmentPopup';
import AddLevelPopup from './AddLevelPopup/AddLevelPopup';
import ImportCsvPopup from './ImportCSVPopup/ImportCSVPopup';
import { usePathname } from 'next/navigation';
import styles from './PeopleHeader.module.scss';
import popupStore from '@store/popupStore';
import organisationStore from '@store/organisationStore';
import AddAdminPopup from './AddAdminPopup/AddAdminPopup';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { ApiResponse, Department, Team } from '@common/types/apiDataTypes';
import { Multiselect } from '@contentful/f36-multiselect';
import { selectedOptions } from '@common/utils';
import Loader from '@components/Loader/Loader';
import { useDebounce } from '@hooks/useDebounce';

const PeopleHeader: React.FC = () => {
    const tab = usePathname();
    const pathName = usePathname();
    const popup = popupStore((state) => state.popup);
    const setPopup = popupStore((state) => state.setPopup);
    const orgStore = organisationStore((state) => state);
    const setFilterValue = organisationStore((state) => state.setFilterValue);
    const setSearchValue = organisationStore((state) => state.setSearchValue);
    const searchValue = organisationStore((state) => state.searchValue);
    const filterValue = organisationStore((state) => state.filterValue);
    const [loading, setLoading] = useState(false);
    const [filterItems, setFilterItems] = useState<ApiResponse<Team | Department>>();

    const closePopup = useCallback(() => {
        setPopup({ popup: null });
    }, [setPopup]);

    const openPopup = useCallback(
        (e: React.MouseEvent<HTMLButtonElement>) => {
            const popup = e.currentTarget.id;
            if (popup) setPopup({ popup });
        },
        [setPopup],
    );

    const headerName = useMemo(() => {
        if (pathName.includes(Pages.ORGANISATION_PEOPLE)) {
            return `Showing ${orgStore.totalEmployees} entries`;
        } else if (pathName.includes(Pages.ORGANISATION_TEAMS)) {
            return `${orgStore.totalTeams} Teams`;
        } else if (pathName.includes(Pages.ORGANISATION_DEPARTMENTS)) {
            return `Showing ${orgStore.totalDepartments} entries`;
        } else if (pathName.includes(Pages.ORGANISATION_ADMINS)) {
            return `Showing ${orgStore.totalAdmins} entries`;
        } else if (pathName.includes(Pages.ORGANISATION_IMPORTS)) {
            return `${orgStore.totalImports} imports`;
        } else if (pathName.includes(Pages.ORGANISATION_ADMINS)) {
            return `Showing ${orgStore.totalAdmins} admins`;
        }
    }, [pathName, orgStore]);

    const handleSearch = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const value = e.target.value;
            setSearchValue(value);
        },
        [setSearchValue],
    );

    const fetchData = useCallback(async (value: string, name: string) => {
        setLoading(true);
        const url = name === 'team' ? EndPoints.PEOPLE_TEAMS : EndPoints.PEOPLE_DEPARTMENTS;
        const [res] = await makeApiRequest<ApiResponse<Team | Department>>({
            url: url,
            requestConfig: {
                params: {
                    search: value,
                },
            },
        });
        if (res) {
            setFilterItems(res);
        }
        setLoading(false);
    }, []);

    const debouncedFunc = useDebounce(fetchData, 500);

    const handleSelectSearch = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target;
        void debouncedFunc(value, name);
    }, []);

    const handleSelectItem = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { checked, value } = event.target;
        setFilterValue(value);
    };

    const handleSelectClick = useCallback(
        (e: React.MouseEvent<HTMLDivElement | MouseEvent>, name: string) => {
            if (!filterItems) void fetchData('', name);
        },
        [filterItems],
    );

    // useEffect(() => {
    //     void fetchData('', 'team');
    // }, []);

    return (
        <>
            <header className={styles.header}>
                <span>{headerName}</span>
                <div className={styles.headerRight}>
                    <SearchBar value={searchValue} onChange={handleSearch} />

                    {Pages.ORGANISATION_PEOPLE === tab && (
                        // <Select ref={ref} className={styles.headerSelect} onChange={handleOnChange}>
                        //     <Select.Option value="">All Teams</Select.Option>
                        //     {teams?.results?.map((team) => (
                        //         <Select.Option key={team?.id} id={team?.id} value={team?.id}>
                        //             {team?.name}
                        //         </Select.Option>
                        //     ))}
                        // </Select>
                        // <SearchWithSelect<Team>
                        //     url={EndPoints.PEOPLE_TEAMS}
                        //     onChange={handleOnChange}
                        //     selectName={'Team'}
                        // />
                        <div
                            onClick={(e) => handleSelectClick(e, 'team')}
                            className={styles.headerRightSelect}
                        >
                            <Multiselect
                                currentSelection={selectedOptions<Team | Department>(
                                    filterItems?.results ?? [],
                                    [filterValue],
                                )}
                                searchProps={{
                                    searchPlaceholder: 'search team',
                                    onSearchValueChange: handleSelectSearch,
                                    searchInputName: 'team',
                                }}
                                popoverProps={{ isFullWidth: true }}
                                isLoading={loading}
                                placeholder={`Select team`}
                            >
                                <Multiselect.Option
                                    itemId={''}
                                    value={''}
                                    label={'All teams'}
                                    onSelectItem={handleSelectItem}
                                    isChecked={filterValue === ''}
                                />
                                {filterItems?.results?.map((team) => (
                                    <Multiselect.Option
                                        key={team.id}
                                        itemId={team.name}
                                        value={team.id}
                                        label={team.name}
                                        onSelectItem={handleSelectItem}
                                        isChecked={filterValue === team?.id}
                                    />
                                ))}
                                {loading && <Loader />}
                            </Multiselect>
                        </div>
                    )}
                    {Pages.ORGANISATION_TEAMS === tab && (
                        // <Select className={styles.headerSelect} onChange={handleOnChange}>
                        //     <Select.Option value=""> All Departments</Select.Option>
                        //     {departments?.results.map((department) => (
                        //         <Select.Option
                        //             key={department?.id}
                        //             id={department?.id}
                        //             value={department?.id}
                        //         >
                        //             {department?.name}
                        //         </Select.Option>
                        //     ))}
                        // </Select>
                        // <SearchWithSelect<Department>
                        //     url={EndPoints.PEOPLE_DEPARTMENTS}
                        //     onChange={handleOnChange}
                        //     selectName={'Department'}
                        // />
                        <div
                            onClick={(e) => handleSelectClick(e, 'department')}
                            className={styles.headerRightSelect}
                        >
                            <Multiselect
                                currentSelection={selectedOptions<Team | Department>(
                                    filterItems?.results ?? [],
                                    [filterValue],
                                )}
                                searchProps={{
                                    searchPlaceholder: 'search department',
                                    onSearchValueChange: handleSelectSearch,
                                    searchInputName: 'department',
                                }}
                                popoverProps={{ isFullWidth: true }}
                                isLoading={loading}
                                placeholder={`Select department`}
                            >
                                <Multiselect.Option
                                    itemId={''}
                                    value={''}
                                    label={'All department'}
                                    onSelectItem={handleSelectItem}
                                    isChecked={filterValue === ''}
                                />
                                {filterItems?.results?.map((depa) => (
                                    <Multiselect.Option
                                        key={depa.id}
                                        itemId={depa.name}
                                        value={depa.id}
                                        label={depa.name}
                                        onSelectItem={handleSelectItem}
                                        isChecked={filterValue === depa?.id}
                                    />
                                ))}
                                {loading && <Loader />}
                            </Multiselect>
                        </div>
                    )}
                    {Pages.ORGANISATION_TEAMS === tab && (
                        <Button onClick={openPopup} id={Popups.TEAMS} startIcon={<PlusIcon />}>
                            Add Team
                        </Button>
                    )}
                    {(Pages.ORGANISATION_PEOPLE === tab || Pages.ORGANISATION_TEAMS === tab) && (
                        <Button onClick={openPopup} id={Popups.MEMBERS} startIcon={<PlusIcon />}>
                            Add Member
                        </Button>
                    )}
                    {Pages.ORGANISATION_DEPARTMENTS === tab && (
                        <Button onClick={openPopup} id={Popups.DEPARTMENT} startIcon={<PlusIcon />}>
                            Add Department
                        </Button>
                    )}
                    {Pages.ORGANISATION_ADMINS === tab && (
                        <Button onClick={openPopup} id={Popups.ADMIN} startIcon={<PlusIcon />}>
                            Add Admin
                        </Button>
                    )}
                    {/*{Pages === tab && (*/}
                    {/*    <>*/}
                    {/*        <Button onClick={openPopup} id={PeoplePopups.LEVEL} startIcon={<PlusIcon />}>*/}
                    {/*            Add Level*/}
                    {/*        </Button>*/}
                    {/*        <Button onClick={openPopup} id={PeoplePopups.ROLES} startIcon={<PlusIcon />}>*/}
                    {/*            Add Roles*/}
                    {/*        </Button>*/}
                    {/*    </>*/}
                    {/*)}*/}
                    <Button onClick={openPopup} id={Popups.IMPORT_CSV}>
                        Import .CSV
                    </Button>
                </div>
            </header>
            <Modal size={'636px'} isShown={Boolean(popup)} onClose={closePopup}>
                {popup === Popups.MEMBERS ? (
                    <AddMemberPopup closePopup={closePopup} />
                ) : popup === Popups.ROLES ? (
                    <AddRolesPopup closePopup={closePopup} />
                ) : popup === Popups.TEAMS ? (
                    <AddTeamPopup closePopup={closePopup} />
                ) : popup === Popups.DEPARTMENT ? (
                    <AddDepartmentPopup closePopup={closePopup} />
                ) : popup === Popups.LEVEL ? (
                    <AddLevelPopup closePopup={closePopup} />
                ) : popup === Popups.IMPORT_CSV ? (
                    <ImportCsvPopup closePopup={closePopup} />
                ) : popup === Popups.ADMIN ? (
                    <AddAdminPopup closePopup={closePopup} />
                ) : null}
            </Modal>
        </>
    );
};

export default memo(PeopleHeader);
