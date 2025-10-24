'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Select, Skeleton, Spinner } from '@contentful/f36-components';
import { ChevronLeftIcon } from '@contentful/f36-icons';
import { useRouter } from 'next/navigation';
import IconFullScreen from '@assets/ic-fullscreen.svg';
import IconExitFullScreen from '@assets/ic-exit-fullscreen.svg';
import { StaticImageData } from 'next/image';
import cx from 'classnames';
import Card from '@components/Card/Card';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import { ApiResponse, Department, LeaderBoardRes } from '@common/types/apiDataTypes';
import { EndPoints, UserRoles } from '@common/enum';
import styles from './leaderboards.module.scss';
import EmptyTransaction from '@components/EmptyTransaction/EmptyTransaction';
import miscStore from '@store/miscStore';
import useInfinityScrolling from '@hooks/infiniteScrolling';
import Notification from '@components/Notification';
import DatePicker, { DateObject } from 'react-multi-date-picker';
import UserName from '@components/UserName/UserName';
import userStore from '@store/userStore';
import { useDebounce } from '@hooks/useDebounce';
import TopThree from './TopThree/TopThree';

interface MedalProps {
    img: StaticImageData;
    classNames: string;
    leader: LeaderBoardRes;
    index: number;
}

const Page = () => {
    const router = useRouter();
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const userRoles = userStore((state) => state.user_role);

    const [department] = useApi<ApiResponse<Department>>({ url: EndPoints.PEOPLE_DEPARTMENTS });
    const [team] = useApi<ApiResponse<Department>>({ url: EndPoints.PEOPLE_TEAMS });
    const [badge] = useApi<ApiResponse<Department>>({ url: EndPoints.BADGES });

    const isFullScreen = miscStore((state) => state.isFullscreen);
    const leaderBoardResponse = miscStore((state) => state.leaderBoard);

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
    useInfinityScrolling({ scrollContainerRef, fetchNext, setFetchNext });

    const [leaderboard, leaderboardLoading, _, setLeaderboard, reFetch] = useApi<
        ApiResponse<LeaderBoardRes>
    >({
        url: EndPoints.FEED_LEADERBOARDS,
        requestConfig: {
            params: {
                sort_by: sortBy,
                startDate: startDate,
                endDate: endDate,
                team: teamFilter,
                badge: sortBy === 'badges' ? badgeId : '',
            },
        },
        // update: true,
    });

    const getFormattedDates = (dates: (string | DateObject)[]) => {
        // return dates.map((date) => (date instanceof DateObject ? date.format('YYYY-MM-DD') : null));
        return dates.map((date) => (date instanceof DateObject ? new Date(date.toDate()) : null));
    };

    const fetchLeaderboard = useCallback(
        async (name?: string, value?: string) => {
            let page = 1;
            if (!value) {
                page = (leaderboard?.results?.length ?? 0) / 10 + 1;
                if (loading || !leaderboard?.next || !Number.isInteger(page)) return;
                setNextLoading(true);
            }
            const [res] = await makeApiRequest<ApiResponse<LeaderBoardRes>>({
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

    const handleOpenEmp = useCallback(
        (id: string) => {
            if (userRoles === UserRoles.ADMIN) {
                router.push(`/organisation/people/${id}/user-overview`);
            }
        },
        [router, userRoles],
    );

    const inputRef = useRef<any>(null);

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
    // const handleDateSelect = useCallback((e:) => {}, []);

    const handleSelectChange = useCallback(
        async (e: React.ChangeEvent<HTMLSelectElement>) => {
            const { name, value } = e.target;
            if (name === 'sort_by') {
                setSortBy(e.target.value);
                if (value === 'points') {
                    setBadgeId('');
                }
            } else if (name === 'team') {
                if (value) {
                    setTeamFilter(e.target.value);
                } else {
                    setFetchNext(false);
                    setTeamFilter('');
                    reFetch();
                    return;
                }
            } else if (name === 'badge') {
                if (value) {
                    setBadgeId(e.target.value);
                } else {
                    setFetchNext(false);
                    setBadgeId('');
                    reFetch();
                    return;
                }
            } else {
                if (value) {
                    setFilterBy(e.target.value);
                } else {
                    setFetchNext(false);
                    setFilterBy('');
                    reFetch();
                    return;
                }
            }
            setLoading(true);

            void fetchLeaderboard(name, value);
        },
        [fetchLeaderboard, reFetch],
    );

    const medalData = useMemo(() => {
        if (!leaderboard?.results?.length) return [];

        const topThree = leaderboard?.results.slice(0, 3);
        if (topThree.length >= 2) {
            [topThree[0], topThree[1]] = [topThree[1], topThree[0]]; // swap using array destructuring
        }
        return topThree;
    }, [leaderboard?.results]);

    const debouncedFunc = useDebounce(fetchLeaderboard, 500);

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

    // if (leaderboard?.results?.length === 0 && !loading && !leaderboardLoading) {
    //     return <EmptyTransaction text1={' Leaderboard data is not available'} />;
    // }

    return (
        <div
            ref={scrollContainerRef}
            className={cx(styles.root, { [styles.rootFullScreen]: isFullScreen })}
        >
            <div className={styles.rootTop}>
                <div className={styles.rootTopBtn}>
                    <Button className={styles.rootTopMedalBack} onClick={router.back}>
                        <ChevronLeftIcon variant={'secondary'} />
                    </Button>
                </div>
                {leaderboardLoading ? (
                    <div className={styles.rootTopMedal}>
                        <Skeleton.Container svgWidth={150}>
                            <Skeleton.Image width={150} height={150} />
                        </Skeleton.Container>
                        <Skeleton.Container svgWidth={150}>
                            <Skeleton.Image width={150} height={150} />
                        </Skeleton.Container>
                        <Skeleton.Container svgWidth={150}>
                            <Skeleton.Image width={150} height={150} />
                        </Skeleton.Container>
                    </div>
                ) : (
                    <TopThree
                        medalData={medalData}
                        handleOpenEmp={handleOpenEmp}
                        sortBy={sortBy}
                        userRole={userRoles}
                    />
                )}
                <div className={styles.rootTopBtn}>
                    <Button
                        className={styles.rootTopMedalFullscreen}
                        onClick={toggleFullscreen.bind(null)}
                    >
                        {isFullScreen ? (
                            <IconExitFullScreen variant={'secondary'} />
                        ) : (
                            <IconFullScreen variant={'secondary'} />
                        )}
                    </Button>
                </div>
            </div>
            <Card
                className={cx({
                    [styles.rootFull]: isFullScreen,
                    [styles.rootBody]: !isFullScreen,
                })}
            >
                {!isFullScreen && (
                    <header className={styles.rootBodyHeader}>
                        <span>
                            {leaderboard?.results?.length
                                ? `showing ${leaderboard?.results?.length} entries`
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
                                        const [start, end] = getFormattedDates(newValue);
                                        setStartDate(start);
                                        setEndDate(end);
                                    }}
                                    range
                                    render={(value, openCalendar) => {
                                        return (
                                            <div className={styles.rootInputWrapper}>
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
                                                        className={styles.rootClearButton}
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
                            <Select name="filter" onChange={handleSelectChange}>
                                <Select.Option value="">Select Department</Select.Option>
                                {department?.results.map((dept) => (
                                    <Select.Option key={dept?.id} value={dept?.id}>
                                        {dept?.name}
                                    </Select.Option>
                                ))}
                            </Select>
                            <Select name="team" onChange={handleSelectChange}>
                                <Select.Option value="">Select Team</Select.Option>
                                {team?.results.map((team) => (
                                    <Select.Option key={team?.id} value={team?.id}>
                                        {team?.name}
                                    </Select.Option>
                                ))}
                            </Select>
                            {sortBy === 'badges' && (
                                <Select name="badge" onChange={handleSelectChange}>
                                    <Select.Option value="">Select Badge</Select.Option>
                                    {badge?.results.map((bad) => (
                                        <Select.Option key={bad?.id} value={bad?.id}>
                                            {bad?.name}
                                        </Select.Option>
                                    ))}
                                </Select>
                            )}

                            {/*<Select>*/}
                            {/*    <Select.Option value="optionOne">Month to date</Select.Option>*/}
                            {/*    <Select.Option value="optionTwo">Developer Team</Select.Option>*/}
                            {/*</Select>*/}
                        </div>
                    </header>
                )}

                <div className={styles.rootBodyBody}>
                    <header className={styles.rootBodyBodyHeader}>
                        <span>Position</span>
                        <span>Name</span>
                        <span>Department</span>
                        <span>Designation</span>
                        <span>Team</span>
                        <span> {sortBy === 'points' ? 'Points Earned' : 'Badges Earned'}</span>
                    </header>
                    {leaderboard?.results?.length === 0 && !loading && !leaderboardLoading && (
                        <EmptyTransaction text1={' Leaderboard data is not available'} />
                    )}
                    {leaderboardLoading || loading ? (
                        <Skeleton.Row rowCount={20} columnCount={5} />
                    ) : (
                        leaderboard?.results?.slice(3)?.map((leader, idx) => (
                            <div key={leader?.id} className={styles.rootBodyBodyItem}>
                                <div className={styles.rootBodyBodyItemElement}>
                                    <span> {idx < 9 ? `0${idx + 4}` : idx + 1}</span>
                                    {/*<PercentageChange*/}
                                    {/*    value={parseInt(leader?.position)}*/}
                                    {/*    up={parseInt(leader?.position) >= 0}*/}
                                    {/*    percentageIcon={false}*/}
                                    {/*/>*/}
                                </div>
                                <span className={styles.rootBodyBodyItemElement}>
                                    <UserName
                                        name={leader?.name}
                                        id={leader?.id}
                                        image={leader?.profile_image}
                                        isImage
                                    />
                                </span>
                                <span className={styles.rootBodyBodyItemElement}>
                                    {leader?.departments?.name ?? 'NA'}
                                </span>
                                <span className={styles.rootBodyBodyItemElement}>
                                    {leader?.job_title ?? 'NA'}
                                </span>
                                <span className={styles.rootBodyBodyItemElement}>
                                    {leader?.teams?.name ?? 'NA'}
                                </span>
                                <span className={styles.rootBodyBodyItemElement}>
                                    {sortBy === 'points'
                                        ? leader?.total_points
                                        : leader?.total_badges_received}
                                </span>
                            </div>
                        ))
                    )}{' '}
                    {nextLoading && (
                        <div className={styles.rootBodyBodyLoading}>
                            <Spinner variant="primary" size={'large'} />
                        </div>
                    )}
                </div>
            </Card>
        </div>
    );
};

export default Page;
