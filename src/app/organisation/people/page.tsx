'use client';

import React, { memo, useCallback, useEffect, useState } from 'react';
import Card from '@components/Card/Card';
import { Button, Modal, Popover, Skeleton, Spinner, Tooltip } from '@contentful/f36-components';
import { MoreVerticalIcon, PlusIcon } from '@contentful/f36-icons';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints, Popups } from '@common/enum';
import organisationStore from '@store/organisationStore';
import { useRouter } from 'next/navigation';
import { ApiResponse, Employee } from '@common/types/apiDataTypes';
import styles from './PeopleMembers.module.scss';
import Star from '@assets//ic-3d-star.svg';
import Notification from '@components/Notification';
import { useDebounce } from '@hooks/useDebounce';
import AddMemberPopup from '../PeopleHeader/AddMemberPopup/AddMemberPopup';
import EmptyTransaction from '@components/EmptyTransaction/EmptyTransaction';
import ic_no_people from '@assets/ic-no-peoples.webp';
import { MiscKeys } from '@common/keys';
import popupStore from '@store/popupStore';
import UserName from '@components/UserName/UserName';

interface departments_list {
    id: string;
    name: string;
    description: string;
}

interface designations_list {
    id: string;
    created_at: string;
    department: string;
    description: string;
    is_active: boolean;
    modified_by: string;
    name: string;
}

interface teams_list {
    name: string;
    description: string;
    department: string;
    department_name: string;
    organization: string;
    created_at: string;
    modified_at: string;
    members: Array<{
        id: string;
        email: string;
        first_name: string;
        last_name: string;
    }>;
}

