'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import userStore from '@store/userStore';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import {
    ApiResponse,
    Badge,
    Department,
    DepartmentsTeams,
    LeaderBoardRes,
    NotificationData,
    Team,
} from '@common/types/apiDataTypes';
import { EndPoints, UserRoles } from '@common/enum';
import miscStore from '@store/miscStore';
import DatePicker, { DateObject } from 'react-multi-date-picker';
import useInfinityScrolling from '@hooks/infiniteScrolling';
import styles from './NewLeaderboard.module.scss';
import NewTopThree from './NewTopThree/NewTopThree';
import Card from '@components/Card/Card';
import { Button, Select, Skeleton, Spinner } from '@contentful/f36-components';
import { useDebounce } from '@hooks/useDebounce';
import EmptyTransaction from '@components/EmptyTransaction/EmptyTransaction';
import UserName from '@components/UserName/UserName';
import NotificationCard from './NotificationCard/NotificationCard';
import Carousel from '@components/ImageCarousle/Carousel';
import IconFullScreen from '@assets/ic-fullscreen.svg';
import cx from 'classnames';
import UserAvatar from '@components/UserAvatar/userAvatar';
import Notification from '@components/Notification';
import PartyBlast from '@components/PartyPoperBlast/PartyPoperBlast';
import { OrgSettingsPayload } from '@common/types/apiPayloadTypes';
import { Multiselect } from '@contentful/f36-multiselect';
import Loader from '@components/Loader/Loader';
import { selectedOptions } from '@common/utils';
import LeaderBoardBackground from '@images/leaderboardBackground.jpeg';

type FilterItemKey = 'team' | 'department' | 'badge';

