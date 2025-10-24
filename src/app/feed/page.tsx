'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PointsOwned from '@components/PointsOwned/PointsOwned';
import LeaderBoard from '@components/LeaderBoard/LeaderBoard';
import FeedContainer from './FeedContainer/FeedContainer';
import styles from './Feed.module.scss';
import userStore from '../../stores/userStore';
import {
    ApiResponse,
    AppreciationPost,
    BadgeResponse,
    Banner,
    FeedResponse,
    ReactionRes,
} from '@common/types/apiDataTypes';
import { EndPoints, Permissions } from '@common/enum';
import feedStore from '@store/feedStore';
import { hasPermission } from '@common/utils';
import useInfinityScrolling from '@hooks/infiniteScrolling';
import Image from 'next/image';
import Carousel from '@components/ImageCarousle/Carousel';
import IcUser from '/public/assets/ic-user-placeholder.webp';
import miscStore from '@store/miscStore';
import NewSendAppreciation from './SendAppreciation/NewSendAppreciation';
import DailyCalender from '@components/DailyCalender/DailyCalender';
import AvatarPalceholder from '@components/AvatarPlaceholder/AvatarPalceholder';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';

interface FeedPage {
    appreciations: FeedResponse;
    birthdays_counts: {
        count: number;
        today_count: number;
    };
    work_anniversary_counts: {
        count: number;
        today_count: number;
    };
    badges: BadgeResponse;
    carousel_images: ApiResponse<Banner>;
    reaction_types: ReactionRes;
}

