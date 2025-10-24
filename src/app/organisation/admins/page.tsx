'use client';

import React, { memo, useCallback, useEffect, useState } from 'react';
import Card from '@components/Card/Card';
import {
    Accordion,
    Button,
    Checkbox,
    Popover,
    Skeleton,
    Spinner,
    Tooltip,
} from '@contentful/f36-components';
import { CloseIcon, DoneIcon, MoreVerticalIcon, PlusIcon } from '@contentful/f36-icons';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import { ApiResponse, Department, Team } from '@common/types/apiDataTypes';
import { EndPoints, Popups } from '@common/enum';
import styles from './Admins.module.scss';
import { AdminPayload, AdminPostPayload } from '@common/types/apiPayloadTypes';
import organisationStore from '@store/organisationStore';
import Notification from '@components/Notification';
import { useDebounce } from '@hooks/useDebounce';
import EmptyTransaction from '@components/EmptyTransaction/EmptyTransaction';
import ic_no_people from '@assets/ic-no-peoples.webp';
import popupStore from '@store/popupStore';
import { MiscKeys } from '@common/keys';

const Admins = () => {
    const setTotalAdmins = organisationStore((state) => state.setTotalAdmins);
    const searchValue = organisationStore((state) => state.searchValue);
    const fetchNext = organisationStore((state) => state.fetchNext);
    const setFetchNext = organisationStore((state) => state.setFetchNext);
    const setPopup = popupStore((state) => state.setPopup);

    const [admins, adminLoading, err, setAdmins, reFetch] = useApi<ApiResponse<AdminPayload>>({
        url: EndPoints.PEOPLE_ADMIN,
    });
    const [departmentsRes] = useApi<ApiResponse<Department>>({
        url: EndPoints.PEOPLE_DEPARTMENTS,
    });

    const [nextLoading, setNextLoading] = React.useState(false);
    const [loading, setLoading] = React.useState(false);
    const [popOver, setPopOver] = React.useState(-1);
    const [edit, setEdit] = React.useState({ popup: '' });
    const [formData, setFormData] = React.useState<AdminPostPayload>();

    const handlePopOverOpen = useCallback((index?: number) => {
        setPopOver(index ?? -1);
    }, []);
    const [accordionState, setAccordionState] = useState<{ [key: number]: boolean }>({
        0: true,
    });
    const handleOpenEmp = useCallback(
        (e: React.MouseEvent<HTMLParagraphElement>) => {
            const id = e.currentTarget.getAttribute('data-id');
            if (id) {
                setEdit({ popup: id });
            }
            const adminData = admins?.results?.find((admin) => admin.id === id);
            if (adminData) {
                setFormData(() => {
                    return {
                        ...adminData,
                        departments:
                            adminData?.departments?.map((department) => department.id) ?? [],
                        teams: adminData?.teams?.map((team) => team.id) ?? [],
                    };
                });
            }
        },
        [admins],
    );

    const fetchAdmins = useCallback(async () => {
        let page = 1;
        if (!searchValue) {
            page = (admins?.results?.length ?? 0) / 10 + 1;
            if (loading || !admins?.next || !Number.isInteger(page)) return;
            setNextLoading(true);
        }
        const [res] = await makeApiRequest<ApiResponse<AdminPayload>>({
            url: EndPoints.PEOPLE_ADMIN,
            requestConfig: {
                params: {
                    search: searchValue,
                    page: page,
                },
            },
        });
        if (res) {
            if (page > 1) {
                setAdmins((prv) => {
                    return {
                        ...prv,
                        ...res,
                        results: [...(prv?.results ?? []), ...res.results],
                    };
                });
            } else {
                setAdmins(res);
            }
        } else {
            Notification.error('Failed to fetch employees.');
        }
        setNextLoading(false);
        setLoading(false);
        setFetchNext(false);
    }, [searchValue, setFetchNext, admins?.results?.length, admins?.next, loading, setAdmins]);

    const handleCheckChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, checked } = e.currentTarget;
        setFormData((prev) => ({
            ...prev,
            [name]: checked,
        }));
    };

    const handleDepartmentChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const unique = (arr: string[] | undefined) => Array.from(new Set(arr));
            const { name, id: ids, checked } = e.target;
            const [depId, teamId] = ids.split('_');
            const depasTeams =
                departmentsRes?.results
                    ?.find((dep) => dep.id === depId)
                    ?.teams?.map((team) => team.id) ?? [];
            setFormData((prev) => {
                const newAccessList: Partial<AdminPostPayload> = {
                    teams: prev?.teams ? [...prev?.teams] : [],
                    departments: prev?.departments ? [...prev?.departments] : [],
                };
                if (checked) {
                    if (name === 'department') {
                        newAccessList.departments = [...(newAccessList?.departments ?? []), depId];
                        newAccessList.teams = newAccessList.teams?.filter(
                            (t) => !depasTeams.includes(t),
                        );
                    } else {
                        const isAllDepIncluded = depasTeams.every((t) =>
                            [...(newAccessList?.teams ?? []), teamId].includes(t),
                        );
                        if (isAllDepIncluded) {
                            newAccessList.departments = [
                                ...(newAccessList.departments ?? []),
                                depId,
                            ];
                            newAccessList.teams = newAccessList.teams?.filter(
                                (t) => !depasTeams.includes(t),
                            );
                        } else {
                            newAccessList.teams = [...(newAccessList.teams ?? []), teamId];
                        }
                    }
                } else {
                    if (name === 'department') {
                        newAccessList.departments = newAccessList.departments?.filter(
                            (d) => d !== depId,
                        );
                    } else {
                        const isTeamIdInTeams = newAccessList?.teams?.includes(teamId);
                        if (isTeamIdInTeams) {
                            newAccessList.teams = newAccessList.teams?.filter((t) => t !== teamId);
                        } else {
                            newAccessList.departments = newAccessList.departments?.filter(
                                (d) => d !== depId,
                            );
                            newAccessList.teams = [
                                ...(newAccessList?.teams ?? []),
                                ...depasTeams.filter((el) => el !== teamId),
                            ];
                        }
                    }
                }
                return {
                    ...prev,
                    teams: unique(newAccessList?.teams),
                    departments: unique(newAccessList?.departments),
                };
            });
        },
        [departmentsRes],
    );

    const handleExpand = (itemIndex: number) => {
        setAccordionState((state) => ({ ...state, [itemIndex]: true }));
    };

    const handleCollapse = (itemIndex: number) => {
        setAccordionState((state) => ({ ...state, [itemIndex]: false }));
    };

    const handleUpdate = async () => {
        setEdit({ popup: '' });
        const [res, err] = await makeApiRequest<AdminPayload>({
            method: 'PUT',
            url: EndPoints.PEOPLE_ADMIN,
            requestConfig: { data: formData },
        });

        if (res) {
            setAdmins((prev) => {
                const newAdmins: AdminPayload[] =
                    prev?.results?.map((admin) => {
                        if (admin.id === res.id) {
                            return res;
                        }
                        return admin;
                    }) ?? [];
                return {
                    ...prev,
                    results: newAdmins,
                } as ApiResponse<AdminPayload>;
            });
            setFormData({});
            Notification.success('Admin created successfully');
        } else {
            Notification.error('Failed to create admin');
        }
    };

    const count = useCallback(
        (departments: Department[] | undefined, teams: Team[] | undefined) => {
            const depa = departments?.map((department) => department.name);
            const tea = teams?.map((team) => team.name) ?? [];
            return depa?.concat(tea).join(', ');
        },
        [],
    );

    const AdminFor = useCallback(
        (departments: Department[] | undefined, teams: Team[] | undefined) => {
            if (departments && teams && departments?.length + teams?.length > 1) {
                const depart = departments?.map((department) => department?.name);
                const Team = teams?.map((team) => team?.name);
                const all = Team && depart?.concat(Team);
                return all?.slice(0, 1).join(', ') + ` +${all.length - 1}`;
            } else {
                const depart = departments?.map((department) => department?.name);
                const Team = teams?.map((team) => team?.name);
                return Team && depart?.concat(Team).join(', ');
            }
        },
        [],
    );

    const debouncedFetchAdmins = useDebounce(fetchAdmins, 300);

    const openPopupFunc = useCallback(
        (e: React.MouseEvent<HTMLButtonElement>) => {
            setPopup({ [MiscKeys.POPUP]: e.currentTarget.id });
        },
        [setPopup],
    );

    useEffect(() => {
        setTotalAdmins(admins?.count ?? 0);
    }, [admins?.count]);

    useEffect(() => {
        if (fetchNext && !searchValue) {
            void debouncedFetchAdmins();
        }
    }, [fetchNext, searchValue]);

    useEffect(() => {
        setFetchNext(false);
        setLoading(true);
        if (!searchValue) {
            reFetch();
        } else {
            void debouncedFetchAdmins();
        }
        setLoading(false);
    }, [searchValue, setFetchNext]);

    return (
        <>
            <Card className={styles.root}>
                {(loading || adminLoading) && <Skeleton.Row rowCount={20} columnCount={5} />}
                <header className={styles.rootHeader}>
                    <span>Name</span>
                    <span>Admin For</span>
                    <span>
                        Send <br /> Rewards
                    </span>
                    <span>
                        Manage <br /> budget
                    </span>
                    <span>
                        Manage <br /> People
                    </span>
                    <span>
                        View <br /> Analytics
                    </span>
                    <span>
                        Manage <br /> Catalogue
                    </span>
                    <span>Action</span>
                </header>
                <div className={styles.rootItems}>
                    {adminLoading || (loading && <Skeleton.Row rowCount={20} columnCount={5} />)}
                    {admins?.results?.length === 0 && (
                        <EmptyTransaction
                            text1={
                                searchValue
                                    ? `No admin found for this ${searchValue}`
                                    : 'No admins have been assigned yet.'
                            }
                            text2="Assign admins to help manage and oversee the system effectively."
                            img={ic_no_people}
                            button={
                                <Button
                                    id={Popups.ADMIN}
                                    onClick={openPopupFunc}
                                    startIcon={<PlusIcon />}
                                    variant={'primary'}
                                >
                                    Create Admin
                                </Button>
                            }
                        />
                    )}
                    {admins?.results?.map((emp, idx) =>
                        edit.popup === emp?.id ? (
                            <div key={emp?.id} className={styles.rootItem}>
                                <div className={styles.rootItemElement}>
                                    <span>{emp?.user_details?.name}</span>
                                </div>
                                <div className={styles.rootItemElement}>
                                    <Popover isOpen={true} onClose={handlePopOverOpen}>
                                        <Popover.Trigger>
                                            <div>
                                                {emp?.departments
                                                    ?.map((department) => department?.name)
                                                    .join(',') ?? 'N/A'}
                                            </div>
                                        </Popover.Trigger>
                                        <Popover.Content className={styles.rootItemElementPop}>
                                            <PopupContainer
                                                departmentsRes={departmentsRes}
                                                formData={formData}
                                                accordionState={accordionState}
                                                handleExpand={handleExpand}
                                                handleCollapse={handleCollapse}
                                                handleDepartmentChange={handleDepartmentChange}
                                            />
                                        </Popover.Content>
                                    </Popover>
                                </div>
                                <div className={styles.rootItemElement}>
                                    <Checkbox
                                        name="send_rewards"
                                        id="send_rewards"
                                        className={styles.rootItemElement}
                                        isChecked={formData?.send_rewards}
                                        onChange={handleCheckChange}
                                    />
                                </div>
                                <div className={styles.rootItemElement}>
                                    <Checkbox
                                        id="manage_budget"
                                        name="manage_budget"
                                        className={styles.rootItemElement}
                                        isChecked={formData?.manage_budget}
                                        onChange={handleCheckChange}
                                    />
                                </div>
                                <div className={styles.rootItemElement}>
                                    <Checkbox
                                        id="manage_people"
                                        name="manage_people"
                                        className={styles.rootItemElement}
                                        isChecked={formData?.manage_people}
                                        onChange={handleCheckChange}
                                    />
                                </div>
                                <div className={styles.rootItemElement}>
                                    <Checkbox
                                        id="view_analytics"
                                        name="view_analytics"
                                        className={styles.rootItemElement}
                                        isChecked={formData?.view_analytics}
                                        onChange={handleCheckChange}
                                    />
                                </div>
                                <div className={styles.rootItemElement}>
                                    <Checkbox
                                        id="manage_catalogue"
                                        name="manage_catalogue"
                                        className={styles.rootItemElement}
                                        isChecked={formData?.manage_catalogue}
                                        onChange={handleCheckChange}
                                    />
                                </div>
                                <span className={styles.rootItemElement}>
                                    <div className={styles.rootItemElementButtons}>
                                        <button onClick={() => setEdit({ popup: '' })}>
                                            <CloseIcon size="medium" variant="negative" />
                                        </button>
                                        <button
                                            className={styles.rootItemElementButtonsRight}
                                            onClick={handleUpdate}
                                        >
                                            <DoneIcon variant="white" />
                                        </button>
                                    </div>
                                </span>
                            </div>
                        ) : (
                            <div key={emp?.id} className={styles.rootItem}>
                                <div className={styles.rootItemElement}>
                                    <span>{emp?.user_details?.name}</span>
                                </div>
                                <div className={styles.rootItemElement}>
                                    <Tooltip
                                        placement={'bottom'}
                                        content={count(emp?.departments, emp?.teams)}
                                    >
                                        <span>{AdminFor(emp?.departments, emp?.teams)}</span>
                                    </Tooltip>
                                </div>
                                <div className={styles.rootItemElement}>
                                    {emp?.send_rewards ? <DoneIcon variant="positive" /> : '-'}
                                </div>
                                <div className={styles.rootItemElement}>
                                    {emp?.manage_budget ? <DoneIcon variant="positive" /> : '-'}
                                </div>
                                <div className={styles.rootItemElement}>
                                    {emp?.manage_people ? <DoneIcon variant="positive" /> : '-'}
                                </div>
                                <div className={styles.rootItemElement}>
                                    {emp?.view_analytics ? <DoneIcon variant="positive" /> : '-'}
                                </div>
                                <div className={styles.rootItemElement}>
                                    {emp?.manage_catalogue ? <DoneIcon variant="positive" /> : '-'}
                                </div>
                                <span className={styles.rootItemElement}>
                                    <Popover isOpen={popOver === idx} onClose={handlePopOverOpen}>
                                        <Popover.Trigger>
                                            <Button
                                                variant={'transparent'}
                                                onClick={() => handlePopOverOpen(idx)}
                                            >
                                                <MoreVerticalIcon variant={'secondary'} />
                                            </Button>
                                        </Popover.Trigger>
                                        <Popover.Content className={styles.rootItemElementPop}>
                                            <p onClick={handleOpenEmp} data-id={emp.id}>
                                                Edit Admin
                                            </p>
                                            <p data-id={emp.id}>Deactivate Admin</p>
                                        </Popover.Content>
                                    </Popover>
                                </span>
                            </div>
                        ),
                    )}
                </div>
            </Card>
            {nextLoading && (
                <div className={styles.rootLoading}>
                    <Spinner variant="primary" size={'large'} />
                </div>
            )}
        </>
    );
};

