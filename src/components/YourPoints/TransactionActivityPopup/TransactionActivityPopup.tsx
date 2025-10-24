import React, { useCallback, useEffect, useRef, useState } from 'react';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import { ApiResponse, BadgeTransactionResult } from '@common/types/apiDataTypes';
import { EndPoints } from '@common/enum';
import { Skeleton, Spinner } from '@contentful/f36-components';
import styles from './TransactionActivityPopup.module.scss';
import { dateFormated } from '@common/utils';
import Star from '@assets/ic-3d-star.svg';
import EmptyTransaction from '@components/EmptyTransaction/EmptyTransaction';
import rewardStore from '@store/rewardStore';
import Notification from '@components/Notification';
import useInfinityScrolling from '@hooks/infiniteScrolling';
import UserName from '@components/UserName/UserName';

const TransactionActivityPopup: React.FC = () => {
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const fetchNext = rewardStore((state) => state.fetchNext);
    const setFetchNext = rewardStore((state) => state.setFetchNext);

    useInfinityScrolling({ scrollContainerRef, fetchNext, setFetchNext });

    const [nextLoading, setNextLoading] = useState(false);

    const [data, loading, error, setTransaction] = useApi<ApiResponse<BadgeTransactionResult>>({
        url: EndPoints.REWARDS_TRANSACTIONS_ME,
    });

    const fetchTransaction = useCallback(async () => {
        let page = 1;
        page = (data?.results?.length ?? 0) / 10 + 1;
        if (loading || !data?.next || !Number.isInteger(page)) return;
        setNextLoading(true);
        const [res, error] = await makeApiRequest<ApiResponse<BadgeTransactionResult>>({
            url: EndPoints.REWARDS_TRANSACTIONS_ME,
            requestConfig: {
                params: {
                    page: page,
                },
            },
        });
        if (res) {
            if (page > 1) {
                setTransaction((prv) => {
                    return {
                        ...prv,
                        ...res,
                        results: [...(prv?.results ?? []), ...res?.results],
                    };
                });
            } else {
                setTransaction(res);
            }
        } else {
            Notification.error(error?.message ?? 'Something went wrong');
        }
        setNextLoading(false);
        setFetchNext(false);
    }, [data?.results?.length, setFetchNext, setTransaction]);

    const transactionItem = useCallback((item?: { points?: number; name?: string }): string => {
        if (item?.name) {
            return `${item.name}`;
        } else if (item?.points !== undefined) {
            return `${item.points} Points`;
        }
        return '';
    }, []);

    useEffect(() => {
        if (fetchNext) {
            void fetchTransaction();
        }
    }, [fetchNext, fetchTransaction]);

    return (
        <div ref={scrollContainerRef} className={styles.root}>
            <header className={styles.rootHeader}>
                <span>Awarded by</span>
                <span>Awarded to</span>
                <span>Items</span>
                <span>Points</span>
                <span>Awarded On</span>
                <span />
            </header>
            {loading ? (
                <Skeleton.Row rowCount={20} columnCount={5} />
            ) : data?.results?.length ? (
                data?.results?.map((tra) => (
                    <div key={tra?.id} className={styles.rootItem}>
                        <UserName
                            name={`${tra?.sender_details?.name}`}
                            email={tra?.sender_details?.email}
                            image={tra?.sender_details?.profile_image}
                            id={tra?.sender_details?.id}
                            isImage={true}
                        />
                        <UserName
                            name={`${tra?.recipients_details[0]?.name}`}
                            email={tra?.recipients_details[0]?.email}
                            image={tra?.recipients_details[0]?.profile_image}
                            id={tra?.recipients_details[0]?.id}
                            isImage={true}
                        />
                        <span className={styles.rootBodyItemElement}>
                            {tra.badge_details
                                ? transactionItem(tra.badge_details)
                                : tra.total_points + ' Points'}
                        </span>
                        <span className={styles.rootItemElement}>
                            <Star />
                            <span>{tra?.total_points}</span>
                        </span>
                        <span className={styles.rootItemElement}>
                            {dateFormated(tra?.created_at)}
                        </span>
                        <span className={styles.rootItemElement}>
                            {/*<Button variant={'transparent'}>*/}
                            {/*    <MoreVerticalIcon variant={'secondary'} />*/}
                            {/*</Button>*/}
                        </span>
                    </div>
                ))
            ) : (
                <EmptyTransaction text1={'There are no activities'} />
            )}
            {nextLoading && (
                <div className={styles.rootLoading}>
                    <Spinner variant="primary" size={'large'} />
                </div>
            )}
        </div>
    );
};

export default TransactionActivityPopup;
