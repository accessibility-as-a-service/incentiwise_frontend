'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Accordion, Button, Popover, Skeleton, Spinner, Tooltip } from '@contentful/f36-components';
import { MoreVerticalIcon, PlusIcon, UsersIcon } from '@contentful/f36-icons';
import Card from '@components/Card/Card';
import styles from './PeopleTeams.module.scss';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import { ApiResponse, Team, TeamEmployee } from '@common/types/apiDataTypes';
import { EndPoints, Popups } from '@common/enum';
import Star from '@assets/ic-3d-star.svg';
import { dateFormated, extractNextPage, getErrorMessage } from '@common/utils';
import organisationStore from '@store/organisationStore';
import { useRouter } from 'next/navigation';
import popupStore from '@store/popupStore';
import Badge from '@components/ui/Badge/Badge';
import Notification from '@components/Notification';
import { useDebounce } from '@hooks/useDebounce';
import EmptyTransaction from '@components/EmptyTransaction/EmptyTransaction';
import ic_no_people from '@assets/ic-no-peoples.webp';
import { MiscKeys } from '@common/keys';
import UserName from '@components/UserName/UserName';
import Loader from '@components/Loader/Loader';

type designationType = {
    id: string;
    name: string;
}[];

const Page = () => {
    const router = useRouter();
    const setTotalTeams = organisationStore((state) => state.setTotalTeams);
    const setPopup = popupStore((state) => state.setPopup);
    const filterValue = organisationStore((state) => state.filterValue);
    const searchValue = organisationStore((state) => state.searchValue);
    const fetchNext = organisationStore((state) => state.fetchNext);
    const setFetchNext = organisationStore((state) => state.setFetchNext);
    const addNewTeam = organisationStore((state) => state.addNewTeam);

    const [teams, teamLoading, error, setTeams, reFetch] = useApi<ApiResponse<Team>>({
        url: EndPoints.PEOPLE_TEAMS,
    });

    const [loading, setLoading] = useState(false);
    const [memberLoading, setMemberLoading] = useState(false);
    const [nextLoading, setNextLoading] = useState(false);
    const [accordionState, setAccordionState] = useState<{ [key: number]: boolean }>({});
    const [teamMembers, setTeamMembers] = useState<Record<string, ApiResponse<TeamEmployee>>>();

    const [popOver, setPopOver] = React.useState('');

    const handleExpand = (itemIndex: number, teamId: string) => () => {
        setAccordionState((state) => ({ ...state, [itemIndex]: true }));
        void fetchTeamsMembers(teamId);
    };

    const handleCollapse = (itemIndex: number) => () => {
        setAccordionState((state) => ({ ...state, [itemIndex]: false }));
    };

    const fetchTeamsMembers = useCallback(
        async (teamId: string, more = false) => {
            if (!more && teamMembers?.[teamId]) return;
            const pageNo = extractNextPage(teamMembers?.[teamId]?.next) ?? 1;
            setMemberLoading(true);
            const [res, err] = await makeApiRequest<ApiResponse<TeamEmployee>>({
                url: `${EndPoints.PEOPLE_TEAMS}/${teamId}`,
                requestConfig: {
                    params: {
                        teamId: teamId,
                        page: pageNo,
                    },
                },
            });
            if (res) {
                setTeamMembers((prv) => {
                    if (!prv) return { [teamId]: res };
                    return {
                        ...prv,
                        [teamId]: {
                            ...res,
                            results: [...(prv?.[teamId]?.results ?? []), ...res?.results],
                        },
                    };
                });
            } else {
                Notification.error((getErrorMessage(err) as string) ?? 'Internal server error');
            }
            setMemberLoading(false);
        },
        [teamMembers],
    );

    const getDesignations = useCallback((team: Team) => {
        return '';
        // const uniqueDesignations = new Set<string>();
        // team.employees.forEach((emp) => {
        //     emp.job_titles.forEach((role) => uniqueDesignations.add(role.name));
        // });
        // return uniqueDesignations.size;
    }, []);

    const handlePopOverOpen = useCallback((id: string) => {
        setPopOver(id);
    }, []);

    const handlePopOverClose = useCallback(() => {
        setPopOver('');
    }, []);

    const handleOpenEmp = useCallback(
        (e: React.MouseEvent<HTMLParagraphElement>) => {
            const id = e.currentTarget.getAttribute('data-id');
            router.push(`/organisation/people/${id}/user-overview`);
        },
        [router],
    );

    const updateEmployee = useCallback(
        async (e: React.MouseEvent<HTMLParagraphElement>) => {
            const user = e.currentTarget.getAttribute('data-id');
            const team = e.currentTarget.getAttribute('data-team') as string;
            const mark = e.currentTarget.getAttribute('data-lead');
            const dataAction = e.currentTarget.getAttribute('data-action');
            const URL = EndPoints.MARK_UNMARK_TEAM_LEAD;
            // let isLead = false;

            // if (dataAction === 'deactivate') {
            //     URL += 'deactivate-team-member';
            // } else {
            //     const emp = teams?.results
            //         ?.find((t) => t.id === team)
            //         ?.members.find((emp) => emp.id === user);
            //     // mark = !!emp?.is_team_lead;
            //     // if (emp?.is_team_lead) {
            //     //     URL += 'remove-lead';
            //     // } else {
            //     //     URL += 'mark-as-lead';
            //     // }
            // }
            const [res, err] = await makeApiRequest({
                method: 'POST',
                url: URL,
                requestConfig: { data: { user, team, mark: mark != 'true' } },
            });
            if (!err) {
                if (dataAction === 'deactivate') {
                    Notification.success('Employee deactivated successfully');
                } else {
                    if (!mark) {
                        Notification.success('Employee was successfully removed from the lead.');
                    } else {
                        Notification.success('Employee marked as lead successfully');
                    }
                }
                setTeams(
                    (prev) =>
                        prev && {
                            ...prev,
                            results: prev.results?.map((t) => {
                                if (t.id === team) {
                                    let newEmps;
                                    if (dataAction === 'deactivate') {
                                        newEmps = t?.members?.filter((emp) => emp.id !== user);
                                    } else {
                                        newEmps = t?.members?.map((emp) =>
                                            emp.id === user
                                                ? { ...emp, is_team_lead: mark != 'true' }
                                                : emp,
                                        );
                                    }
                                    return {
                                        ...t,
                                        members: newEmps,
                                    };
                                } else {
                                    return t;
                                }
                            }),
                        },
                );
                setTeamMembers(
                    (prv) =>
                        prv && {
                            ...prv,
                            [team]: {
                                ...prv[team],
                                results: prv[team]?.results.map((emp) =>
                                    emp?.id === user
                                        ? {
                                              ...emp,
                                              is_team_lead: mark !== 'true',
                                          }
                                        : emp,
                                ),
                            },
                        },
                );

                setPopOver('');
            } else {
                Notification.error(err?.message ?? 'Something went wrong');
            }
        },
        [setTeams],
    );

    const handleEditTeam = useCallback(
        (e: React.MouseEvent<HTMLSpanElement>) => {
            const teamId = e.currentTarget.getAttribute('data-id');
            const team = teams?.results?.find((team) => team.id === teamId);
            setPopup({ popup: Popups.TEAMS, data: team });
        },
        [setPopup, teams?.results],
    );

    const designationsFormat = useCallback((designations: designationType) => {
        if (designations?.length > 1) {
            const topDesi = designations
                .map((el) => el.name)
                .slice(0, 1)
                .join(', ');
            const count = designations?.length - 1;
            return `${topDesi}, +${count}`;
        }
        return designations?.map((el) => el.name).join(', ') || 'N/A';
    }, []);

    const fetchTeams = useCallback(async () => {
        let page = 1;
        if (!searchValue && !filterValue) {
            const pageParam = teams?.next?.split('page=')[1];
            const pageNo = pageParam?.split('&')[0];
            page = Number(pageNo);
            if (loading || !teams?.next || !Number.isInteger(page)) return;
            setNextLoading(true);
        }
        const [res, error] = await makeApiRequest<ApiResponse<Team>>({
            url: EndPoints.PEOPLE_TEAMS,
            requestConfig: { params: { filter_by: filterValue, search: searchValue, page: page } },
        });

        if (res) {
            if (page > 1) {
                setTeams((prv) => {
                    return {
                        ...prv,
                        ...res,
                        results: [...(prv?.results ?? []), ...res.results],
                    };
                });
            } else {
                setTeams(res);
            }
        } else {
            Notification.error(`${error ? error : ' Failed to fetch Teams.'}`);
        }
        setNextLoading(false);
        setFetchNext(false);
    }, [filterValue, loading, searchValue, setFetchNext, setTeams, teams]);

    const debouncedFetchTeams = useDebounce(fetchTeams, 300);

    const openPopupFunc = useCallback(
        (e: React.MouseEvent<HTMLButtonElement>) => {
            setPopup({ [MiscKeys.POPUP]: e.currentTarget.id });
        },
        [setPopup],
    );

    useEffect(() => {
        setTotalTeams(teams?.results?.length ?? 0);
    }, [setTotalTeams, teams]);

    useEffect(() => {
        if (fetchNext && !searchValue && !filterValue) {
            void debouncedFetchTeams();
            setLoading(false);
        }
    }, [fetchNext, filterValue, searchValue]);

    useEffect(() => {
        setFetchNext(false);
        setLoading(true);
        if (!searchValue && !filterValue) {
            reFetch();
        } else {
            void debouncedFetchTeams();
        }
        setLoading(false);
    }, [filterValue, searchValue, setFetchNext]);

    useEffect(() => {
        if (addNewTeam) {
            setTeams((prv) => {
                if (!prv) return;
                const result = prv?.results?.map((team) => {
                    if (team?.id === addNewTeam?.id) {
                        return addNewTeam;
                    } else {
                        return team;
                    }
                });
                return {
                    ...prv,
                    results: result,
                };
            });
        }
    }, [addNewTeam]);

    return (
        <>
            <Accordion className={styles.root}>
                {(loading || teamLoading) && <Skeleton.Row rowCount={20} columnCount={5} />}
                {teams?.results?.length === 0 && (
                    <EmptyTransaction
                        text1={
                            searchValue
                                ? `No teams found matching "${searchValue}".`
                                : 'No teams have been added yet.'
                        }
                        text2="Start building a culture of recognition by adding or importing teams."
                        img={ic_no_people}
                        button={
                            !searchValue && (
                                <Button
                                    id={Popups.TEAMS}
                                    onClick={openPopupFunc}
                                    startIcon={<PlusIcon />}
                                    variant={'primary'}
                                >
                                    Create Teams
                                </Button>
                            )
                        }
                    />
                )}
                {teams?.results?.map((el, idx) => (
                    <Accordion.Item
                        isExpanded={accordionState?.[idx] ?? false}
                        onExpand={handleExpand(idx, el?.id)}
                        onCollapse={handleCollapse(idx)}
                        key={el.id}
                        className={styles.rootItemHeading}
                        title={
                            <div className={styles.rootItemHeadingRight}>
                                <div className={styles.rootItemHeadingRightTop}>
                                    <span>{el.name}</span>
                                    <span>{getDesignations(el)} Designation</span>
                                    <span>{dateFormated(el?.created_at)}</span>
                                    <span>
                                        <UsersIcon variant={'muted'} />{' '}
                                        <text>{el?.member_count}</text>
                                    </span>
                                    <span data-id={el.id} onClick={handleEditTeam}>
                                        <MoreVerticalIcon variant={'secondary'} />
                                    </span>
                                </div>
                                {/*<OrgStats stats={el?.stats} />*/}
                            </div>
                        }
                    >
                        <Card className={styles.rootItemBody}>
                            <header className={styles.rootItemBodyHeader}>
                                <span>Name</span>
                                <span>Team Designation</span>
                                <span>Added on</span>
                                <span>Earned points </span>
                                <span />
                            </header>
                            {memberLoading && <Loader />}
                            {teamMembers?.[el?.id]?.results?.map((emp) => (
                                <div key={emp?.id} className={styles.rootItemBodyItem}>
                                    <div className={styles.rootItemBodyItemElement}>
                                        <UserName
                                            name={`${emp?.first_name ?? ''} ${emp?.last_name ?? ''}`}
                                            email={emp?.email}
                                            image={emp?.profile_image}
                                            id={emp?.id}
                                            isImage={true}
                                        />
                                    </div>
                                    <span className={styles.rootItemBodyItemElement}>
                                        <Tooltip
                                            placement={'bottom'}
                                            content={emp?.job_titles
                                                .map((job) => job.name)
                                                .join(', ')}
                                        >
                                            <span>
                                                {designationsFormat(emp?.job_titles) ?? 'N/A'}
                                            </span>
                                        </Tooltip>
                                    </span>
                                    <span className={styles.rootItemBodyItemElement}>
                                        {emp?.joining_date}
                                    </span>
                                    <span className={styles.rootItemBodyItemElement}>
                                        <Star />
                                        <text>{emp?.total_points ?? 0} </text>
                                    </span>
                                    {emp?.is_team_lead ? <Badge> Lead</Badge> : <span />}
                                    <span className={styles.rootItemBodyItemElement}>
                                        <PopOver
                                            popOver={popOver}
                                            handlePopOverOpen={handlePopOverOpen}
                                            handlePopOverClose={handlePopOverClose}
                                            el={el}
                                            emp={emp}
                                            updateEmployee={updateEmployee}
                                            handleOpenEmp={handleOpenEmp}
                                        />
                                    </span>
                                </div>
                            ))}
                            {teamMembers?.[el?.id]?.next && (
                                <div className={styles.rootItemBodyMore}>
                                    <Button onClick={() => fetchTeamsMembers(el?.id, true)}>
                                        more...
                                    </Button>
                                </div>
                            )}
                        </Card>
                    </Accordion.Item>
                ))}
            </Accordion>
            {nextLoading && (
                <div className={styles.rootLoading}>
                    <Spinner variant="primary" size={'large'} />
                </div>
            )}
        </>
    );
};