export default memo(Admins);

interface Props {
    departmentsRes: ApiResponse<Department> | undefined;
    formData: AdminPostPayload | undefined;
    accordionState: { [key: number]: boolean };
    handleExpand: (itemIndex: number) => void;
    handleCollapse: (itemIndex: number) => void;
    handleDepartmentChange: (e: React.ChangeEvent<HTMLInputElement>) => void; // ✅ Added proper type
}

const PopupContainer = ({
    departmentsRes,
    formData,
    accordionState,
    handleExpand,
    handleCollapse,
    handleDepartmentChange,
}: Props) => {
    return (
        <Card className={styles.rootDepas}>
            <Accordion className={styles.rootDepasAcco}>
                {departmentsRes?.results?.map((dep, idx) => {
                    const isIndeterminate = dep.teams?.some((team) =>
                        formData?.teams?.includes(team.id),
                    );
                    return (
                        <Accordion.Item
                            isExpanded={accordionState?.[idx] ?? false}
                            onExpand={() => handleExpand(idx)}
                            onCollapse={() => handleCollapse(idx)}
                            key={dep.id}
                            className={styles.rootDepasAccoItemHeading}
                            title={
                                <Checkbox
                                    className={styles.rootDepasAccoItemHeadingRight}
                                    isChecked={formData?.departments?.includes(dep.id)}
                                    name={'department'}
                                    isIndeterminate={isIndeterminate}
                                    id={dep.id}
                                    onChange={handleDepartmentChange}
                                >
                                    {dep.name}
                                </Checkbox>
                            }
                        >
                            <div className={styles.rootDepasAccoItemBody}>
                                {dep?.teams?.map((team) => {
                                    const isChecked =
                                        (!isIndeterminate &&
                                            formData?.departments?.includes(dep.id)) ||
                                        formData?.teams?.includes(team.id);
                                    return (
                                        <div
                                            key={team.id}
                                            className={styles.rootDepasAccoItemBodyItem}
                                        >
                                            <Checkbox
                                                id={`${dep.id}_${team.id}`}
                                                name={'teams'}
                                                className={styles.rootDepasAccoItemBodyItemElement}
                                                isChecked={isChecked}
                                                onChange={handleDepartmentChange}
                                            >
                                                {team.name}
                                            </Checkbox>
                                        </div>
                                    );
                                })}
                            </div>
                        </Accordion.Item>
                    );
                })}
            </Accordion>
        </Card>
    );
};
