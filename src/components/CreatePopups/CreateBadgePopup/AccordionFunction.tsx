import {
    ApiResponse,
    Badge,
    BadgeDetail,
    DepartmentResponse,
    Employee,
} from '@common/types/apiDataTypes';
import React, { useCallback, useEffect, useRef } from 'react';
import { BadgePayload } from '@common/types/apiPayloadTypes';
import useInfinityScrolling from '@hooks/infiniteScrolling';
import styles from '@components/CreatePopups/CreateBadgePopup/CreateBadgePopup.module.scss';
import { Accordion, Checkbox, Spinner } from '@contentful/f36-components';
import Loader from '@components/Loader/Loader';
import cx from 'classnames';

interface AccrodionFunction {
    setSendAll?: (value: boolean) => void;
    sendAll?: boolean;
    receiverDepartments?: DepartmentResponse | undefined;
    senderDepartments?: DepartmentResponse | undefined;
    accordionState?: { [key: string]: boolean };
    handleExpand: (id: string, value?: string, listName?: string, unlisted?: boolean) => () => void;
    handleCollapse: (id: string, listName?: string) => () => void;
    handleDepartmentChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    members: { [accList: string]: { [key: string]: ApiResponse<Employee> } };
    teamMembersLoading: { [accList: string]: { [key: string]: 'first' | 'next' | '' } };
    membersLoading: { [key: string]: boolean | undefined };
    list: string;
    setReceiveAll?: (value: boolean) => void;
    receiveAll?: boolean;
    accordionStateReceiver?: {
        [key: string]: boolean;
    };
    formData: Partial<BadgePayload>;
    depaLoading: boolean;
    setFormData: React.Dispatch<React.SetStateAction<Partial<BadgePayload>>>;
    badgeDetail: BadgeDetail | Badge | null;
    patchFormData: Partial<BadgePayload>;
    employees: { [key: string]: ApiResponse<Employee> | null } | undefined;
    getMembers: (id: string, searchVal?: string, accList?: string) => void;
    fetchNext: boolean;
    setFetchNext: (val: boolean) => void;
}

