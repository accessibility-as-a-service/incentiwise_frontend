import React, { ChangeEvent, useCallback, useEffect, useState } from 'react';
import { Button, FormControl, Select, Textarea, TextInput } from '@contentful/f36-components';
import SearchBar from '@components/SearchBar/SearchBar';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import {
    ApiResponse,
    BadgeDetail,
    Department,
    DepartmentResponse,
    Employee,
    OrgValueResponse,
} from '@common/types/apiDataTypes';
import { EndPoints } from '@common/enum';
import { BadgePayload } from '@common/types/apiPayloadTypes';
import styles from './CreateBadgePopup.module.scss';
import badgeDetailStore from '@store/badgeDetailStore';
import { usePathname } from 'next/navigation';
import Notification from '@components/Notification';
import UploadFile from '@components/ui/UploadFile/UploadFile';
import { getErrorMessage, setFormDataFunction } from '@common/utils';
import Star from '@assets/ic-3d-star.svg';
import { useDebounce } from '@hooks/useDebounce';
import cx from 'classnames';
import rewardStore from '@store/rewardStore';
import { Multiselect } from '@contentful/f36-multiselect';
import { AccordionFunction } from '@components/CreatePopups/CreateBadgePopup/AccordionFunction';

interface CreateBadgePopupProps {
    closePopup: () => void;
}

