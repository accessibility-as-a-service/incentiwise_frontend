'use client';

import React, { ChangeEvent, useCallback, useEffect, useState } from 'react';

import Card from '@components/Card/Card';
import SearchBar from '@components/SearchBar/SearchBar';
import { Select, Skeleton, Spinner } from '@contentful/f36-components';
import Star from '@assets/ic-3d-star.svg';
import styles from './UserTransaction.module.scss';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import { BadgeResponse, BadgeTransaction } from '@common/types/apiDataTypes';
import { EndPoints } from '@common/enum';
import { useParams } from 'next/navigation';
import { dateFormated } from '@common/utils';
import EmptyTransaction from '@components/EmptyTransaction/EmptyTransaction';
import Notification from '@components/Notification';
import UserName from '@components/UserName/UserName';
import organisationStore from '@store/organisationStore';
import { useDebounce } from '@hooks/useDebounce';

const Page = () => {
    const { user } = useParams();
    const [employee, loading, error, setEmployee, reFetch] = useApi<BadgeTransaction>({
        url: EndPoints.PEOPLE_EMPLOYEES,
        requestConfig: { params: { id: user, transaction: true } },
    });

    const fetchNext = organisationStore((state) => state.fetchNext);
    const setFetchNext = organisationStore((state) => state.setFetchNext);

    const [searchKey, setSearchKey] = useState('');
    const [badgeId, setBadgeId] = useState('');
    const [dataLoading, setDataLoading] = useState(false);
    const [nextLoading, setNextLoading] = useState(false);
    const [badges, setBadges] = useState<BadgeResponse>();
    const [ordering, setOrdering] = useState('');

    const transactionItem = useCallback((item?: { points?: number; name?: string }): string => {
        if (item?.name) {
            return `${item.name}`;
        } else if (item?.points !== undefined) {
            return `${item.points} Points`;
        }
        return '';
    }, []);

    const handleSearchBadge = useCallback(
        async (
            value?: string,
            pageNumber?: number,
            overrideBadgeId?: string,
            overrideOrdering?: string,
        ) => {
            let pageNo = pageNumber ?? 1;
            if (!pageNumber) {
                pageNo = (employee?.results?.length ?? 0) / 10 + 1;
                if (loading || !employee?.next || !Number.isInteger(pageNo)) return;
                setNextLoading(true);
            }
            console.log(
                `badgeid=> ${badgeId}, serch=${searchKey}, pageno=>${pageNo}, user=>${user}`,
            );
            const [res, error] = await makeApiRequest<BadgeTransaction>({
                method: 'GET',
                url: EndPoints.PEOPLE_EMPLOYEES,
                requestConfig: {
                    params: {
                        id: user,
                        transaction: true,
                        search: value ?? searchKey,
                        page: pageNo,
                        badge: overrideBadgeId ?? badgeId,
                        ordering: overrideOrdering ?? ordering,
                    },
                },
            });
            if (res) {
                if (pageNo > 1) {
                    setEmployee((prv) => {
                        if (!prv) return res;

                        return {
                            ...res,
                            results: [...(prv.results || []), ...(res?.results || [])],
                        };
                    });
                } else {
                    setEmployee(res);
                }
            } else {
                Notification.error(error?.message ?? 'Something went wrong');
            }
            setNextLoading(false);
            setFetchNext(false);
            setDataLoading(false);
        },
        [
            badgeId,
            employee?.next,
            employee?.results?.length,
            loading,
            ordering,
            searchKey,
            setEmployee,
            setFetchNext,
            user,
        ],
    );

    const debouncedFunc = useDebounce(handleSearchBadge, 500);

    const handleOnchangeSearch = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            setSearchKey(e.target.value);
            if (!e.target.value) {
                reFetch();
            } else {
                void debouncedFunc(e.target.value, 1);
            }
        },
        [reFetch, debouncedFunc],
    );

    const handleFilter = useCallback(
        (e: ChangeEvent<HTMLSelectElement>) => {
            setDataLoading(true);
            const { value, name } = e.target;

            let newBadgeId = badgeId;
            let newOrdering = ordering;

            if (name === 'ordering') {
                setOrdering(value);
                newOrdering = value;
            } else {
                setBadgeId(value);
                newBadgeId = value;
            }

            void handleSearchBadge(searchKey, 1, newBadgeId, newOrdering);
        },
        [badgeId, ordering, handleSearchBadge, searchKey],
    );

    const fetchData = useCallback(async () => {
        if (badges?.results) return;
        const [badgeRes] = await makeApiRequest<BadgeResponse>({ url: EndPoints.BADGES });
        if (badgeRes) setBadges(badgeRes);
    }, [badges?.results]);

    useEffect(() => {
        if (fetchNext) {
            void handleSearchBadge();
        }
    }, [fetchNext, handleSearchBadge]);

    return (
        <Card className={styles.root}>
            <header className={styles.rootHeader}>
                <span>showing {employee?.results?.length} transactions</span>
                <div className={styles.rootHeaderRight}>
                    <SearchBar onChange={handleOnchangeSearch} />
                    <div onClick={fetchData}>
                        <Select name={'badge'} onChange={handleFilter}>
                            <Select.Option value="" hidden={true}>
                                Select Badge
                            </Select.Option>
                            <Select.Option value="">Select Badge</Select.Option>
                            {badges?.results?.map((badge) => (
                                <Select.Option key={badge?.id} value={badge?.id}>
                                    {badge?.name}
                                </Select.Option>
                            ))}
                        </Select>
                    </div>
                    <Select name={'ordering'} onChange={handleFilter}>
                        <Select.Option value="-created_at">Latest First</Select.Option>
                        <Select.Option value="created_at">Oldest First</Select.Option>
                    </Select>
                </div>
            </header>
            <Card className={styles.rootBody}>
                <header className={styles.rootBodyHeader}>
                    <span>Awarded by</span>
                    <span>Awarded to</span>
                    <span>Items</span>
                    <span>Points Transacted</span>
                    <span>Awarded On</span>
                </header>
                {dataLoading || loading ? (
                    <Skeleton.Row rowCount={20} columnCount={5} />
                ) : !employee?.results?.length ? (
                    <EmptyTransaction />
                ) : (
                    employee?.results?.map((tra) => (
                        <div key={tra?.id} className={styles.rootBodyItem}>
                            <div className={styles.rootBodyItemElement}>
                                <UserName
                                    name={tra?.sender_details?.name}
                                    id={tra?.sender_details?.id}
                                    image={tra?.sender_details?.profile_image}
                                    isImage={true}
                                />
                            </div>
                            <div className={styles.rootBodyItemElement}>
                                {}
                                <UserName
                                    name={tra?.recipients_details?.[0]?.name}
                                    id={tra?.recipients_details?.[0]?.id}
                                    image={tra?.recipients_details?.[0]?.profile_image}
                                    isImage={true}
                                />
                                {tra?.recipients_details?.length > 1 && (
                                    <span
                                        title={tra?.recipients_details
                                            ?.map((rec) => rec.name)
                                            ?.join(',')}
                                    >
                                        +{tra?.recipients_details?.length - 1}{' '}
                                    </span>
                                )}
                            </div>
                            <span className={styles.rootBodyItemElement}>
                                {transactionItem(tra?.badge_details)}{' '}
                            </span>
                            <span className={styles.rootBodyItemElement}>
                                <Star />
                                <span>{tra?.badge_details?.points}</span>
                            </span>
                            <span className={styles.rootBodyItemElement}>
                                {dateFormated(tra?.created_at)}
                            </span>
                        </div>
                    ))
                )}
            </Card>
            {nextLoading && (
                <div className={styles.rootLoading}>
                    <Spinner variant={'primary'} size={'large'} />
                </div>
            )}
        </Card>
    );
};

export default Page;