export const AccordionFunction = ({
    sendAll,
    setSendAll,
    senderDepartments,
    receiverDepartments,
    accordionState,
    handleExpand,
    handleCollapse,
    handleDepartmentChange,
    members,
    teamMembersLoading,
    membersLoading,
    list,
    setReceiveAll,
    receiveAll,
    accordionStateReceiver,
    formData,
    depaLoading,
    setFormData,
    badgeDetail,
    patchFormData,
    employees,
    getMembers,
    fetchNext,
    setFetchNext,
}: AccrodionFunction) => {
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    useInfinityScrolling({ scrollContainerRef, fetchNext, setFetchNext });

    const currentAccessList =
        list === 'sender' ? formData?.sender_access_list : formData?.receiver_access_list;

    //     // If there are no search results, return empty array
    //     if (!employees?.results) return [];
    const allChecked = list === 'sender' ? sendAll : receiveAll;
    const setAllChecked = list === 'sender' ? setSendAll : setReceiveAll;

    const currentAccordionState = list === 'sender' ? accordionState : accordionStateReceiver;
    const departments = list === 'sender' ? senderDepartments : receiverDepartments;
    const empAccess = list === 'sender' ? 'send_badges_access' : 'receive_badges_access';
    const removeAccList =
        list === 'sender' ? 'remove_sender_access_list' : 'remove_receiver_access_list';
    const accList = list === 'sender' ? 'sender_access_list' : 'receiver_access_list';

    // const filteredEmployees = React.useMemo(() => {
    //
    //     // The key issue is here - membersLoading[list] isn't reliably
    //     // indicating which list is being searched
    //     // Instead, let's check if the current list matches where the departments are being shown
    //
    //     if (list === 'sender' && senderDepartmentsData) {
    //         // If we're in sender list and senderDepartmentsData has been set by a search
    //         return employees.results;
    //     } else if (list === 'receiver' && receiverDepartmentsData) {
    //         // If we're in receiver list and receiverDepartmentsData has been set by a search
    //         return employees.results;
    //     }
    //
    //     // Otherwise return empty array
    //     return [];
    // }, [employees?.results, list, senderDepartmentsData, receiverDepartmentsData]);

    const handleCheckedAll = useCallback(() => {
        let checked;
        if (setAllChecked) {
            checked = !allChecked;
            setAllChecked(!allChecked);
        }

        if (!!checked) {
            setFormData((prv) => {
                return {
                    ...prv,
                    [accList]: {
                        teams: [],
                        users: [],
                        departments: departments?.results?.map((dept) => dept?.id),
                    },
                };
            });
        } else {
            setFormData((prv) => {
                return {
                    ...prv,
                    [accList]: {
                        teams: [],
                        users: [],
                        departments: [],
                    },
                };
            });
        }
        // currentAccessList?.departments = {
        //     deparments: departments?.results?.map((dept) => dept?.id),
        // };
    }, [accList, allChecked, departments?.results, setAllChecked, setFormData]);

    useEffect(() => {
        if (departments?.results.length === 0) {
            void getMembers('', '', list);
        }
    }, [departments?.results.length, list]);

    useEffect(() => {
        if (fetchNext) {
            void getMembers('', '', list);
        }
    }, [fetchNext, list]);

    return (
        <div ref={scrollContainerRef} className={styles.rootDepas}>
            <Checkbox
                isChecked={allChecked}
                onChange={handleCheckedAll}
                className={styles.rootDepasCheckbox}
            >
                All Departments
            </Checkbox>
            <Accordion className={styles.rootDepasAcco}>
                {departments?.results?.map((dep, idx) => {
                    const isIndeterminate = dep.teams?.some(
                        (team) =>
                            currentAccessList?.teams?.includes(team.id) ||
                            members?.[list ?? '']?.[team?.id]?.results?.some((mem) =>
                                currentAccessList?.users?.includes(mem?.id),
                            ),
                    );
                    return (
                        <Accordion.Item
                            isExpanded={currentAccordionState?.[dep?.id] ?? false}
                            onExpand={handleExpand(dep?.id, undefined, list)}
                            onCollapse={handleCollapse(dep?.id, list)}
                            key={dep.id}
                            className={styles.rootDepasAccoItemHeading}
                            title={
                                <Checkbox
                                    className={styles.rootDepasAccoItemHeadingRight}
                                    isChecked={currentAccessList?.departments?.includes(dep.id)}
                                    name={`department_${list}`}
                                    isIndeterminate={isIndeterminate}
                                    id={`${dep.id}_${list}`}
                                    onChange={handleDepartmentChange}
                                >
                                    {dep.name}
                                </Checkbox>
                            }
                        >
                            {dep?.teams?.map((team) => {
                                const isTeamIndeterminate = members?.[list ?? '']?.[
                                    team?.id
                                ]?.results?.some((emp) =>
                                    currentAccessList?.users?.includes(emp.id),
                                );
                                const isChecked = allChecked
                                    ? allChecked
                                    : (!isTeamIndeterminate &&
                                          currentAccessList?.departments?.includes(dep.id)) ||
                                      currentAccessList?.teams?.includes(team.id);

                                return (
                                    <Accordion.Item
                                        isExpanded={currentAccordionState?.[team?.id] ?? false}
                                        onExpand={handleExpand(team?.id, 'team', list)}
                                        onCollapse={handleCollapse(team?.id, list)}
                                        key={team.id}
                                        title={
                                            <Checkbox
                                                className={
                                                    styles.rootDepasAccoItemHeadingRightTeams
                                                }
                                                isChecked={!!isChecked}
                                                name={`team_${list}`}
                                                isIndeterminate={isTeamIndeterminate}
                                                id={`${dep.id}_${team.id}_${list}`}
                                                onChange={handleDepartmentChange}
                                            >
                                                {team.name}
                                            </Checkbox>
                                        }
                                    >
                                        {teamMembersLoading?.[list ?? '']?.[team?.id] ===
                                        'first' ? (
                                            <Loader />
                                        ) : (
                                            members?.[list ?? '']?.[team?.id]?.results?.map(
                                                (user) => {
                                                    const isEmpChecked =
                                                        (!isIndeterminate &&
                                                            currentAccessList?.departments?.includes(
                                                                dep.id,
                                                            )) ||
                                                        (!isTeamIndeterminate &&
                                                            currentAccessList?.teams?.includes(
                                                                team.id,
                                                            )) ||
                                                        currentAccessList?.users?.includes(user.id);

                                                    if (!isEmpChecked) {
                                                        const isEmployeeChecked = (
                                                            user?.profile?.[empAccess] as string[]
                                                        ).includes(badgeDetail?.id ?? '');

                                                        if (isEmployeeChecked) {
                                                            const checkedRemovedId =
                                                                patchFormData?.[
                                                                    removeAccList
                                                                ]?.users?.includes(user?.id);
                                                            if (!checkedRemovedId) {
                                                                setFormData((prv) => {
                                                                    return {
                                                                        ...prv,
                                                                        [accList]: {
                                                                            ...prv?.[accList],
                                                                            users: [
                                                                                ...(prv?.[accList]
                                                                                    ?.users ?? []),
                                                                                user?.id,
                                                                            ],
                                                                        },
                                                                    };
                                                                });
                                                            }
                                                        }
                                                    }

                                                    return (
                                                        <>
                                                            <div
                                                                key={user.id}
                                                                className={
                                                                    styles.rootDepasAccoItemBodyItem
                                                                }
                                                            >
                                                                <Checkbox
                                                                    id={`${dep.id}_${team.id}_${user.id}_${list}`}
                                                                    name={`user_${list}`}
                                                                    className={
                                                                        styles.rootDepasAccoItemBodyItemElement
                                                                    }
                                                                    isChecked={!!isEmpChecked}
                                                                    onChange={
                                                                        handleDepartmentChange
                                                                    }
                                                                >
                                                                    {`${user.first_name} ${user?.last_name}`}
                                                                </Checkbox>
                                                            </div>
                                                        </>
                                                    );
                                                },
                                            )
                                        )}
                                        {members?.[list ?? '']?.[team?.id]?.next && (
                                            <div
                                                onClick={handleExpand(
                                                    team?.id,
                                                    'team',
                                                    list,
                                                    false,
                                                )}
                                                className={styles.rootDepasAccoItemBodyMore}
                                            >
                                                {teamMembersLoading?.[list ?? '']?.[team?.id] ===
                                                'next' ? (
                                                    <Spinner variant="primary" size="medium" />
                                                ) : (
                                                    'load more...'
                                                )}
                                            </div>
                                        )}
                                    </Accordion.Item>
                                );
                            })}
                        </Accordion.Item>
                    );
                })}
                {employees?.[list]?.results
                    ?.filter((em) => em?.departments_list?.length === 0)
                    .map((emp) => {
                        const isEmpChecked = currentAccessList?.users?.includes(emp.id);
                        if (!isEmpChecked) {
                            const isEmployeeChecked =
                                (emp?.profile?.[empAccess] as string[]).includes(
                                    badgeDetail?.id ?? '',
                                ) || allChecked;

                            if (isEmployeeChecked) {
                                const checkedRemovedId = patchFormData?.[
                                    removeAccList
                                ]?.users?.includes(emp?.id);
                                if (!checkedRemovedId) {
                                    setFormData((prv) => {
                                        return {
                                            ...prv,
                                            [accList]: {
                                                ...prv?.[accList],
                                                users: [...(prv?.[accList]?.users ?? []), emp?.id],
                                            },
                                        };
                                    });
                                }
                            }
                        }
                        // if (emp?.departments_list?.length === 0) {
                        return (
                            <>
                                <div
                                    key={`${emp.id}_${list}`}
                                    className={cx(styles.rootDepasAccoEmployee)}
                                >
                                    <Checkbox
                                        id={` _ _${emp.id}_${list}`}
                                        name={`user_${list}`}
                                        isChecked={!!isEmpChecked}
                                        onChange={handleDepartmentChange}
                                    >
                                        {`${emp.first_name} ${emp?.last_name}`}
                                    </Checkbox>
                                </div>
                            </>
                        );
                        // }
                    })}
            </Accordion>
            {(depaLoading || membersLoading?.[list]) && (
                <div className={styles.rootDepasLoading}>
                    <Loader />
                </div>
            )}
            {departments?.results?.length === 0 && !membersLoading && !employees?.[accList] && (
                <h3 className={styles.rootDepasLoading}>No data found</h3>
            )}
        </div>
    );
};
