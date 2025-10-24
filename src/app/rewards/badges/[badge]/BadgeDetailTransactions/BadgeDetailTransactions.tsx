import React, { useCallback, useEffect, useRef, useState } from 'react';
import Card from '@components/Card/Card';
import cx from 'classnames';
import SearchBar from '@components/SearchBar/SearchBar';
import { Button, Select, Skeleton, Spinner } from '@contentful/f36-components';
import { MoreVerticalIcon } from '@contentful/f36-icons';
import styles from './BadgeDetailTransactions.module.scss';
import { EndPoints } from '@common/enum';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import { useParams } from 'next/navigation';
import { ApiResponse, BadgeReadTransactionResult } from '@common/types/apiDataTypes';
import { dateFormated, getErrorMessage } from '@common/utils';
import Notification from '@components/Notification';
import useInfinityScrolling from '@hooks/infiniteScrolling';
import rewardStore from '@store/rewardStore';
import { useDebounce } from '@hooks/useDebounce';

interface BadgeDetailTransactionsProps {
    className?: string;
}

const BadgeDetailTransactions: React.FC<BadgeDetailTransactionsProps> = ({ className }) => {
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const { badge } = useParams();
    const [data, loading, _, setData] = useApi<ApiResponse<BadgeReadTransactionResult>>({
        url: `${EndPoints.BADGES}/${badge}/transactions/`,
    });

    const fetchNext = rewardStore((state) => state.fetchNext);
    const setFetchNext = rewardStore((state) => state.setFetchNext);

    useInfinityScrolling({ scrollContainerRef, fetchNext, setFetchNext });

    const [nextLoading, setNextLoading] = useState(false);
    const [filter, setFilter] = useState<string | undefined>(undefined);
    const [search, setSearch] = useState('');

    const [filteredTransactions] = useState<ApiResponse<BadgeReadTransactionResult> | null>(null);

    // const handleFiler = useCallback(
    //     async (e: ChangeEvent<HTMLSelectElement> | ChangeEvent<HTMLInputElement>) => {
    //         setDataLoading(true);
    //         const { value, name } = e.target;
    //
    //         if (value === 'all') {
    //             setFilteredTransactions(null);
    //             setDataLoading(false);
    //             return;
    //         }
    //         const [res, error] = await makeApiRequest<ApiResponse<BadgeReadTransactionResult>>({
    //             url: `${EndPoints.BADGES}/${badge}/transactions/`,
    //             requestConfig: { params: { [name || 'search']: value } },
    //         });
    //         if (res) {
    //             setFilteredTransactions(res);
    //         } else {
    //             setFilteredTransactions({ results: [], previous: '', next: '', count: 0 });
    //             Notification.error(error?.message ?? 'Something went wrong');
    //         }
    //         setDataLoading(false);
    //     },
    //     [badge],
    // );

    const fetchData = useCallback(
        async (isValue?: boolean, value?: string, searchVal?: string) => {
            let pageNo = 1;
            if (!isValue) {
                pageNo = (data?.results?.length ?? 0) / 10 + 1;
                if (loading || !data?.next || !Number.isInteger(pageNo)) return;
                setNextLoading(true);
            }
            const [res, err] = await makeApiRequest<ApiResponse<BadgeReadTransactionResult>>({
                url: `${EndPoints.BADGES}/${badge}/transactions/`,
                requestConfig: {
                    params: {
                        page: pageNo,
                        search: search ?? searchVal,
                        ordering: value ?? filter ?? '-created_at',
                    },
                },
            });
            if (res) {
                if (pageNo > 1) {
                    setData((prv) => {
                        return {
                            ...res,
                            results: [...(prv?.results ?? []), ...res?.results],
                        };
                    });
                } else {
                    setData(res);
                }
            } else {
                Notification.error((getErrorMessage(err) as string) ?? 'Internal server error');
            }
            setFetchNext(false);
            setNextLoading(false);
        },
        [badge, data?.next, data?.results?.length, filter, loading, search, setData, setFetchNext],
    );

    const debouncedSearch = useDebounce(fetchData, 500);

    const handleSearch = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            setSearch(e.target?.value);
            void debouncedSearch(true);
        },
        [debouncedSearch],
    );

    useEffect(() => {
        if (fetchNext) {
            void fetchData();
        }
    }, [fetchNext]);

    return (
        <div ref={scrollContainerRef} className={cx(styles.root, className)}>
            <header className={styles.rootHeader}>
                <span>showing {filteredTransactions?.count ?? data?.count} transactions</span>
                <div className={styles.rootHeaderRight}>
                    <SearchBar onChange={handleSearch} />

                    <Select
                        name={'ordering'}
                        onChange={(e) => {
                            setFilter(e?.target?.value ?? undefined);
                            void fetchData(true, e?.target?.value);
                        }}
                    >
                        <Select.Option value="-created_at">Latest First</Select.Option>
                        <Select.Option value="created_at">Oldest First</Select.Option>
                    </Select>
                </div>
            </header>
            <Card className={styles.rootBody}>
                <header className={styles.rootBodyHeader}>
                    <span>Awarded by</span>
                    <span>Awarded to</span>
                    <span>Awarded On</span>
                    <span>Item</span>
                    <span></span>
                </header>
                {loading ? (
                    <Skeleton.Row rowCount={20} columnCount={5} />
                ) : (
                    (filteredTransactions ?? data)?.results?.map((tra) => (
                        <div key={tra?.id} className={styles.rootBodyItem}>
                            <div className={styles.rootBodyItemElement}>
                                <span>{tra?.awarded_by?.name}</span>
                                <span>{tra?.awarded_by?.role}</span>
                            </div>
                            <div className={styles.rootBodyItemElement}>
                                <div>
                                    <span>{tra?.awarded_to?.[0]?.name}</span>
                                    <span>{tra?.awarded_to?.[0]?.role}</span>
                                </div>
                                {tra?.awarded_to?.length > 1 && (
                                    <span
                                        title={tra?.awarded_to?.map((rec) => rec.name)?.join(',')}
                                    >
                                        +{tra?.awarded_to?.length - 1}{' '}
                                    </span>
                                )}
                                <span></span>
                            </div>
                            <span className={styles.rootBodyItemElement}>
                                {dateFormated(tra?.created_at)}
                            </span>
                            {tra?.badge ? (
                                <span
                                    title={tra?.badge?.name}
                                    className={styles.rootBodyItemElement}
                                >
                                    {tra?.badge?.name} badge
                                </span>
                            ) : (
                                <span className={styles.rootBodyItemElement}>
                                    {tra?.points} points
                                </span>
                            )}
                            <span className={styles.rootBodyItemElement}>
                                <Button variant={'transparent'}>
                                    <MoreVerticalIcon variant={'secondary'} />
                                </Button>
                            </span>
                        </div>
                    ))
                )}
                {filteredTransactions?.count == 0 ||
                    (data?.count == 0 && (
                        <div className={styles.rootBodyNotra}>
                            No Transactions found for this badge
                        </div>
                    ))}
            </Card>
            {nextLoading && (
                <div className={styles.rootLoading}>
                    <Spinner variant={'primary'} size={'large'} />
                </div>
            )}
        </div>
    );
};

export default BadgeDetailTransactions;
