'use client';

import React, { memo, useCallback, useEffect, useState } from 'react';
import { Accordion, Button, Popover, Skeleton, Spinner } from '@contentful/f36-components';
import { MoreVerticalIcon, PlusIcon, UsersIcon } from '@contentful/f36-icons';
import Card from '@components/Card/Card';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints, Popups } from '@common/enum';
import { ApiResponse, Department as DepartmentType } from '@common/types/apiDataTypes';
import popupStore from '../../../stores/popupStore';
import Star from '@assets/ic-3d-star.svg';
import organisationStore from '@store/organisationStore';
import styles from './Department.module.scss';
import Notification from '@components/Notification';
import { useDebounce } from '@hooks/useDebounce';
import EmptyTransaction from '@components/EmptyTransaction/EmptyTransaction';
import ic_no_people from '@assets/ic-no-peoples.webp';
import { MiscKeys } from '@common/keys';
import { jointNamesFromArray } from '@common/utils';
import UserName from '@components/UserName/UserName';

const Department = () => {
    const setPopup = popupStore((state) => state.setPopup);
    const setTotalDepartments = organisationStore((state) => state.setTotalDepartments);
    const fetchNext = organisationStore((state) => state.fetchNext);
    const setFetchNext = organisationStore((state) => state.setFetchNext);
    const filterValue = organisationStore((state) => state.filterValue);
    const searchValue = organisationStore((state) => state.searchValue);
    const addNewDepartment = organisationStore((state) => state.addNewDepartment);

    const [openPopup, setOpenPopup] = useState(false);
    const [departments, deptLoading, error, setDepartment, reFetch] = useApi<
        ApiResponse<DepartmentType>
    >({
        url: EndPoints.PEOPLE_DEPARTMENTS,
    });

    const [loading, setLoading] = useState(false);
    const [nextLoading, setNextLoading] = useState(false);
    const [accordionState, setAccordionState] = useState<{ [key: number]: boolean }>({
        0: true,
    });

    const handleExpand = (itemIndex: number) => () => {
        setAccordionState((state) => ({ ...state, [itemIndex]: true }));
    };

    const handleCollapse = (itemIndex: number) => () => {
        setAccordionState((state) => ({ ...state, [itemIndex]: false }));
    };

    const handleEditDepartment = useCallback(
        (e: React.MouseEvent<HTMLSpanElement>) => {
            const id = e.currentTarget.dataset.id;
            const depa = departments?.results?.find((dep) => dep.id === id);
            if (depa) setPopup({ popup: Popups.DEPARTMENT, data: depa });
        },
        [departments],
    );

    const fetchDepartment = useCallback(async () => {
        let page = 1;
        if (!searchValue && !filterValue) {
            const pageParam = departments?.next?.split('page=')[1];
            const pageNo = pageParam?.split('&')[0];
            page = Number(pageNo);
            if (loading || !departments?.next || !Number.isInteger(page)) return;
            setNextLoading(true);
        }
        const [res] = await makeApiRequest<ApiResponse<DepartmentType>>({
            url: EndPoints.PEOPLE_DEPARTMENTS,
            requestConfig: { params: { filter_by: filterValue, search: searchValue, page: page } },
        });

        if (res) {
            if (page > 1) {
                setDepartment((prv) => {
                    return {
                        ...prv,
                        ...res,
                        results: [...(prv?.results ?? []), ...res.results],
                    };
                });
            } else {
                setDepartment(res);
            }
        } else {
            Notification.error('Failed to fetch employees.');
        }
        setNextLoading(false);
        setFetchNext(false);
    }, [departments?.next, filterValue, loading, searchValue, setDepartment, setFetchNext]);

    const debouncedFetchDepartments = useDebounce(fetchDepartment, 300);

    const openPopupFunc = useCallback(
        (e: React.MouseEvent<HTMLButtonElement>) => {
            setPopup({ [MiscKeys.POPUP]: e.currentTarget.id });
        },
        [setPopup],
    );

    useEffect(() => {
        if (fetchNext && !searchValue && !filterValue) {
            void debouncedFetchDepartments();
        }
    }, [fetchNext, filterValue, searchValue]);

    useEffect(() => {
        setTotalDepartments(departments?.results?.length ?? 0);
    }, [departments, setTotalDepartments]);

    useEffect(() => {
        setFetchNext(false);
        setLoading(true);
        if (!searchValue) {
            reFetch();
        } else {
            void debouncedFetchDepartments();
        }
        setLoading(false);
    }, [searchValue, filterValue, setFetchNext]);

    // return <h1>NA</h1>;

    useEffect(() => {
        if (addNewDepartment) {
            setDepartment((prv) => {
                if (!prv) return;
                const result =
                    prv?.results?.map((depa) => {
                        if (depa?.id === addNewDepartment?.id) {
                            return addNewDepartment;
                        } else {
                            return depa;
                        }
                    }) ?? [];
                return {
                    ...prv,
                    results: result,
                };
            });
        }
    }, [addNewDepartment, setDepartment]);

    return (
        <div className={styles.container}>
            <Accordion className={styles.root}>
                {loading || (deptLoading && <Skeleton.Row rowCount={20} columnCount={5} />)}
                {departments?.results?.length === 0 && (
                    <EmptyTransaction
                        text1={
                            searchValue
                                ? `No department found matching "${searchValue}".`
                                : 'No department have been added yet.'
                        }
                        text2={
                            'Create departments to streamline team recognition and organizational structure'
                        }
                        img={ic_no_people}
                        button={
                            !searchValue && (
                                <Button
                                    id={Popups.DEPARTMENT}
                                    onClick={openPopupFunc}
                                    startIcon={<PlusIcon />}
                                    variant={'primary'}
                                >
                                    Create Department
                                </Button>
                            )
                        }
                    />
                )}
                {departments?.results?.map((dep, idx) => (
                    <Accordion.Item
                        isExpanded={accordionState?.[idx] ?? false}
                        onExpand={handleExpand(idx)}
                        onCollapse={handleCollapse(idx)}
                        key={dep.id}
                        className={styles.rootItemHeading}
                        title={
                            <div className={styles.rootItemHeadingRight}>
                                <div className={styles.rootItemHeadingRightTop}>
                                    <span>{dep.name}</span>
                                    <span>
                                        {dep?.teams?.length} Team{dep?.teams?.length > 1 ? 's' : ''}
                                    </span>
                                    <span>
                                        Lead by {/*{jointNamesFromArray(*/}
                                        {/*    dep?.department_leads?.map((el) => el.first_name),*/}
                                        {/*)}*/}
                                        {!dep?.department_leads?.length && 'N/A'}
                                        {dep?.department_leads?.length === 1 ? (
                                            <UserName
                                                name={dep?.department_leads?.[0]?.name}
                                                id={dep?.department_leads?.[0]?.id}
                                            />
                                        ) : (
                                            <>
                                                <UserName
                                                    name={dep?.department_leads?.[0]?.name}
                                                    id={dep?.department_leads?.[0]?.name}
                                                />
                                                <span>more</span>
                                            </>
                                        )}
                                    </span>
                                    <span>
                                        <UsersIcon variant={'muted'} />{' '}
                                        <text> {dep?.member_count}</text>
                                    </span>
                                    <span data-id={dep.id} onClick={handleEditDepartment}>
                                        <MoreVerticalIcon variant={'muted'} />
                                    </span>
                                </div>
                                {/*<OrgStats stats={dep?.stats} org={'department'} />*/}
                            </div>
                        }
                    >
                        <Card className={styles.rootItemBody}>
                            <header className={styles.containerHeader}>
                                <span>Team Name</span>
                                <span>Designations</span>
                                <span>People</span>
                                <span>Total points earned</span>
                            </header>
                            {dep?.teams?.map((team) => (
                                <div key={team.id} className={styles.rootItemBodyItem}>
                                    <div className={styles.rootItemBodyItemElement}>
                                        <span>{team.name}</span>
                                    </div>
                                    <span className={styles.rootItemBodyItemElement}>
                                        <span title={team?.job_titles?.join(', ')}>
                                            {jointNamesFromArray(team?.job_titles) || 'N/A'}
                                        </span>
                                    </span>
                                    <div className={styles.rootItemBodyItemElement}>
                                        <UsersIcon variant={'muted'} />
                                        <span>{team?.member_count}</span>
                                    </div>
                                    <span className={styles.rootItemBodyItemElement}>
                                        {/*<Image src={Star} alt={'Star'} />*/}
                                        <Star />
                                        <text>{team?.total_points ?? 0}</text>
                                    </span>
                                    <span className={styles.rootItemBodyItemElement}>
                                        <Popover isOpen={openPopup}>
                                            <Popover.Trigger>
                                                <div onClick={() => setOpenPopup(true)}>
                                                    <MoreVerticalIcon variant={'muted'} />
                                                </div>
                                            </Popover.Trigger>
                                            <Popover.Content>
                                                <div>Action</div>
                                            </Popover.Content>
                                        </Popover>
                                    </span>
                                </div>
                            ))}
                        </Card>
                    </Accordion.Item>
                ))}
            </Accordion>
            {nextLoading && (
                <div className={styles.rootLoading}>
                    <Spinner variant="primary" size={'large'} />
                </div>
            )}
        </div>
    );
};

export default memo(Department);