const CreateBadgePopup: React.FC<CreateBadgePopupProps> = ({ closePopup }) => {
    const pathname = usePathname();
    const [departments, depaLoading] = useApi<DepartmentResponse>({
        url: EndPoints.PEOPLE_DEPARTMENTS,
    });
    const [tags] = useApi<OrgValueResponse>({ url: EndPoints.FEED_ORG_VALUES, method: 'GET' });

    const badgeDetail = badgeDetailStore((state) => state.badgeDetail);
    const setBadgeDetail = badgeDetailStore((state) => state.setBadgeDetail);
    const setNewBadge = rewardStore((state) => state.setNewBadge);
    const setEditBadge = rewardStore((state) => state.setEditBadge);

    const [fetchNextSender, setFetchNextSender] = useState(false);
    const [fetchNextReceiver, setFetchNextReceiver] = useState(false);

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [sendAll, setSendAll] = useState(false);
    const [receiveAll, setReceiveAll] = useState(false);
    const [searchValue, setSearchValue] = useState('');
    const [formData, setFormData] = useState<Partial<BadgePayload>>({});
    const [patchFormData, setPatchFormData] = useState<Partial<BadgePayload>>({});
    const [accordionStateSender, setAccordionStateSender] = useState<{ [key: string]: boolean }>(
        {},
    );
    const [accordionStateReceiver, setAccordionStateReceiver] = useState<{
        [key: string]: boolean;
    }>({});
    const [senderDepartmentsData, setSenderDepartmentsData] = useState<
        DepartmentResponse | undefined
    >();
    const [receiverDepartmentsData, setReceiverDepartmentsData] = useState<
        DepartmentResponse | undefined
    >();
    const [membersLoading, setMembersLoading] = useState<{ sender?: boolean; receiver?: boolean }>({
        sender: false,
        receiver: false,
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Partial<Record<keyof BadgePayload, string>>>({});
    const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    }, []);
    const [members, setMembers] = useState<{
        [accList: string]: { [key: string]: ApiResponse<Employee> };
    }>({});
    const [employees, setEmployees] = useState<{ [key: string]: ApiResponse<Employee> | null }>();

    const getMembers = useCallback(
        async (id: string, searchVal?: string, accList?: string, unlisted?: boolean) => {
            const key = accList ?? id ?? '';
            const currentEmpData = unlisted ? employees?.[key] : members?.[accList ?? '']?.[id];
            // const isPaginating = currentEmpData?.next && currentEmpData && !searchVal;
            // if (!isPaginating) return members;
            // console.log('isPaginating', isPaginating);

            let pageNo = 1;
            if ((currentEmpData?.next || currentEmpData) && !searchVal) {
                const pageParam = new URLSearchParams(currentEmpData.next.split('?')[1]).get(
                    'page',
                );
                const nextPage = Number(pageParam);
                if (nextPage) pageNo = nextPage;
                else {
                    return;
                }
            }
            if (pageNo > 1) {
                setTeamMembersLoading({ [accList ?? '']: { [id]: 'next' } });
            } else {
                setTeamMembersLoading({ [accList ?? '']: { [id]: 'first' } });
            }
            const [res] = await makeApiRequest<ApiResponse<Employee>>({
                url: EndPoints.PEOPLE_EMPLOYEES,
                requestConfig: {
                    params: {
                        team: id,
                        search: searchVal && searchVal.length > 0 ? searchVal : searchValue,
                        page: pageNo,
                    },
                },
            });
            let response: { [key: string]: ApiResponse<Employee> } = {};
            if (res) {
                if (id) {
                    response = {
                        ...members?.[accList ?? ''],
                        [id]:
                            pageNo === 1
                                ? res
                                : {
                                      ...members?.[accList ?? '']?.[id],
                                      results: [
                                          ...(members?.[accList ?? '']?.[id]?.results || []),
                                          ...(res.results || []),
                                      ],
                                  },
                    };
                } else {
                    res?.results?.forEach((user) => {
                        if (user?.teams_list?.length > 0) {
                            const teamId = user.teams_list[0]?.id;
                            response = {
                                ...response,
                                [teamId]: {
                                    ...response[teamId],
                                    results: [
                                        ...(response[teamId]?.results || []),
                                        ...(res.results || []),
                                    ],
                                },
                            };
                        }
                    });
                }
                if (unlisted === false) {
                    setMembers((prev) => ({
                        ...prev,
                        [accList ?? '']: {
                            ...(prev?.[accList ?? ''] ?? {}),
                            [id]: {
                                ...res,
                                results:
                                    pageNo === 1
                                        ? res.results
                                        : [
                                              ...(prev?.[accList ?? '']?.[id]?.results || []),
                                              ...res.results,
                                          ],
                            },
                        },
                    }));
                } else if (unlisted === true) {
                    setEmployees((prev) => ({
                        ...prev,
                        [key]: {
                            ...res,
                            results:
                                pageNo === 1
                                    ? res.results
                                    : [...(prev?.[key]?.results || []), ...res.results],
                        },
                    }));
                } else {
                    setMembers((prev) => ({
                        ...prev,
                        [accList ?? '']: {
                            ...(prev?.[accList ?? ''] ?? {}),
                            [id]: {
                                ...res,
                                results:
                                    pageNo === 1
                                        ? res.results
                                        : [
                                              ...(prev?.[accList ?? '']?.[id]?.results || []),
                                              ...res.results,
                                          ],
                            },
                        },
                    }));
                    setEmployees((prev) => ({
                        ...prev,
                        [key]: {
                            ...res,
                            results:
                                pageNo === 1
                                    ? res.results
                                    : [...(prev?.[key]?.results || []), ...res.results],
                        },
                    }));
                }
            }

            setTeamMembersLoading({ [accList ?? '']: { [id]: '' } });
            setFetchNextSender(false);
            setFetchNextReceiver(false);
            return response;
        },
        [employees, members, searchValue, members],
    );

    const handleDepartmentChange = useCallback(
        async (e: React.ChangeEvent<HTMLInputElement>) => {
            const { name, id: ids, checked } = e.target;

            const [sectionName, listName] = name.split('_');
            const [depId, teamId, empId] = ids.split('_');

            const accessAllKey = listName === 'sender' ? 'send_access_all' : 'receive_access_all';
            const accessListKey =
                listName === 'sender' ? 'remove_sender_access_list' : 'remove_receiver_access_list';
            setPatchFormData((prv) => {
                const currentAccessList = prv[accessListKey] || {
                    departments: [],
                    teams: [],
                    users: [],
                };
                const updatedAccessList = { ...currentAccessList };
                if (!checked) {
                    if (sectionName === 'department') {
                        updatedAccessList.departments = [
                            ...(updatedAccessList.departments ?? []),
                            depId,
                        ];
                    } else if (sectionName === 'team') {
                        updatedAccessList.teams = [...(updatedAccessList.teams ?? []), teamId];
                    } else {
                        updatedAccessList.users = [...(updatedAccessList.users ?? []), empId];
                    }
                } else {
                    if (sectionName === 'department') {
                        updatedAccessList.departments = updatedAccessList?.departments?.filter(
                            (depa) => depa !== depId,
                        );
                    } else if (sectionName === 'team') {
                        updatedAccessList.teams = updatedAccessList.teams?.filter(
                            (team) => team !== teamId,
                        );
                    } else {
                        updatedAccessList.users = updatedAccessList.users?.filter(
                            (emp) => emp != empId,
                        );
                    }
                }
                return {
                    ...prv,
                    [accessAllKey]: false,
                    [accessListKey]: updatedAccessList,
                };
            });
            if (listName === 'sender') {
                setSendAll(false);
            } else {
                setReceiveAll(false);
            }
            setMembersLoading({ [listName]: true });
            const depasTeams =
                departments?.results
                    ?.find((dep) => dep.id === depId)
                    ?.teams?.map((team) => team.id) ?? [];

            let teamsMembers: string[] = [];
            if (sectionName === 'department') {
                const departmentMembers = [];
                for (const i in depasTeams) {
                    departmentMembers.push(await getMembers(depasTeams[i]));
                }
                teamsMembers =
                    departmentMembers
                        .map((user, idx) => {
                            return user?.[depasTeams[idx]];
                        })
                        .flat()
                        ?.map((member) => member?.results?.map((user) => user?.id))
                        .flat()
                        .filter((id): id is string => id !== undefined) ?? [];
                teamsMembers = [...new Set(teamsMembers)];
            } else {
                teamsMembers = members?.[listName ?? '']?.[teamId]?.results
                    ?.filter((user) => user.teams_list.some((team) => team?.id === teamId))
                    ?.map((user) => user.id);
            }

            if (listName === 'sender') {
                setFormData((prev) => {
                    const newAccessList = {
                        ...(prev.sender_access_list ?? {
                            teams: [],
                            departments: [],
                            users: [],
                        }),
                    };
                    return {
                        ...prev,
                        sender_access_list: setFormDataFunction(
                            newAccessList,
                            checked,
                            depId,
                            teamId,
                            empId,
                            depasTeams,
                            sectionName,
                            teamsMembers,
                        ),
                    };
                });
            } else {
                setFormData((prev) => {
                    const newAccessList = {
                        ...(prev.receiver_access_list ?? {
                            teams: [],
                            departments: [],
                            users: [],
                        }),
                    };
                    return {
                        ...prev,
                        receiver_access_list: setFormDataFunction(
                            newAccessList,
                            checked,
                            depId,
                            teamId,
                            empId,
                            depasTeams,
                            sectionName,
                            teamsMembers,
                        ),
                    };
                });
            }
            setMembersLoading({ [listName]: false });
        },

        [departments?.results, getMembers, members],
    );

    const handleCreateBadge = useCallback(async () => {
        setLoading(true);
        const formPayload = new FormData();
        if (formData.name) formPayload.append('name', formData.name);
        if (formData.description) formPayload.append('description', formData.description);
        if (formData.points) formPayload.append('points', String(formData.points));
        if (formData.badge_photo && formData.badge_photo instanceof File)
            formPayload.append('badge_photo', formData.badge_photo);
        if (formData.badge_type) formPayload.append('badge_type', formData.badge_type);
        if (formData.sender_access_list)
            formPayload.append('sender_access_list', JSON.stringify(formData.sender_access_list));
        if (formData.receiver_access_list)
            formPayload.append(
                'receiver_access_list',
                JSON.stringify(formData.receiver_access_list),
            );
        if (formData.s3key) formPayload.append('s3key', formData.s3key);
        if (formData.send_limit) formPayload.append('send_limit', formData.send_limit.toString());
        if (formData.send_period) formPayload.append('send_period', formData.send_period);
        if (formData.badge_level) formPayload.append('badge_level', formData.badge_level);
        if (formData.org_values)
            formPayload.append('org_values', JSON.stringify(formData.org_values));
        if (formData.send_access_all !== undefined)
            formPayload.append('send_access_all', String(formData.send_access_all));
        if (formData.receive_access_all !== undefined)
            formPayload.append('receive_access_all', String(formData.receive_access_all));
        if (badgeDetail?.id) {
            if (patchFormData?.remove_receiver_access_list !== undefined)
                formPayload.append(
                    'remove_receive_access_all',
                    JSON.stringify(patchFormData?.remove_receiver_access_list) ?? {},
                );
            if (patchFormData?.remove_sender_access_list !== undefined)
                formPayload.append(
                    'remove_sender_access_list',
                    JSON.stringify(patchFormData?.remove_sender_access_list) ?? {},
                );
        }

        const [res, err] = await makeApiRequest<BadgeDetail>({
            url: EndPoints.BADGES,
            method: badgeDetail ? 'PATCH' : 'POST',
            requestConfig: {
                data: formPayload,
                params: badgeDetail ? { id: badgeDetail.id } : {},
            },
        });

        if (!res || err) {
            Notification.error('Failed to create badge');
            setError(getErrorMessage(err) as Partial<Record<keyof BadgePayload, string>>);
        } else {
            if (badgeDetail) {
                setBadgeDetail(res);
                setEditBadge(res);
            } else {
                setNewBadge(res);
            }
            Notification.success(`Badge ${badgeDetail ? 'edited' : 'created'} successfully!`);
            closePopup();
        }
        setLoading(false);
    }, [
        formData.name,
        formData.description,
        formData.points,
        formData.badge_photo,
        formData.badge_type,
        formData.sender_access_list,
        formData.receiver_access_list,
        formData.s3key,
        formData.send_limit,
        formData.send_period,
        formData.badge_level,
        formData.org_values,
        formData.send_access_all,
        formData.receive_access_all,
        badgeDetail,
        patchFormData?.remove_receiver_access_list,
        patchFormData?.remove_sender_access_list,
        closePopup,
        setBadgeDetail,
        setEditBadge,
        setNewBadge,
    ]);

    const [teamMembersLoading, setTeamMembersLoading] = useState<{
        [accList: string]: { [key: string]: 'first' | 'next' | '' };
    }>({});

    const handleExpand =
        (id: string, value?: string, listName: string = 'sender') =>
        () => {
            if (value) {
                void getMembers(id, '', listName, false);
            }

            if (listName === 'sender') {
                setAccordionStateSender((state) => ({ ...state, [id]: true }));
            } else {
                setAccordionStateReceiver((state) => ({ ...state, [id]: true }));
            }
        };

    const handleCollapse =
        (id: string, listName: string = 'sender') =>
        () => {
            if (listName === 'sender') {
                setAccordionStateSender((state) => ({ ...state, [id]: false }));
            } else {
                setAccordionStateReceiver((state) => ({ ...state, [id]: false }));
            }
        };

    const handleFiler = useCallback((e: ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    }, []);

    const handleSetPerDay = useCallback((e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: Number(value) }));
    }, []);

    const selectImage = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            setFormData((prev) => ({ ...prev, badge_photo: file }));
        }
    }, []);

    const getSearchDepartment = useCallback(
        async (value: string, list: string) => {
            // const memberSearch = members
            const user = await getMembers('', value, list);
            const teamIds = user && Object.keys(user);
            const departmentIds = teamIds?.flatMap((t) =>
                user?.[t]?.results?.flatMap((u) =>
                    u.teams_list
                        ?.filter((tl) => tl.department && tl.id === t)
                        ?.map((tl) => {
                            return {
                                name: tl.department_name,
                                id: tl.department,
                                teamId: tl.id,
                                teamName: tl.name,
                            };
                        }),
                ),
            );
            const uniqueMap = new Map();
            departmentIds?.forEach((item) => {
                uniqueMap.set(item?.id, item);
            });
            const uniqueDepartment = Array.from(uniqueMap.values());

            const [res] = await makeApiRequest<DepartmentResponse>({
                url: EndPoints.PEOPLE_DEPARTMENTS,
                requestConfig: {
                    params: {
                        search: value,
                    },
                },
            });
            if (res) {
                if (list === 'sender') {
                    const payload = uniqueDepartment.map((dept) => ({
                        id: dept?.id,
                        name: dept?.name,
                        teams: [
                            {
                                id: dept?.teamId,
                                name: dept?.teamName,
                            },
                        ],
                    })) as Department[];
                    const memberData: DepartmentResponse = {
                        ...res,
                        results: Array.from(
                            new Map(
                                [...res?.results, ...payload].map((item) => [item.id, item]),
                            ).values(),
                        ),
                    };
                    setSenderDepartmentsData(memberData);

                    // if (memberData?.results?.length > 0) {
                    //     setAccordionStateSender((prev) => ({
                    //         ...prev,
                    //         [memberData?.results[0].id]: true,
                    //         [memberData?.results[0].teams[0]?.id]: true,
                    //     }));
                    // }
                } else {
                    const payload = uniqueDepartment.map((dept) => ({
                        id: dept?.id,
                        name: dept?.name,
                        teams: [
                            {
                                id: dept?.teamId,
                                name: dept?.teamName,
                            },
                        ],
                    })) as Department[];
                    const memberData: DepartmentResponse = {
                        ...res,
                        results: Array.from(
                            new Map(
                                [...res?.results, ...payload].map((item) => [item.id, item]),
                            ).values(),
                        ),
                    };
                    setReceiverDepartmentsData(memberData);
                    // if (memberData?.results?.length > 0) {
                    //     setAccordionStateReceiver((prev) => ({
                    //         ...prev,
                    //         [memberData?.results[0].id]: true,
                    //         [memberData?.results[0].teams[0]?.id]: true,
                    //     }));
                    // }
                }
            } else {
                Notification.error('Failed to fetch data');
            }
        },
        [getMembers],
    );

    const debounceFunction = useDebounce(getSearchDepartment, 1000);

    const handleSearch = useCallback((e: ChangeEvent<HTMLInputElement>, list: string) => {
        setSearchValue(e.target.value);
        if (e.target.value === '') {
            setMembers({});
            setEmployees((prv) => ({
                ...prv,
                [list]: null,
            }));

            if (list === 'sender') {
                setSenderDepartmentsData(departments);
            } else {
                setReceiverDepartmentsData(departments);
            }

            return;
        }
        void debounceFunction(e.target.value, list);
        //eslint-disable-next-line
    }, []);

    const handleTagSelect = useCallback((selectedTag: string) => {
        setFormData((prv) => {
            const values = prv?.org_values?.includes(selectedTag);

            return {
                ...prv,
                org_values: values
                    ? prv?.org_values?.filter((val) => val !== selectedTag)
                    : [...(prv?.org_values ?? []), selectedTag],
            };
        });
    }, []);

    useEffect(() => {
        setFormData((prv) => ({
            ...prv,
            send_access_all: sendAll,
            receive_access_all: receiveAll,
            // send_period: 'day',
            // badge_level: 'personal_level',
        }));
        // if (departments?.results.length === 0) {
        //     void getMembers('','','');
        // }
    }, [sendAll, receiveAll, departments?.results.length]);

    useEffect(() => {
        if (badgeDetail) {
            setFormData({
                name: badgeDetail.name,
                description: badgeDetail.description,
                points: badgeDetail.points,
                url: badgeDetail.url,
                badge_type: badgeDetail.badge_type,
                send_limit: badgeDetail.send_limit,
                send_period: badgeDetail?.send_period || 'day',
                badge_level: badgeDetail.badge_level || 'personal_level',
                send_access_all: badgeDetail.send_access_all,
                receive_access_all: badgeDetail.receive_access_all,
                org_values: badgeDetail.org_values.map((val) => val.id),
                badge_photo: badgeDetail?.badge_photo,
                sender_access_list: {
                    teams: badgeDetail?.sender_access_list?.teams?.map((team) =>
                        typeof team !== 'string' && 'id' in team ? team.id : team,
                    ),
                    departments: badgeDetail?.sender_access_list?.departments?.map((depa) =>
                        typeof depa !== 'string' && 'id' in depa ? depa.id : depa,
                    ),
                    users: badgeDetail?.sender_access_list?.users?.map((emp) =>
                        typeof emp !== 'string' && 'id' in emp ? emp.id : emp,
                    ),
                },
                receiver_access_list: {
                    teams: badgeDetail?.receiver_access_list?.teams?.map((team) =>
                        typeof team !== 'string' && 'id' in team ? team.id : team,
                    ),
                    departments: badgeDetail?.receiver_access_list?.departments?.map((depa) =>
                        typeof depa !== 'string' && 'id' in depa ? depa.id : depa,
                    ),
                    users: badgeDetail?.receiver_access_list?.users?.map((emp) =>
                        typeof emp !== 'string' && 'id' in emp ? emp.id : emp,
                    ),
                },
            });

            setReceiveAll(badgeDetail.receive_access_all);
            setSendAll(badgeDetail.send_access_all);
        }
    }, [badgeDetail, pathname]);

    return (
        <div className={styles.root}>
            <div className={styles.rootBody}>
                <div className={styles.rootTopRow}>
                    <UploadFile
                        classNames={styles.rootTopRowPhoto}
                        inputProps={{
                            onChange: selectImage,
                            name: 'file',
                            accept: 'image/png, image/jpeg',
                        }}
                        selectedFile={formData?.badge_photo ?? selectedFile}
                        // text1={'Click here to upload or select a file from your computer'}
                        text2={'Upload image'}
                        text3={'1:1 (Square)'}
                        label={'Upload File'}
                    />
                    <div className={styles.rootTwo}>
                        <div className={styles.rootTwoRow}>
                            <FormControl className={styles.rootTopRowInputBox}>
                                <FormControl.Label>Badge Name</FormControl.Label>
                                <TextInput
                                    placeholder={'Name the badge to reflect the achievement'}
                                    value={formData.name}
                                    name={'name'}
                                    onChange={handleInputChange}
                                    isInvalid={Boolean(error.name)}
                                />
                                {Boolean(error.name) && (
                                    <FormControl.ValidationMessage>
                                        {error.name}
                                    </FormControl.ValidationMessage>
                                )}
                            </FormControl>
                            <FormControl className={styles.rootTopRowInputBox}>
                                <FormControl.Label>Badge points</FormControl.Label>
                                <TextInput
                                    isInvalid={Boolean(error.points)}
                                    placeholder={'500'}
                                    icon={
                                        <h3>
                                            <Star />
                                        </h3>
                                    }
                                    value={formData.points?.toString() || ''}
                                    name={'points'}
                                    onChange={handleInputChange}
                                />
                                {Boolean(error.points) && (
                                    <FormControl.ValidationMessage>
                                        {error.points}
                                    </FormControl.ValidationMessage>
                                )}
                            </FormControl>
                            <FormControl className={styles.rootTopRowInputBox}>
                                <FormControl.Label>Limit</FormControl.Label>
                                <div className={styles.rootTopRowInputBoxLimit}>
                                    <TextInput
                                        className={styles.rootTopRowInputBoxTextInput}
                                        type={'number'}
                                        name={'send_limit'}
                                        placeholder={'10'}
                                        onInput={handleSetPerDay}
                                        value={formData?.send_limit?.toString()}
                                        isInvalid={Boolean(error?.send_limit)}
                                    />
                                    <span>Per</span>
                                    <Select
                                        className={styles.rootTopRowInputBoxTextInput}
                                        value={formData.send_period}
                                        name={'send_period'}
                                        onChange={handleFiler}
                                    >
                                        <Select.Option value="day">Day</Select.Option>
                                        <Select.Option value="week">Week</Select.Option>
                                        <Select.Option value="month">Month</Select.Option>
                                        <Select.Option value="quarter">Quarter</Select.Option>
                                        <Select.Option value="year">Year</Select.Option>
                                    </Select>
                                </div>
                                {Boolean(error.send_limit) && (
                                    <FormControl.ValidationMessage>
                                        {error.send_limit}
                                    </FormControl.ValidationMessage>
                                )}
                            </FormControl>

                            <FormControl className={styles.rootTopRowInputBox}>
                                <FormControl.Label>Badge type</FormControl.Label>
                                <Select
                                    value={formData.badge_type}
                                    name={'badge_type'}
                                    onChange={handleFiler}
                                >
                                    <Select.Option value="common">Common</Select.Option>
                                    <Select.Option value="rare">Rare</Select.Option>
                                    <Select.Option value="epic">Epic</Select.Option>
                                    <Select.Option value="legendary">Legendary</Select.Option>
                                </Select>
                            </FormControl>
                        </div>
                        {/*<div className={styles.rootTwoRow}></div>*/}
                        <div className={styles.rootTwoRow}>
                            <FormControl className={styles.rootTopRowInputBox}>
                                <FormControl.Label>Badge budget type</FormControl.Label>
                                <Select
                                    value={formData.badge_level}
                                    name={'badge_level'}
                                    onChange={handleFiler}
                                    isInvalid={Boolean(error?.badge_level)}
                                >
                                    <Select.Option value="personal_level">
                                        Personal Level
                                    </Select.Option>
                                    <Select.Option value="team_level">Team Level</Select.Option>
                                    <Select.Option value="org_level">
                                        Organization Level
                                    </Select.Option>
                                </Select>
                                {Boolean(error.badge_level) && (
                                    <FormControl.ValidationMessage>
                                        {error.badge_level}
                                    </FormControl.ValidationMessage>
                                )}
                            </FormControl>
                            <FormControl>
                                <FormControl.Label>Select org values</FormControl.Label>

                                <Multiselect
                                    placeholder={'Select one or more values'}
                                    currentSelection={
                                        tags?.results
                                            ?.filter((e) => formData?.org_values?.includes(e.id))
                                            ?.map((el) => el.name) || []
                                    }
                                    searchProps={{
                                        searchPlaceholder: 'Search space tags',
                                    }}
                                    popoverProps={{ isFullWidth: true }}
                                    className={styles.rootTopRowInputBox}
                                >
                                    {tags?.results?.map((el) => (
                                        <Multiselect.Option
                                            isChecked={formData?.org_values?.includes(el.id)}
                                            key={el.id}
                                            onSelectItem={() => handleTagSelect(el.id)}
                                            label={el.name}
                                            itemId={el.id}
                                            value={el.name}
                                        />
                                    ))}
                                </Multiselect>
                                {Boolean(error.org_values) && (
                                    <FormControl.ValidationMessage>
                                        {error.org_values}
                                    </FormControl.ValidationMessage>
                                )}
                            </FormControl>
                            <FormControl
                                className={cx(
                                    styles.rootTopRowInputBox,
                                    styles.rootTopRowInputBoxLast,
                                )}
                                style={{ gridColumn: 'span 2' }}
                            >
                                <FormControl.Label>Badge Description</FormControl.Label>
                                <Textarea
                                    rows={1}
                                    placeholder="Start typing..."
                                    value={formData.description || ''}
                                    name={'description'}
                                    onChange={handleInputChange}
                                    isInvalid={Boolean(error?.description)}
                                />
                                {Boolean(error?.description) && (
                                    <FormControl.ValidationMessage>
                                        {error?.description}
                                    </FormControl.ValidationMessage>
                                )}
                            </FormControl>
                        </div>
                    </div>
                </div>
                <div className={styles.rootBodyAccessList}>
                    <div>
                        <div className={styles.rootInputBox}>
                            <label htmlFor="sender-access-list">Sender Access List</label>
                            <SearchBar
                                className={styles.rootSearchBar}
                                onChange={(e) => handleSearch(e, 'sender')}
                            />
                        </div>

                        <AccordionFunction
                            senderDepartments={senderDepartmentsData ?? departments}
                            accordionState={accordionStateSender}
                            accordionStateReceiver={accordionStateReceiver}
                            handleExpand={handleExpand}
                            handleCollapse={handleCollapse}
                            handleDepartmentChange={handleDepartmentChange}
                            members={members}
                            teamMembersLoading={teamMembersLoading}
                            membersLoading={membersLoading}
                            list={'sender'}
                            setSendAll={setSendAll}
                            formData={formData}
                            depaLoading={depaLoading}
                            sendAll={sendAll}
                            setFormData={setFormData}
                            badgeDetail={badgeDetail}
                            patchFormData={patchFormData}
                            employees={employees}
                            getMembers={getMembers}
                            fetchNext={fetchNextSender}
                            setFetchNext={setFetchNextSender}
                        />
                    </div>
                    <div>
                        <div className={styles.rootInputBox}>
                            <label htmlFor="receiver-access-list">Receiver Access List</label>
                            <SearchBar onChange={(e) => handleSearch(e, 'receiver')} />
                        </div>
                        <AccordionFunction
                            receiverDepartments={receiverDepartmentsData ?? departments}
                            accordionState={accordionStateSender}
                            accordionStateReceiver={accordionStateReceiver}
                            handleExpand={handleExpand}
                            handleCollapse={handleCollapse}
                            handleDepartmentChange={handleDepartmentChange}
                            members={members}
                            teamMembersLoading={teamMembersLoading}
                            membersLoading={membersLoading}
                            list={'receiver'}
                            setReceiveAll={setReceiveAll}
                            formData={formData}
                            depaLoading={depaLoading}
                            receiveAll={receiveAll}
                            setFormData={setFormData}
                            badgeDetail={badgeDetail}
                            patchFormData={patchFormData}
                            employees={employees}
                            getMembers={getMembers}
                            fetchNext={fetchNextReceiver}
                            setFetchNext={setFetchNextReceiver}
                        />
                    </div>
                </div>
            </div>
            <footer className={styles.rootFooter}>
                <Button isLoading={loading} variant="primary" onClick={handleCreateBadge}>
                    {badgeDetail ? 'Edit Badge' : 'Create Badge'}
                </Button>
            </footer>
        </div>
    );
};
export default CreateBadgePopup;
