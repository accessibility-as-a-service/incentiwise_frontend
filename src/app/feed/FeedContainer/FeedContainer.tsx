'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import FeedCard from './FeedCard/FeedCard';
import styles from './FeedContainer.module.scss';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import { AppreciationPost, FeedResponse, ReactionRes } from '@common/types/apiDataTypes';
import NoFeed from '../NoFeed/NoFeed';
import SkeletonCard from '@components/ui/SkeletonCard/SkeletonCard';
import Notification from '@components/Notification';
import feedStore from '@store/feedStore';
import { Spinner } from '@contentful/f36-components';
import { useDebounce } from '@hooks/useDebounce';

interface Props {
    id?: string;
    feed?: FeedResponse;
    l?: boolean;
    setFeed: React.Dispatch<React.SetStateAction<FeedResponse | undefined>>;
    setRefetch?: React.Dispatch<React.SetStateAction<boolean>>; // or whatever async/sync signature it has
    reactions?: ReactionRes | undefined;
    refetch?: () => void;
}

const FeedContainer = ({ id, feed, l, setFeed, setRefetch, reactions, refetch }: Props) => {
    const isInitialRender = useRef(true);
    const postBackgrounds = [
        '#fff5df', // light cream
        '#dfebff', // pale blue
        '#ffecec', // soft pink
        '#f2ffe6', // light green
        '#fff0f5', // lavender blush
        '#e8faff', // very pale cyan
        '#fff9e6', // light yellow
        '#f9f0ff', // pale lilac
    ];
    const badges = feedStore((state) => state.badges);
    // const [badges, badgeLoading, error] = useApi<BadgeResponse>({
    //     url: EndPoints.BADGES,
    //     method: 'GET',
    // });
    // const [reactions] = useApi<ReactionRes>({
    //     method: 'GET',
    //     url: EndPoints.NEW_FEED_APPRECIATIONS_REACT,
    // });
    // const [feed, l, feedError, setFeed, refetch] = useApi<FeedResponse>({
    //     url: EndPoints.FEED_APPRECIATIONS,
    //     requestConfig: {
    //         params: {
    //             user: id,
    //         },
    //     },
    // });

    const [nextLoading, setNextLoading] = useState(false);
    const [loading, setLoading] = useState(false);

    const filterValue = feedStore((state) => state.filterValue);
    const searchValue = feedStore((state) => state.searchValue);
    const fetchNext = feedStore((state) => state.fetchNext);
    const setFetchNext = feedStore((state) => state.setFetchNext);
    const newAppreciation = feedStore((state) => state?.newAppreciation);
    const setNewAppreciation = feedStore((state) => state.setNewAppreciation);

    const fetchAppreciations = useCallback(
        async (isValue = false) => {
            let page = 1;
            if (!isValue) {
                page = (feed?.results?.length ?? 0) / 10 + 1;
                if (loading || !feed?.next || !Number.isInteger(page)) return;
                setNextLoading(true);
            }
            const [feedRes] = await makeApiRequest<FeedResponse>({
                url: EndPoints.FEED_APPRECIATIONS,
                method: 'GET',
                requestConfig: {
                    params: {
                        search: searchValue,
                        filter_by: filterValue,
                        page: page,
                    },
                },
            });
            if (feedRes) {
                if (page > 1) {
                    setFeed((prv) => {
                        return {
                            ...prv,
                            ...feedRes,
                            results: [...(prv?.results ?? []), ...feedRes?.results],
                        };
                    });
                } else {
                    setFeed(feedRes);
                }
            } else {
                Notification.error('Failed to fetch employees.');
            }
            setFetchNext(false);
            setLoading(false);
            setNextLoading(false);
        },
        [
            searchValue,
            filterValue,
            setFetchNext,
            feed?.results?.length,
            feed?.next,
            loading,
            setFeed,
        ],
    );

    const debounceFunction = useDebounce(fetchAppreciations, 1000);

    useEffect(() => {
        if (fetchNext) {
            void fetchAppreciations();
        }
    }, [fetchNext, newAppreciation, setFeed]);

    useEffect(() => {
        if (isInitialRender.current) {
            isInitialRender.current = false;
            return;
        }

        if (!searchValue && !filterValue) {
            setFetchNext(false);
            if (setRefetch) {
                setRefetch(true);
            }
            refetch?.();
        } else {
            setLoading(true);
            void debounceFunction(true);
        }
        //eslint-disable-next-line
    }, [filterValue, searchValue]);

    useEffect(() => {
        if (newAppreciation) {
            setFeed((prv) => {
                if (!prv) return prv;
                const pinnedFeed = prv.results.filter((apr) => apr.pinned) ?? [];
                const unPinned = prv.results.filter((apr) => !apr.pinned) ?? [];

                // return newValue;
                // });
                const newValue: FeedResponse = {
                    ...prv,
                    results: [...pinnedFeed, newAppreciation as AppreciationPost, ...unPinned],
                };

                return newValue;
            });
        }
        setNewAppreciation(null);
    }, [newAppreciation, setFeed, setNewAppreciation]);

    if (loading || l) {
        return [...Array(12)].map((_, idx) => <SkeletonCard key={idx} minHeight={'420px'} />);
    }

    return (
        <div className={styles.root}>
            {!feed?.results?.length ? (
                <NoFeed />
            ) : (
                feed?.results?.map((el, index) => {
                    if (el?.appreciation_reward?.badge) {
                        const badge = badges?.results?.find(
                            (badge) => badge.id === el.appreciation_reward.badge.id,
                        );
                        return (
                            <FeedCard
                                reactions={reactions}
                                setFeed={setFeed}
                                key={el.id}
                                post={el}
                                badge={badge}
                                // backgroundColor={postBackgrounds[index % postBackgrounds.length]}
                            />
                            // <NewFeedCard
                            //     reactions={reactions}
                            //     setFeed={setFeed}
                            //     key={el.id}
                            //     post={el}
                            //     badge={badge}
                            // />
                        );
                    } else {
                        return (
                            <FeedCard
                                reactions={reactions}
                                setFeed={setFeed}
                                key={el.id}
                                post={el}
                                // backgroundColor={postBackgrounds[index % postBackgrounds.length]}
                            />
                        );
                    }
                })
            )}
            {nextLoading && (
                <div className={styles.rootLoading}>
                    <Spinner variant="primary" size={'large'} />
                </div>
            )}
        </div>
    );
};

export default FeedContainer;