export default Page;

interface PopOverProps {
    el: Team;
    emp: TeamEmployee;
    updateEmployee: (e: React.MouseEvent<HTMLParagraphElement>) => void;
    handleOpenEmp: (e: React.MouseEvent<HTMLParagraphElement>) => void;
    handlePopOverOpen: (id: string) => void;
    handlePopOverClose: () => void;
    popOver: string;
}

const PopOver: React.FC<PopOverProps> = (props) => {
    return (
        <Popover isOpen={props.emp.id === props.popOver} onClose={props.handlePopOverClose}>
            <Popover.Trigger>
                <span
                    className={styles.rootItemBodyItemElementBtn}
                    onClick={props.handlePopOverOpen.bind(null, props.emp.id)}
                >
                    <MoreVerticalIcon variant={'secondary'} />
                </span>
            </Popover.Trigger>
            <Popover.Content className={styles.rootItemBodyItemElementPop}>
                <p
                    onClick={props.updateEmployee}
                    data-action={'lead'}
                    data-team={props.el.id}
                    data-id={props.emp.id}
                    data-lead={props.emp.is_team_lead}
                >
                    {props.emp.is_team_lead ? 'Remove Lead' : 'Mark as Lead'}
                </p>
                {/*<p onClick={props.handleOpenEmp} data-id={props.emp.id}>*/}
                {/*    Edit Member*/}
                {/*</p>*/}
                {/*<p*/}
                {/*    onClick={props.updateEmployee}*/}
                {/*    data-action={'deactivate'}*/}
                {/*    data-team={props.el.id}*/}
                {/*    data-id={props.emp.id}*/}
                {/*>*/}
                {/*    Deactivate Member*/}
                {/*</p>*/}
            </Popover.Content>
        </Popover>
    );
};
