'use client';

import React, { ChangeEvent, useCallback, useEffect, useState } from 'react';
import Card from '@components/Card/Card';
import SearchBar from '@components/SearchBar/SearchBar';
import { Button, Select, Spinner } from '@contentful/f36-components';
import styles from './Badges.module.scss';
import BadgeCard from './BadgeCard/BadgeCard';
import AppreciationChanges from '@components/AppreciationChanges/AppreciationChanges';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import { Badge, BadgeResponse } from '@common/types/apiDataTypes';
import { EndPoints, Popups } from '@common/enum';
import SkeletonCard from '@components/ui/SkeletonCard/SkeletonCard';
import EmptyTransaction from '@components/EmptyTransaction/EmptyTransaction';
import ic_no_badge from '@assets/ic-no-badge.webp';
import { PlusIcon } from '@contentful/f36-icons';
import { MiscKeys } from '@common/keys';
import popupStore from '@store/popupStore';
import Notification from '@components/Notification';
import rewardStore from '@store/rewardStore';
import { useDebounce } from '@hooks/useDebounce';
import badgeDetailStore from '@store/badgeDetailStore';

const Overview = () => {
    const setPopup = popupStore((state) => state.setPopup);
    const clearBadgeDetails = badgeDetailStore((state) => state.clearBadgeDetail);
    const fetchNext = rewardStore((state) => state.fetchNext);
    const setFetchNext = rewardStore((state) => state.setFetchNext);
    const newBadge = rewardStore((state) => state.newBadge);
    const editBadge = rewardStore((state) => state.editBadge);
    const deleteBadge = rewardStore((state) => state.deleteBadge);

    const [searchKey, setSearchKey] = useState<string>('');
    const [dataLoading, setDataLoading] = useState<boolean>(false);
    const [badgeFilter, setBadgeFilter] = useState<string>('');
    const [nextLoading, setNextLoading] = useState(false);
    const [ordering, setOrdering] = useState('');
    const [badges, loading, _, setBadges, reFetch] = useApi<BadgeResponse>({
        url: EndPoints.BADGES,
        requestConfig: {
            params: {
                badge_type: badgeFilter,
                ordering: ordering,
            },
        },
    });

    const fetchBadges = useCallback(
        async (searchVal: string, name?: string, value?: string) => {
            let page = 1;
            if (!searchVal && !value) {
                page = (badges?.results?.length ?? 0) / 10 + 1;
                if (loading || !badges?.next || !Number.isInteger(page)) return;
                setNextLoading(true);
            }
            const [res, error] = await makeApiRequest<BadgeResponse>({
                url: EndPoints.BADGES,
                requestConfig: {
                    params: {
                        search: searchVal ?? searchKey,
                        badge_type: name === 'badge_type' ? value : badgeFilter,
                        page: page,
                        ordering: name === 'ordering' ? value : ordering,
                    },
                },
            });
            if (res) {
                if (page > 1) {
                    setBadges((prv) => {
                        return {
                            ...prv,
                            ...res,
                            results: [...(prv?.results ?? []), ...res?.results],
                        };
                    });
                } else {
                    setBadges(res);
                }
            } else {
                Notification.error(error?.message ?? 'Something went wrong');
            }
            setNextLoading(false);
            setFetchNext(false);
            setDataLoading(false);
        },
        [
            badgeFilter,
            badges?.next,
            badges?.results?.length,
            loading,
            ordering,
            searchKey,
            setBadges,
            setFetchNext,
        ],
    );

    const handleFilter = useCallback(
        async (e: React.ChangeEvent<HTMLSelectElement>) => {
            const { name, value } = e.target;
            if (name === 'ordering') {
                setOrdering(value);
            } else {
                setBadgeFilter(value);
                if (!value && !searchKey) {
                    reFetch();
                    return;
                }
            }
            // setDataLoading(true);
            await fetchBadges(searchKey, name, value);
        },
        [fetchBadges, reFetch, searchKey],
    );

    const handleViewBadges = useCallback(
        (e: React.MouseEvent<HTMLButtonElement>) => {
            const [badge] = e.currentTarget.id.split(' ');

            setBadgeFilter(badge?.toLowerCase());
            void handleFilter({
                target: {
                    value: badge.toLowerCase(),
                    name: 'badge_type',
                },
            } as ChangeEvent<HTMLSelectElement>);
        },
        [handleFilter],
    );

    const openPopup = useCallback(
        (e: React.MouseEvent<HTMLButtonElement>) => {
            setPopup({ [MiscKeys.POPUP]: e.currentTarget.id });
        },
        [setPopup],
    );

    const debouncedFunc = useDebounce(fetchBadges, 1000);

    const handleOnchangeSearch = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const value = e.target.value;
            setSearchKey(value);
            if (!value && !badgeFilter) reFetch();
            else if (value) void debouncedFunc(value);
            else void fetchBadges('', 'badge-type', badgeFilter);
        },
        [badgeFilter, debouncedFunc, fetchBadges, reFetch],
    );

    useEffect(() => {
        clearBadgeDetails();
        if (fetchNext) {
            void fetchBadges('');
        }
    }, [fetchNext, fetchBadges, clearBadgeDetails]);

    useEffect(() => {
        if (editBadge) {
            setBadges((prv) => {
                if (!prv) return prv;
                const res =
                    prv?.results.map((bad) => (bad?.id === editBadge?.id ? editBadge : bad)) ?? [];
                const newValue: BadgeResponse = {
                    ...prv,
                    results: res as Badge[],
                };
                return newValue;
            });
        } else if (newBadge) {
            setBadges((prv) => {
                if (!prv) return prv;
                const newValue: BadgeResponse = {
                    ...prv,
                    results: [newBadge as Badge, ...(prv?.results ?? [])],
                };
                return newValue;
            });
        } else if (deleteBadge) {
            setBadges((prv) => {
                if (!prv) return prv;
                const newValue: BadgeResponse = {
                    ...prv,
                    results: prv?.results?.filter((badge) => badge.id !== deleteBadge.id),
                };
                return newValue;
            });
        }
    }, [newBadge, setBadges, editBadge, deleteBadge]);

    return (
        <div className={styles.root}>
            <AppreciationChanges handleViewBadges={handleViewBadges} />
            {/*<section className={styles.rootSectionTwo}>*/}
            {/*    <BadgesReportCard data={mostCommon} title={"common"} />*/}
            {/*    <BadgesReportCard data={mostRare} title={"rare"} />*/}
            {/*</section>*/}
            <Card className={styles.rootSectionThree}>
                <header className={styles.rootSectionThreeHeader}>
                    <span>{badges?.results?.length} total badges</span>
                    <div className={styles.rootSectionThreeHeaderRight}>
                        <SearchBar onChange={handleOnchangeSearch} />
                        <Select
                            value={badgeFilter.toLowerCase()}
                            name={'badge_type'}
                            onChange={handleFilter}
                        >
                            <Select.Option value="">All Badges</Select.Option>
                            <Select.Option value="rare">Rare</Select.Option>
                            <Select.Option value="common">Common</Select.Option>
                            <Select.Option value="epic">Epic</Select.Option>
                            <Select.Option value="legendary">Legendary</Select.Option>
                        </Select>
                        <Select name={'ordering'} onChange={handleFilter}>
                            <Select.Option value="-created_at">Latest First</Select.Option>
                            <Select.Option value="created_at">Oldest First</Select.Option>
                        </Select>
                    </div>
                </header>
                {loading || dataLoading || Boolean(badges?.results?.length) ? (
                    <div className={styles.rootSectionThreeBody}>
                        {loading || dataLoading
                            ? [...Array(12)].map((_, index) => (
                                  <SkeletonCard minHeight={'200px'} key={index} />
                              ))
                            : badges?.results?.map((badge) => (
                                  <BadgeCard {...badge} key={badge?.id} />
                              ))}
                    </div>
                ) : (
                    <EmptyTransaction
                        img={ic_no_badge}
                        text1={'No badges available yet.'}
                        text2={'Start adding badges to recognize achievements!'}
                        button={
                            <Button
                                id={Popups.CREATE_BADGE}
                                onClick={openPopup}
                                startIcon={<PlusIcon />}
                                variant={'primary'}
                            >
                                Create Badge
                            </Button>
                        }
                    />
                )}
                {nextLoading && (
                    <div className={styles.rootSectionThreeLoading}>
                        <Spinner variant="primary" size={'large'} />
                    </div>
                )}
            </Card>
        </div>
    );
};

export default Overview;