const Feed = () => {
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const userImage = miscStore((state) => state.userImage);

    const user = userStore((state) => state);

    const [badges, setBadges] = useState<BadgeResponse>();
    const [banner, setBanner] = useState<ApiResponse<Banner>>();
    const [feed, setFeed] = useState<FeedResponse>();
    const [reactions, setReactions] = useState<ReactionRes>();
    const [refetch, setRefetch] = useState(false);
    const [l, setLoading] = useState(false);
    const [birthday_count, setBirthdayCount] = useState(0);
    const [work_anniversaries_count, setWorkAnniversariesCount] = useState(0);
    // const [FeedPageRes] = useApi<FeedPage>({ url: '/feed', method: 'GET' });
    // console.log('feedPAge==============', FeedPageRes);
    // const [banner] = useApi<ApiResponse<Banner>>({
    //     url: EndPoints.SETTING_BANNER,
    // });
    // const [feed, l, feedError, setFeed, refetch] = useApi<FeedResponse>({
    //     url: EndPoints.FEED_APPRECIATIONS,
    // });
    // const [reactions] = useApi<ReactionRes>({
    //     method: 'GET',
    //     url: EndPoints.NEW_FEED_APPRECIATIONS_REACT,
    // });

    const setFilterValue = feedStore((state) => state.setFilterValue);
    const setSearchValue = feedStore((state) => state.setSearchValue);
    const searchValue = feedStore((state) => state.searchValue);
    const fetchNext = feedStore((state) => state.fetchNext);
    const setFetchNext = feedStore((state) => state.setFetchNext);

    useInfinityScrolling({ scrollContainerRef, fetchNext, setFetchNext });

    const imageSlides = useMemo(() => {
        return banner?.results as Banner[];
    }, [banner]);

    const handleChangeInput = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const value = e.target.value;
            setSearchValue(value);
        },
        [setSearchValue],
    );

    const handleOnChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const value = e.target.value;
        setFilterValue(value);
    };

    useEffect(() => {
        const fetchAllPageData = async () => {
            setLoading(true);

            // const [feedRes, bannerRes, reactionsRes, badgeRes] = await Promise.all([
            //     makeApiRequest<FeedResponse>({ url: EndPoints.FEED_APPRECIATIONS }),
            //     makeApiRequest<ApiResponse<Banner>>({ url: EndPoints.SETTING_BANNER }),
            //     makeApiRequest<ReactionRes>({ url: EndPoints.NEW_FEED_APPRECIATIONS_REACT }),
            //     makeApiRequest<BadgeResponse>({ url: EndPoints.BADGES }),
            // ]);
            //
            // if (feedRes[0]) setFeed(feedRes[0]);
            // if (bannerRes[0]) setBanner(bannerRes[0]);
            // if (reactionsRes[0]) setReactions(reactionsRes[0]);
            // if (badgeRes[0]) setBadges(badgeRes[0]);

            setLoading(true);

            const [feedRes] = await makeApiRequest<FeedPage>({ url: '/feed' });
            if (feedRes) {
                if (feedRes.appreciations) setFeed(feedRes.appreciations);
                if (feedRes.badges) setBadges(feedRes.badges);
                if (feedRes.carousel_images) setBanner(feedRes.carousel_images);
                if (feedRes.reaction_types) setReactions(feedRes.reaction_types);
                setBirthdayCount(feedRes?.birthdays_counts?.count ?? 0);
                setWorkAnniversariesCount(feedRes?.work_anniversary_counts?.count ?? 0);
            }

            setLoading(false);
        };

        void fetchAllPageData();
    }, []);

    useEffect(() => {
        if (refetch) {
            const fetch = async () => {
                setLoading(true);
                const [feedRes] = await makeApiRequest<FeedResponse>({
                    url: EndPoints.FEED_APPRECIATIONS,
                });
                if (feedRes) {
                    setFeed(feedRes);
                }
                setLoading(false);
                setRefetch(false);
            };

            void fetch();
        }
    }, [refetch]);

    // useEffect(() => {
    //     const fetchData = async () => {
    //         setLoading(true);
    //         console.log('feed timing start ', new Date());
    //         const [feedRes] = await makeApiRequest<FeedResponse>({
    //             url: EndPoints.FEED_APPRECIATIONS,
    //         });
    //
    //         console.log('feed timing end ', new Date());
    //         if (feedRes) {
    //             setFeed(feedRes);
    //         }
    //         setLoading(false);
    //         if (!refetch) {
    //             console.log('Banner timing start ', new Date());
    //             const [bannerRes] = await makeApiRequest<ApiResponse<Banner>>({
    //                 url: EndPoints.SETTING_BANNER,
    //             });
    //             console.log('Banner timing end ', new Date());
    //             if (bannerRes) {
    //                 setBanner(bannerRes);
    //             }
    //         }
    //     };
    //     void fetchData();
    //     setRefetch(false);
    // }, [refetch]);
    //
    // useEffect(() => {
    //     const fetchData = async () => {
    //         // const [badgeRes] = await makeApiRequest<BadgeResponse | undefined>({
    //         //     url: EndPoints.BADGES,
    //         // });
    //         // if (badgeRes) {
    //         //     setBadges(badgeRes);
    //         // }
    //         console.log('Reaction timing start ', new Date());
    //
    //         const [reactionsRes] = await makeApiRequest<ReactionRes>({
    //             url: EndPoints.NEW_FEED_APPRECIATIONS_REACT,
    //         });
    //         console.log('Reaction timing end ', new Date());
    //         if (reactionsRes) {
    //             setReactions(reactionsRes);
    //         }
    //     };
    //     void fetchData();
    //     setRefetch(false);
    // }, [refetch]);

    return (
        <div ref={scrollContainerRef} className={styles.root}>
            <div className={styles.rootHead}>
                {(userImage ?? user?.user?.profile_image) ? (
                    <Image
                        className={styles.rootHeadProfile}
                        height={100}
                        width={100}
                        // src={user?.user?.profile_image ?? ''}
                        src={userImage ?? user?.user?.profile_image ?? IcUser}
                        alt={'profile'}
                    />
                ) : (
                    <AvatarPalceholder
                        className={styles.rootHeadProfile}
                        name={`${user?.user?.first_name} ${user?.user?.last_name}`}
                    />
                )}

                <div className={styles.rootHeadBanner}>
                    <Carousel isDisableBtn={true} slides={imageSlides} interval={5000} />
                </div>
            </div>

            <div className={styles.rootBody}>
                <div className={styles.rootBodyLeft}>
                    {hasPermission(Permissions.SEND_APPRECIATION, user?.user_role) && (
                        // <SendAppreciation />
                        <NewSendAppreciation badges={badges} />
                    )}
                    <FeedContainer
                        feed={feed}
                        setFeed={setFeed}
                        setRefetch={setRefetch}
                        l={l}
                        reactions={reactions}
                    />
                </div>
                <div className={styles.rootBodyRight}>
                    <div>
                        {/* <PointsOwned /> */}
                        <LeaderBoard showLink />
                        <DailyCalender
                            birthday_count={birthday_count}
                            work_anniversaries_count={work_anniversaries_count}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Feed;
