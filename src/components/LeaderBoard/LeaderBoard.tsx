import React, { useEffect, useMemo, useState } from 'react';
import Card from '@components/Card/Card';
import styles from './LeaderBoard.module.scss';
import NoLeaderBoard from '../../app/feed/NoLeaderBoard/NoLeaderBoard';
import Link from 'next/link';
import { EndPoints, Pages } from '@common/enum';
import { ApiResponse, LeaderBoardRes } from '@common/types/apiDataTypes';
import SkeletonCard from '@components/ui/SkeletonCard/SkeletonCard';
import UserName from '@components/UserName/UserName';
import miscStore from '@store/miscStore';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { ArrowDownIcon, ArrowUpIcon } from '@contentful/f36-icons';
import AvatarPlaceholder from '@components/AvatarPlaceholder/AvatarPalceholder';
import Image from 'next/image';
import { Trophy } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface LeaderBoardProps {
    badge?: string;
    showLink?: boolean;
}

const LeaderBoard: React.FC<LeaderBoardProps> = ({ badge, showLink }) => {
    const router = useRouter();
    const leaderBoardResponse = miscStore((state) => state.leaderBoard);
    const [leaderboard, setLeaderboard] = useState<ApiResponse<LeaderBoardRes>>();
    const [loading, setLoading] = useState(false);

    const entries = useMemo(() => {
        return leaderboard?.results?.slice(0, 6);
    }, [leaderboard]);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const [leaderboardRes] = await makeApiRequest<ApiResponse<LeaderBoardRes> | undefined>({
                url: EndPoints.FEED_LEADERBOARDS,
                requestConfig: {
                    params: {
                        sort_by: 'badges',
                        badge_id: badge,
                    },
                },
            });

            if (leaderboardRes) {
                setLeaderboard(leaderboardRes);
            }
            setLoading(false);
        };
        void fetchData();
    }, [badge]);

    useEffect(() => {
        if (leaderBoardResponse) {
            leaderBoardResponse.forEach((leader) => {
                if ((leaderboard?.results?.length ?? 0) > Number(leader.rank)) {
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
        }
    }, [leaderBoardResponse, leaderboard?.results?.length, setLeaderboard]);

    if (loading) {
        return <SkeletonCard minHeight="400px" />;
    }

    return (
        <Card className={styles.root}>
            <header className={styles.rootHeader}>
                <div className={styles.rootHeaderContent}>
                    <div className={styles.rootHeaderContentTitleSection}>
                        <span className={styles.rootHeaderContentTitleSectionTrophyIcon}>
                            <Trophy size={20} color="orange" />
                        </span>
                        <span className={styles.rootHeaderContentTitleSectionTitle}>
                            Leaderboard
                        </span>
                    </div>
                    {showLink && (
                        <Link
                            href={Pages.NEW_LEADERBOARDS}
                            className={styles.rootHeaderContentSeeAllLink}
                        >
                            <span>See All</span>
                            <span className={styles.rootHeaderContentSeeAllLinkArrowIcon}>→</span>
                        </Link>
                    )}
                </div>
            </header>

            {!entries?.length ? (
                <NoLeaderBoard />
            ) : (
                <div className={styles.rootBody}>
                    <div className={styles.rootBodyTopthree}>
                        {entries?.[1] && (
                            <div
                                onClick={() =>
                                    router.push(
                                        `/organisation/people/${entries?.[1]?.id}/user-overview`,
                                    )
                                }
                                className={styles.rootBodyTopthreeSecond}
                            >
                                {entries?.[1]?.profile_image ? (
                                    <Image
                                        src={entries?.[1]?.profile_image}
                                        alt={entries?.[1]?.name}
                                        width={70}
                                        height={70}
                                    />
                                ) : (
                                    <AvatarPlaceholder
                                        className={styles.rootBodyTopthreeTwoAvatar}
                                        name={entries?.[1]?.name}
                                    />
                                )}

                                <span className={styles.rootBodyTopthreeName}>
                                    {entries?.[1]?.name}
                                </span>
                                <span>{entries?.[1]?.total_badges_received}</span>
                            </div>
                        )}{' '}
                        {entries?.[0] && (
                            <div
                                onClick={() =>
                                    router.push(
                                        `/organisation/people/${entries?.[0]?.id}/user-overview`,
                                    )
                                }
                                className={styles.rootBodyTopthreeFirst}
                            >
                                {entries?.[0]?.profile_image ? (
                                    <Image
                                        src={entries?.[0]?.profile_image}
                                        alt={entries?.[0]?.name}
                                        width={80}
                                        height={80}
                                    />
                                ) : (
                                    <AvatarPlaceholder
                                        className={styles.rootBodyTopthreeOneAvatar}
                                        name={entries?.[0]?.name}
                                    />
                                )}
                                <span className={styles.rootBodyTopthreeName}>
                                    {entries?.[0]?.name}
                                </span>
                                <span>{entries?.[0]?.total_badges_received}</span>
                            </div>
                        )}{' '}
                        {entries?.[2] && (
                            <div
                                onClick={() =>
                                    router.push(
                                        `/organisation/people/${entries?.[2]?.id}/user-overview`,
                                    )
                                }
                                className={styles.rootBodyTopthreeSecond}
                            >
                                {entries?.[2]?.profile_image ? (
                                    <Image
                                        src={entries?.[2]?.profile_image}
                                        alt={entries?.[2]?.name}
                                        width={60}
                                        height={60}
                                    />
                                ) : (
                                    <AvatarPlaceholder
                                        className={styles.rootBodyTopthreeThreeAvatar}
                                        name={entries?.[2]?.name}
                                    />
                                )}
                                <span className={styles.rootBodyTopthreeName}>
                                    {entries?.[2]?.name}
                                </span>
                                <span>{entries?.[2]?.total_badges_received}</span>
                            </div>
                        )}
                    </div>
                    <div className={styles.rootBodyElements}>
                        {entries?.slice(3).map((item, index) => (
                            <div className={styles.rootBodyElement}>
                                <div className={styles.rootBodyElementRank}>
                                    <span>
                                        {item?.prev_rank != null &&
                                            (item?.prev_rank < item?.rank ? (
                                                <ArrowUpIcon />
                                            ) : (
                                                <ArrowDownIcon />
                                            ))}
                                    </span>
                                    <span>{index + 4}</span>
                                </div>
                                <div className={styles.rootBodyElementUserName}>
                                    <UserName
                                        name={item?.name}
                                        image={item?.profile_image}
                                        isImage={true}
                                        id={item?.id}
                                        email={'Software Developer'}
                                    />
                                </div>
                                <div className={styles.rootBodyElementRankSection}>
                                    <span className={styles.rootBodyElementRankSectionRankNumber}>
                                        {item?.total_badges_received}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </Card>
    );
};

export default LeaderBoard;