const Page = () => {
    const router = useRouter();
    const inputRef = useRef<any>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const userRole = userStore((state) => state.user_role);
    const user = userStore((state) => state.user);
    const leaderBoardResponse = miscStore((state) => state.leaderBoard);
    const userNotification = miscStore((state) => state.userNotification);
    const setLeaderBoardStore = miscStore((state) => state.setLeaderBoard);
    const setUserNotification = miscStore((state) => state.setUserNotification);
    const userImage = miscStore((state) => state.userImage);

    const [fetchNext, setFetchNext] = useState(false);
    const [sortBy, setSortBy] = useState('badges');
    const [filterBy, setFilterBy] = useState('');
    const [nextLoading, setNextLoading] = useState(false);
    const [values, setValues] = useState<(string | DateObject)[]>(['', '']);
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);
    const [loading, setLoading] = useState(false);
    const [teamFilter, setTeamFilter] = useState('');
    const [badgeId, setBadgeId] = useState('');
    const [showAnimation, setShowAnimation] = useState(false);
    const [notiPageNo, setNotiPageNo] = useState(1);
    const [isPoperBlast, setIsPoperBlast] = useState(false);
    const [filterTeam, setFilterTeam] = useState<DepartmentsTeams[] | undefined>();

    const [filterItems, setFilterItems] = useState<{
        team: ApiResponse<Team | undefined>;
        department: ApiResponse<Department | undefined>;
        badge: ApiResponse<Badge | undefined>;
    }>();

    useInfinityScrolling({ scrollContainerRef, fetchNext, setFetchNext });

    const isFullScreen = miscStore((state) => state.isFullscreen);
    const [settings, setSettings] = useState<OrgSettingsPayload>();
    const [notifications, setNotifications] = useState<ApiResponse<NotificationData> | undefined>();
    const [notiLoading, setNotiLoading] = useState(false);
    const [selectLoading, setSelectLoading] = useState(false);
    // const [settings, settingLoading] = useApi<OrgSettingsPayload>({
    //     url: EndPoints.SETTING,
    // });

    const [leaderboard, leaderboardLoading, error, setLeaderboard, reFetch] = useApi<
        ApiResponse<LeaderBoardRes>
    >({
        url: EndPoints.FEED_LEADERBOARDS,
        requestConfig: {
            params: {
                sort_by: sortBy,
                start_date: startDate,
                end_date: endDate,
                team: teamFilter,
                badge: sortBy === 'badges' ? badgeId : '',
                filter: filterBy,
            },
        },
        // update: true,
    });

    const [department, setDepartment] = useState<ApiResponse<Department>>();
    const [team, setTeam] = useState<ApiResponse<Department>>();
    const [badge, setBadge] = useState<ApiResponse<Badge>>();

    // const [notifications, notiLoading, notiError, setNotifications, reFetchNotification] = useApi<
    //     ApiResponse<NotificationData>
    // >({
    //     url: EndPoints.NOTIFICATIONS,
    //     requestConfig: {
    //         params: {
    //             // is_read: popup && false,
    //         },
    //     },
    // });

    const fetchLeaderboard = useCallback(
        async (name?: string, value?: string) => {
            let page = 1;
            if (!value) {
                page = (leaderboard?.results?.length ?? 0) / 20 + 1;
                if (loading || !leaderboard?.next || !Number.isInteger(page)) return;
                setNextLoading(true);
            }
            const [res, err] = await makeApiRequest<ApiResponse<LeaderBoardRes>>({
                url: EndPoints.FEED_LEADERBOARDS,
                requestConfig: {
                    params: {
                        filter: name === 'filter' ? value : filterBy,
                        sort_by: name === 'sort_by' ? value : sortBy,
                        start_date: startDate,
                        end_date: endDate,
                        page: page,
                        team: name === 'team' ? value : teamFilter,
                        badge: name === 'badge' ? value : value !== 'points' ? badgeId : '',
                    },
                },
            });
            if (res) {
                if (page > 1) {
                    setLeaderboard((prv) => {
                        return {
                            ...prv,
                            ...res,
                            results: [...(prv?.results ?? []), ...res.results],
                        };
                    });
                } else {
                    setLeaderboard(res);
                }
            } else {
                Notification.error('Failed to fetch leaderboard.');
            }
            setNextLoading(false);
            setLoading(false);
            setFetchNext(false);
        },
        [
            badgeId,
            endDate,
            filterBy,
            leaderboard?.next,
            leaderboard?.results?.length,
            loading,
            setLeaderboard,
            sortBy,
            startDate,
            teamFilter,
        ],
    );

    const medalData = useMemo(() => {
        if (!leaderboard?.results?.length) return [];

        const topThree = leaderboard?.results.slice(0, 3);
        if (topThree.length >= 2) {
            [topThree[0], topThree[1]] = [topThree[1], topThree[0]]; // swap using array destructuring
        }
        return topThree;
    }, [leaderboard?.results]);

    const handleOpenEmp = useCallback(
        (id: string) => {
            if (userRole === UserRoles.ADMIN) {
                router.push(`/organisation/people/${id}/user-overview`);
            }
        },
        [router, userRole],
    );

    const handleSelectChange = useCallback(
        async (
            e: React.ChangeEvent<HTMLSelectElement> | React.ChangeEvent<HTMLInputElement>,
            selectName?: string,
        ) => {
            const name = selectName ?? e.target.name;
            const { value } = e.target;
            let checked = false;
            if (e.currentTarget instanceof HTMLInputElement) {
                checked = e.currentTarget.checked;
            }
            let apiParamName = name;

            if (name === 'sort_by') {
                setSortBy(value);
                if (value === 'points') {
                    setBadgeId('');
                }
            } else if (name === 'department') {
                apiParamName = 'filter';
                if (checked && value) {
                    setFilterBy(value);
                    const selectedDepartment = department?.results?.find(
                        (dep) => dep?.id === value,
                    );
                    setFilterTeam(selectedDepartment?.teams);
                } else {
                    setFilterTeam(undefined);
                    setFilterBy('');
                    reFetch();
                    return;
                }
            } else if (name === 'team') {
                if (checked && value) {
                    setTeamFilter(value);
                } else {
                    setTeamFilter('');
                    reFetch();
                    return;
                }
            } else if (name === 'badge') {
                if (checked && value) {
                    setBadgeId(value);
                } else {
                    setBadgeId('');
                    reFetch();
                    return;
                }
            } else {
                console.warn('Unhandled select change:', name);
                return;
            }

            setLoading(true);

            void fetchLeaderboard(apiParamName, value);
        },
        [department?.results, fetchLeaderboard, reFetch],
    );

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace') {
            e.preventDefault();
            if (values.length > 0) {
                setValues([]);
                setStartDate(null);
                setEndDate(null);
                reFetch();
            }
            if (inputRef.current) {
                inputRef.current.closeCalendar();
            }
        }
    };

    const getFormattedDates = (dates: (string | DateObject)[]) => {
        // return dates.map((date) => (date instanceof DateObject ? date.format('YYYY-MM-DD') : null));
        return dates.map((date) => (date instanceof DateObject ? new Date(date.toDate()) : null));
    };

    const toggleFullscreen = useCallback(() => {
        if (!document.fullscreenElement) {
            // if (fetchNext) {
            void fetchLeaderboard();
            // }
            document.documentElement
                .requestFullscreen()
                .catch((err) => console.error('Error entering fullscreen:', err));
        } else {
            document
                .exitFullscreen()
                .catch((err) => console.error('Error exiting fullscreen:', err));
        }
    }, [fetchLeaderboard]);

    const debouncedFunc = useDebounce(fetchLeaderboard, 500);

    const badgeImg = useCallback(
        (name: string) => {
            const bdImg = badge?.results?.find((bg) => bg.name.includes(name));
            return bdImg?.badge_photo;
        },
        [badge?.results],
    );

    const fetchData = useCallback(async (value: string, name: string) => {
        setSelectLoading(true);
        const url = name === 'team' ? EndPoints.PEOPLE_TEAMS : EndPoints.PEOPLE_DEPARTMENTS;
        const [res, err] = await makeApiRequest<ApiResponse<Team | Department | Badge>>({
            url: url,
            requestConfig: {
                params: {
                    search: value,
                },
            },
        });
        if (res) {
            setFilterItems((prev) => {
                return {
                    ...(prev ?? {}),
                    [name]: res as
                        | ApiResponse<Team | undefined>
                        | ApiResponse<Department | undefined>
                        | ApiResponse<Badge | undefined>,
                } as typeof prev;
            });
        }
        setSelectLoading(false);
    }, []);

    const debouncedFuncFetch = useDebounce(fetchData, 500);

    const handleSelectSearch = useCallback(
        (event: React.ChangeEvent<HTMLInputElement>) => {
            const { name, value } = event.target;
            void debouncedFuncFetch(value, name === 'filter' ? 'department' : name);
        },
        [debouncedFuncFetch],
    );

    const handleSelectItem = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { checked, value } = event.target;
        // setFilterValue(value);
    };

    const fetchNextPage = useCallback(async () => {
        if (!notifications?.next) return;
        const [res, err] = await makeApiRequest<ApiResponse<NotificationData>>({
            url: EndPoints.NOTIFICATIONS,
            requestConfig: {
                params: {
                    page: notiPageNo,
                },
            },
        });

        if (res) {
            setNotifications((prev) => ({
                ...res,
                results: [...(prev?.results ?? []), ...res.results],
            }));
        }
    }, [notiPageNo, notifications?.next, setNotifications]);

    const fetchDataOnClick = useCallback(async (value: string, name: string) => {
        // setLoading(true);
        setSelectLoading(true);
        const url =
            name === 'team'
                ? EndPoints.PEOPLE_TEAMS
                : name === 'badge'
                  ? EndPoints?.BADGES
                  : EndPoints.PEOPLE_DEPARTMENTS;
        const [res, err] = await makeApiRequest<ApiResponse<Team | Department | Badge>>({
            url: url,
            requestConfig: {
                params: {
                    search: value,
                },
            },
        });
        if (res) {
            setFilterItems((prev) => {
                return {
                    ...(prev ?? {}),
                    [name]: res as
                        | ApiResponse<Team | undefined>
                        | ApiResponse<Department | undefined>
                        | ApiResponse<Badge | undefined>,
                } as typeof prev;
            });
            if (name === 'department') {
                setDepartment(res as ApiResponse<Department>);
            } else if (name === 'badge') {
                setBadge(res as ApiResponse<Badge>);
            } else {
                setTeam(res as ApiResponse<Department>);
            }
        }
        setSelectLoading(false);
    }, []);

    const handleSelectClick = useCallback(
        (e: React.MouseEvent<HTMLDivElement>, name: FilterItemKey) => {
            if (!filterItems?.[name]) {
                void fetchDataOnClick('', name);
            }
        },
        [fetchDataOnClick, filterItems],
    );

    const handleScroll = () => {
        const element = scrollRef.current;
        if (!element) return;

        const scrollRight = element.scrollLeft + element.clientWidth;
        const scrollEnd = element.scrollWidth;
        if (scrollRight >= scrollEnd - 100) {
            // Call next page API if available
            if (notifications?.next) {
                setNotiPageNo((prv) => prv + 1);
                void fetchNextPage();
            }
        }
    };

    useEffect(() => {
        const fetchNotifications = async () => {
            setNotiLoading(true);
            const [res, err] = await makeApiRequest<ApiResponse<NotificationData>>({
                url: EndPoints.NOTIFICATIONS,
            });
            if (res) {
                setNotifications(res);
            } else {
                Notification.error('Failed to load notifications.');
            }
            setNotiLoading(false);
        };

        const fetchSettings = async () => {
            const [res, err] = await makeApiRequest<OrgSettingsPayload>({ url: EndPoints.SETTING });
            if (res) {
                setSettings(res);
            } else {
                Notification.error('Failed to load settings.');
            }
        };

        void fetchNotifications();
        void fetchSettings();
    }, []);

    useEffect(() => {
        if (startDate && endDate && inputRef.current) {
            setLoading(true);
            inputRef.current.closeCalendar();
        }
    }, [startDate, endDate]);

    useEffect(() => {
        if (fetchNext) {
            void fetchLeaderboard();
        }
    }, [fetchNext]);

    useEffect(() => {
        if (startDate && endDate) {
            void debouncedFunc('date', 'date');
        }
    }, [endDate, startDate]);

    useEffect(() => {
        let isAnimation = false;
        let leaderboardTimeout: NodeJS.Timeout;
        let animationTimeout: NodeJS.Timeout;

        const runAnimationCycle = () => {
            setShowAnimation(isAnimation);
            if (isAnimation) {
                leaderboardTimeout = setTimeout(() => {
                    isAnimation = false;
                    setShowAnimation(false);
                    runAnimationCycle();
                }, 33500);
            } else {
                animationTimeout = setTimeout(() => {
                    isAnimation = true;
                    setShowAnimation(true);
                    runAnimationCycle();
                }, 60000);
            }
        };

        if (isFullScreen) {
            runAnimationCycle();
        } else {
            isAnimation = false;
            setShowAnimation(false);
        }

        return () => {
            clearTimeout(leaderboardTimeout);
            clearTimeout(animationTimeout);
        };
    }, [isFullScreen]);

    useEffect(() => {
        if (leaderBoardResponse) {
            leaderBoardResponse.forEach((leader) => {
                if ((leaderboard?.results?.length ?? 0) > Number(leader.rank)) {
                    setIsPoperBlast(true);
                    setTimeout(() => {
                        setIsPoperBlast(false);
                    }, 5000);
                    setLeaderboard((prv) => {
                        if (!prv) return prv;

                        const oldResults = prv.results ?? [];
                        const updatedResults = [...oldResults];

                        const existingEntry = updatedResults.findIndex(
                            (item) => item.id === leader.id,
                        );
                        if (existingEntry !== -1) {
                            updatedResults.splice(existingEntry, 1);
                        }

                        updatedResults.splice(leader?.rank - 1, 0, leader);

                        const newResults = updatedResults.map((item, index) => ({
                            ...item,
                            rank: index + 1,
                        }));

                        return {
                            ...prv,
                            results: newResults,
                        };
                    });
                }
            });

            setLeaderBoardStore(undefined);
        }

        if (userNotification) {
            setNotifications((prv) => {
                if (!prv)
                    return {
                        count: 1,
                        next: '',
                        previous: '',
                        results: [
                            {
                                created_at: userNotification.created_at,
                                id: '',
                                is_read: false,
                                notification: userNotification,
                            },
                        ],
                    };
                return {
                    ...prv,
                    count: prv?.count + 1,
                    results: [
                        {
                            created_at: userNotification.created_at,
                            id: '',
                            is_read: false,
                            notification: userNotification,
                        },
                        ...prv?.results,
                    ],
                };
            });
            setUserNotification(undefined);
        }
    }, [leaderBoardResponse, userNotification]);

    return (
        <div className={cx(styles.root, { [styles.rootFull]: isFullScreen })}>
            <div className={styles.animationLayerWrapper}>
                <div
                    className={cx(styles.fadeLayer, {
                        [styles.fadeOut]: showAnimation,
                        [styles.fadeIn]: !showAnimation,
                    })}
                >
                    <div
                        className={cx(styles.rootHeader, {
                            [styles.rootHeaderFull]: isFullScreen,
                        })}
                    >
                        <header
                            className={styles.marquee}
                            ref={scrollRef}
                            onScroll={handleScroll}
                            style={{ display: 'flex', overflowX: 'auto', gap: '16px' }}
                        >
                            {notiLoading &&
                                [...Array(10)].map((_, idx) => (
                                    <Skeleton.Container svgHeight={87} key={idx}>
                                        <Skeleton.Image width={250} height={87} />
                                    </Skeleton.Container>
                                ))}
                            <div className={styles.track}>
                                {notifications?.results &&
                                    [...notifications?.results, ...notifications?.results].map(
                                        (item, idx) => (
                                            <NotificationCard index={idx} item={item} key={idx} />
                                        ),
                                    )}
                            </div>
                        </header>
                    </div>
                    <div
                        ref={scrollContainerRef}
                        className={cx(styles.rootBodyleft, {
                            [styles.rootBodyleftFull]: isFullScreen,
                        })}
                    >
                        <div className={styles.rootLeft}>
                            <Card
                                style={{ background: `url(${LeaderBoardBackground?.src})` }}
                                className={styles.rootLeftMedal}
                            >
                                <div className={styles.rootLeftMedalBtn}>
                                    `{' '}
                                    {!isFullScreen && (
                                        <Button
                                            className={styles.rootLeftMedalMedalFullscreen}
                                            onClick={toggleFullscreen}
                                        >
                                            <IconFullScreen />
                                        </Button>
                                    )}
                                </div>
                                <div>
                                    <NewTopThree
                                        userRole={userRole}
                                        handleOpenEmp={handleOpenEmp}
                                        sortBy={sortBy}
                                        medalData={medalData}
                                    />
                                </div>
                            </Card>
                            <Card className={styles.rootLeftLeaderboard}>
                                {!isFullScreen && (
                                    <header className={styles.rootBodyHeader}>
                                        <span>
                                            {leaderboard?.results?.length
                                                ? `showing ${leaderboard?.results?.length}/${leaderboard?.count} entries`
                                                : 'no entries'}
                                        </span>
                                        <div className={styles.rootBodyHeaderRight}>
                                            <Select name="sort_by" onChange={handleSelectChange}>
                                                <Select.Option value="badges">Badges</Select.Option>
                                                <Select.Option value="points">Points</Select.Option>
                                            </Select>
                                            <div className={styles.rootBodyHeaderRightDatepicker}>
                                                <DatePicker
                                                    ref={inputRef}
                                                    placeholder={'Select date range filter'}
                                                    value={values}
                                                    onChange={(newValue) => {
                                                        setValues(newValue);
                                                        const [start, end] =
                                                            getFormattedDates(newValue);
                                                        setStartDate(start);
                                                        setEndDate(end);
                                                    }}
                                                    range
                                                    render={(value, openCalendar) => {
                                                        return (
                                                            <div
                                                                className={styles.rootInputWrapper}
                                                            >
                                                                <input
                                                                    className={styles.rootInput}
                                                                    value={value}
                                                                    placeholder="Select date range filter"
                                                                    onClick={openCalendar}
                                                                    onKeyDown={handleKeyDown}
                                                                    readOnly
                                                                />
                                                                {value.length > 1 && (
                                                                    <button
                                                                        type="button"
                                                                        className={
                                                                            styles.rootClearButton
                                                                        }
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            setValues(['', '']);
                                                                            setStartDate(null);
                                                                            setEndDate(null);
                                                                            reFetch();
                                                                        }}
                                                                    >
                                                                        &#x2715;
                                                                    </button>
                                                                )}
                                                            </div>
                                                        );
                                                    }}
                                                />
                                            </div>
                                            <div
                                                className={styles.rootBodyHeaderRightMultiselect}
                                                onClick={(e) => handleSelectClick(e, 'department')}
                                            >
                                                <Multiselect
                                                    isLoading={selectLoading}
                                                    currentSelection={selectedOptions<Department>(
                                                        (
                                                            filterItems?.department?.results ??
                                                            department?.results ??
                                                            []
                                                        ).filter(
                                                            (item): item is Department =>
                                                                item !== undefined,
                                                        ),
                                                        [filterBy],
                                                    )}
                                                    searchProps={{
                                                        searchPlaceholder: 'search department',
                                                        onSearchValueChange: handleSelectSearch,
                                                        searchInputName: 'filter',
                                                    }}
                                                    popoverProps={{ isFullWidth: true }}
                                                    placeholder={`Select department`}
                                                >
                                                    <Multiselect.Option
                                                        itemId={''}
                                                        value={''}
                                                        label={'All departments'}
                                                        onSelectItem={(e) =>
                                                            handleSelectChange(e, 'department')
                                                        }
                                                        isChecked={filterBy === ''}
                                                    />
                                                    {(
                                                        filterItems?.department?.results ??
                                                        department?.results
                                                    )?.map((depa) => (
                                                        <Multiselect.Option
                                                            key={depa?.id}
                                                            itemId={depa?.id ?? ''}
                                                            value={depa?.id ?? ''}
                                                            label={depa?.name ?? ''}
                                                            onSelectItem={(e) =>
                                                                handleSelectChange(e, 'department')
                                                            }
                                                            isChecked={filterBy === depa?.id}
                                                        />
                                                    ))}
                                                </Multiselect>
                                            </div>
                                            <div
                                                className={styles.rootBodyHeaderRightMultiselect}
                                                onClick={(e) => handleSelectClick(e, 'team')}
                                            >
                                                <Multiselect
                                                    isLoading={selectLoading}
                                                    currentSelection={selectedOptions<Team>(
                                                        (
                                                            filterTeam ??
                                                            filterItems?.team?.results ??
                                                            team?.results ??
                                                            []
                                                        ).filter(
                                                            (item): item is Team =>
                                                                item !== undefined,
                                                        ),
                                                        [teamFilter],
                                                    )}
                                                    searchProps={{
                                                        searchPlaceholder: 'search team',
                                                        onSearchValueChange: handleSelectSearch,
                                                        searchInputName: 'team',
                                                    }}
                                                    popoverProps={{ isFullWidth: true }}
                                                    placeholder={`Select team`}
                                                >
                                                    <Multiselect.Option
                                                        itemId={''}
                                                        value={''}
                                                        label={'All teams'}
                                                        onSelectItem={(e) =>
                                                            handleSelectChange(e, 'team')
                                                        }
                                                        isChecked={teamFilter === ''}
                                                    />
                                                    {(
                                                        filterTeam ??
                                                        filterItems?.team?.results ??
                                                        team?.results
                                                    )?.map((team) => (
                                                        <Multiselect.Option
                                                            key={team?.id}
                                                            itemId={team?.id ?? ''}
                                                            value={team?.id ?? ''}
                                                            label={team?.name ?? ''}
                                                            onSelectItem={(e) =>
                                                                handleSelectChange(e, 'team')
                                                            }
                                                            isChecked={teamFilter === team?.id}
                                                        />
                                                    ))}
                                                </Multiselect>
                                            </div>

                                            {sortBy === 'badges' && (
                                                <div
                                                    className={
                                                        styles.rootBodyHeaderRightMultiselect
                                                    }
                                                    onClick={(e) => handleSelectClick(e, 'badge')}
                                                >
                                                    <Multiselect
                                                        currentSelection={selectedOptions<Badge>(
                                                            (
                                                                filterItems?.badge?.results ??
                                                                badge?.results ??
                                                                []
                                                            ).filter(
                                                                (item): item is Badge =>
                                                                    item !== undefined,
                                                            ),
                                                            [badgeId],
                                                        )}
                                                        searchProps={{
                                                            searchPlaceholder: 'search badge',
                                                            onSearchValueChange: handleSelectSearch,
                                                            searchInputName: 'badge',
                                                        }}
                                                        popoverProps={{ isFullWidth: true }}
                                                        isLoading={selectLoading}
                                                        placeholder={`Select badge`}
                                                    >
                                                        <Multiselect.Option
                                                            itemId={''}
                                                            value={''}
                                                            label={'All badges'}
                                                            onSelectItem={(e) =>
                                                                handleSelectChange(e, 'badge')
                                                            }
                                                            isChecked={badgeId === ''}
                                                        />
                                                        {(
                                                            filterItems?.badge?.results ??
                                                            badge?.results
                                                        )?.map((badge) => (
                                                            <Multiselect.Option
                                                                key={badge?.id}
                                                                itemId={badge?.name ?? ''}
                                                                value={badge?.id ?? ''}
                                                                label={badge?.name ?? ''}
                                                                onSelectItem={(e) =>
                                                                    handleSelectChange(e, 'badge')
                                                                }
                                                                isChecked={badgeId === badge?.id}
                                                            />
                                                        ))}
                                                    </Multiselect>
                                                </div>
                                            )}
                                        </div>
                                    </header>
                                )}
                                {leaderboard?.results?.length === 0 &&
                                    !loading &&
                                    !leaderboardLoading && (
                                        <EmptyTransaction
                                            text1={' Leaderboard data is not available'}
                                        />
                                    )}
                                {leaderboardLoading || loading ? (
                                    <Skeleton.Row rowCount={20} columnCount={5} />
                                ) : (
                                    leaderboard?.results?.slice(3)?.map((leader, idx) => (
                                        <div
                                            className={styles.rootLeftLeaderboardRows}
                                            key={leader.id}
                                        >
                                            <div className={styles.rootLeftLeaderboardRowsLeft}>
                                                <div
                                                    className={
                                                        styles.rootLeftLeaderboardRowsLeftPosition
                                                    }
                                                >
                                                    {idx + 4}
                                                </div>
                                                <div
                                                    className={
                                                        styles.rootLeftLeaderboardRowsLeftName
                                                    }
                                                >
                                                    <UserName
                                                        name={leader?.name}
                                                        id={leader?.id}
                                                        image={
                                                            user?.id === leader?.id
                                                                ? (userImage ??
                                                                  leader?.profile_image)
                                                                : leader?.profile_image
                                                        }
                                                        isImage={true}
                                                        email={
                                                            sortBy === 'points'
                                                                ? `${leader?.total_points.toString()} points`
                                                                : `${leader?.total_badges_received?.toString()} badges`
                                                        }
                                                    />
                                                </div>
                                            </div>
                                            <div className={styles.rootLeftLeaderboardRowsRight}>
                                                {leader?.badges?.slice(0, 4)?.map((bad, idx) => (
                                                    <span
                                                        key={idx}
                                                        className={
                                                            styles.rootLeftLeaderboardRowsRightImages
                                                        }
                                                    >
                                                        <UserAvatar
                                                            profile_image={bad?.badge_photo}
                                                        />
                                                        <span>{bad?.count}</span>
                                                    </span>
                                                ))}
                                                {/* {leader?.badges?.length > 4 && <>...</>} */}
                                            </div>
                                        </div>
                                    ))
                                )}
                                {nextLoading && (
                                    <div className={styles.rootBodyBodyLoading}>
                                        <Spinner variant="primary" size={'large'} />
                                    </div>
                                )}
                            </Card>
                        </div>
                        <div
                            className={cx(styles.rootRight, {
                                [styles.rootRightFull]: isFullScreen,
                            })}
                        >
                            <Carousel
                                interval={6000}
                                employee={leaderboard?.results?.slice(0, 3)}
                            />
                        </div>
                    </div>
                </div>
                {showAnimation && (
                    <div
                        className={cx(styles.fadeLayer, {
                            [styles.fadeOut]: !showAnimation,
                            [styles.fadeIn]: showAnimation,
                        })}
                    >
                        {/*<div className={styles.rootAnimation}>*/}
                        <iframe
                            className={cx(styles.rootAnimationVideo, {
                                [styles.rootAnimationVideoFull]: isFullScreen,
                            })}
                            src={settings?.image_gallery}
                            allowFullScreen
                        ></iframe>
                        {/*</div>*/}
                    </div>
                )}
            </div>
            {isPoperBlast && (
                <div className={styles.rootParty}>
                    <PartyBlast showControls />
                </div>
            )}
        </div>
    );
};

export default Page;