const Page = () => {
    const router = useRouter();

    const filterValue = organisationStore((state) => state.filterValue);
    const searchValue = organisationStore((state) => state.searchValue);
    const setTotalEmployees = organisationStore((state) => state.setTotalEmployees);
    const fetchNext = organisationStore((state) => state.fetchNext);
    const addNew = organisationStore((state) => state.addNew);
    const setFetchNext = organisationStore((state) => state.setFetchNext);
    const setPopup = popupStore((state) => state.setPopup);

    const [loading, setLoading] = useState(false);
    const [popOver, setPopOver] = React.useState(-1);
    const [isEditEmp, setIsEditEmp] = React.useState(false);
    const [formData, setFormData] = React.useState<Employee>();
    const [nextLoading, setNextLoading] = React.useState(false);
    const closePopup = useCallback(() => {
        setIsEditEmp(false);
    }, []);

    const [employees, empLoading, _, setEmployees, reFetch] = useApi<ApiResponse<Employee>>({
        url: EndPoints.PEOPLE_EMPLOYEES,
    });

    const teams = useCallback((teamList: teams_list[]) => {
        if (teamList?.length > 1) {
            const topTeams = teamList
                .map((el) => el.name)
                .slice(0, 1)
                .join(', ');
            const count = teamList?.length - 1;
            return `${topTeams}, +${count}`;
        }
        return teamList?.map((el) => el.name).join(', ') || 'N/A';
    }, []);

    const departments = useCallback((departmentList: departments_list[]) => {
        if (departmentList?.length > 1) {
            const topDepartment = departmentList
                .map((el) => el.name)
                .slice(0, 1)
                .join(', ');
            const count = departmentList?.length - 1;
            return `${topDepartment}, +${count}`;
        }
        return departmentList?.map((el) => el.name).join(', ') || 'N/A';
    }, []);

    const desig = useCallback((desigList: designations_list[]) => {
        if (desigList?.length > 1) {
            const topDes = desigList
                .map((el) => el.name)
                .slice(0, 1)
                .join(', ');
            const count = desigList?.length - 1;
            return `${topDes}, +${count}`;
        }
        return desigList?.map((el) => el.name).join(', ') || 'N/A';
    }, []);

    const handlePopOverOpen = useCallback((index?: number) => {
        setPopOver(index ?? -1);
    }, []);

    const handleOpenEmp = useCallback(
        (e: React.MouseEvent<HTMLParagraphElement>) => {
            const id = e.currentTarget.getAttribute('data-id');
            router.push(`/organisation/people/${id}/user-overview`);
        },
        [router],
    );

    const deleteEmployee = useCallback(
        async (e: React.MouseEvent<HTMLParagraphElement>) => {
            e.stopPropagation();
            const id = e.currentTarget.getAttribute('data-id');
            await makeApiRequest({
                method: 'DELETE',
                url: EndPoints.PEOPLE_EMPLOYEES,
                requestConfig: { params: { id } },
            });
            setEmployees(
                (prev) => prev && { ...prev, results: prev.results?.filter((el) => el.id !== id) },
            );
        },
        [setEmployees],
    );

    const fetchEmployees = useCallback(
        async (isValues = false) => {
            let page = 1;
            if (!isValues) {
                page = (employees?.results?.length ?? 0) / 10 + 1;
                if (loading || !employees?.next || !Number.isInteger(page)) return;
                setNextLoading(true);
            }

            const [res] = await makeApiRequest<ApiResponse<Employee>>({
                url: EndPoints.PEOPLE_EMPLOYEES,
                requestConfig: {
                    params: {
                        team: filterValue,
                        search: searchValue,
                        page: page,
                    },
                },
            });
            if (res) {
                if (page > 1) {
                    setEmployees((prv) => {
                        return {
                            ...prv,
                            ...res,
                            results: [...(prv?.results ?? []), ...res.results],
                        };
                    });
                } else {
                    setEmployees(res);
                }
            } else {
                Notification.error('Failed to fetch employees.');
            }
            setNextLoading(false);
            setLoading(false);
            setFetchNext(false);
        },
        [
            loading,
            employees?.next,
            employees?.results?.length,
            filterValue,
            searchValue,
            setFetchNext,
            setEmployees,
        ],
    );

    const openPopupFunc = useCallback(
        (e: React.MouseEvent<HTMLButtonElement>) => {
            setPopup({ [MiscKeys.POPUP]: e.currentTarget.id });
        },
        [setPopup],
    );

    useEffect(() => {
        setTotalEmployees(employees?.results?.length ?? 0);
    }, [employees, setTotalEmployees]);

    const debouncedFetchEmployees = useDebounce(fetchEmployees, 1000);

    useEffect(() => {
        if (fetchNext) {
            void fetchEmployees();
        }
    }, [fetchEmployees, fetchNext, filterValue, searchValue]);

    useEffect(() => {
        setLoading(true);
        if (!searchValue && !filterValue) {
            reFetch();
        } else {
            void debouncedFetchEmployees(true);
        }
        setLoading(false);
    }, [searchValue, filterValue, setFetchNext]);

    useEffect(() => {
        if (addNew) {
            setEmployees((prv) => {
                if (!prv) return;
                const result =
                    prv?.results?.map((emp) => {
                        if (emp?.id === addNew?.id) {
                            return addNew;
                        } else {
                            return emp;
                        }
                    }) ?? [];
                return {
                    ...prv,
                    results: result,
                };
            });
        }
    }, [addNew, setEmployees]);

    return (
        <>
            <Card className={styles.root}>
                <header className={styles.rootHeader}>
                    <span>Name</span>
                    <span>Designation(s)</span>
                    <span>Department(s)</span>
                    <span>Team(s)</span>
                    <span>Earned points</span>
                </header>
                <div className={styles.rootItems}>
                    {(loading || empLoading) && <Skeleton.Row rowCount={20} columnCount={5} />}
                    {employees?.results?.length === 0 && (
                        <EmptyTransaction
                            text1={
                                searchValue
                                    ? `No employees found matching "${searchValue}".`
                                    : 'No employees have been created yet.'
                            }
                            text2="Add employees to organize and manage your system effectively."
                            img={ic_no_people}
                            button={
                                !searchValue && (
                                    <Button
                                        id={Popups.MEMBERS}
                                        onClick={openPopupFunc}
                                        startIcon={<PlusIcon />}
                                        variant={'primary'}
                                    >
                                        Create Member
                                    </Button>
                                )
                            }
                        />
                    )}
                    {employees?.results?.map((emp, idx) => (
                        <div
                            data-id={emp.id}
                            onClick={handleOpenEmp}
                            key={emp?.id}
                            className={styles.rootItem}
                        >
                            {/*<div className={styles.rootItemElement}>*/}
                            {/*    <span>*/}
                            {/*        {emp.first_name} {emp.last_name}*/}
                            {/*    </span>*/}
                            {/*    <span>{emp.email}</span>*/}
                            {/*</div>*/}
                            <UserName
                                name={`${emp?.first_name} ${emp?.last_name}`}
                                email={emp?.email}
                                image={emp?.profile_image}
                                id={emp?.id}
                                isImage={true}
                            />
                            <span className={styles.rootItemElement}>
                                <Tooltip
                                    placement={'bottom'}
                                    content={emp?.job_titles_list?.map((el) => el.name).join(', ')}
                                >
                                    <span>{desig(emp?.job_titles_list) ?? 'N/A'}</span>
                                </Tooltip>
                            </span>
                            <span className={styles.rootItemElement}>
                                <Tooltip
                                    placement={'bottom'}
                                    content={emp?.departments_list?.map((el) => el.name).join(', ')}
                                >
                                    <span>{departments(emp?.departments_list) ?? 'N/A'}</span>
                                </Tooltip>
                            </span>
                            <span className={styles.rootItemElement}>
                                <Tooltip
                                    placement={'bottom'}
                                    content={emp?.teams_list?.map((el) => el.name).join(', ')}
                                >
                                    <span>{teams(emp?.teams_list) ?? 'N/A'}</span>
                                </Tooltip>
                            </span>

                            <span className={styles.rootItemElement}>
                                <Star /> <text>{emp?.total_points}</text>
                            </span>
                            <span className={styles.rootItemElement}>
                                <Popover isOpen={popOver === idx} onClose={handlePopOverOpen}>
                                    <Popover.Trigger>
                                        <Button
                                            variant={'transparent'}
                                            onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                                                e.stopPropagation(); // Prevents triggering handleOpenEmp
                                                handlePopOverOpen?.(idx);
                                            }}
                                        >
                                            <MoreVerticalIcon variant={'secondary'} />
                                        </Button>
                                    </Popover.Trigger>
                                    <Popover.Content className={styles.rootItemElementPop}>
                                        <p
                                            onClick={(
                                                e: React.MouseEvent<HTMLParagraphElement>,
                                            ) => {
                                                e.stopPropagation();
                                                setIsEditEmp(true);
                                                setFormData(emp);
                                            }}
                                            data-id={emp.id}
                                        >
                                            Edit Member
                                        </p>
                                        <p onClick={deleteEmployee} data-id={emp.id}>
                                            Deactivate Member
                                        </p>
                                    </Popover.Content>
                                </Popover>
                            </span>
                        </div>
                    ))}
                    {nextLoading && (
                        <div className={styles.rootItemLoading}>
                            <Spinner variant="primary" size={'large'} />
                        </div>
                    )}
                </div>
            </Card>
            <Modal size={'636px'} isShown={isEditEmp} onClose={closePopup}>
                <AddMemberPopup isEditEmp={true} data={formData} closePopup={closePopup} />
            </Modal>
        </>
    );
};

export default memo(Page);
