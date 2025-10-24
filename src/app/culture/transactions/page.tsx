'use client';

import React, { ChangeEvent, useCallback, useMemo } from 'react';
import SearchBar from '@components/SearchBar/SearchBar';
import { Button, Popover, Select, Skeleton, Tooltip } from '@contentful/f36-components';
import Card from '@components/Card/Card';
import { MoreVerticalIcon } from '@contentful/f36-icons';
import Star from '@assets/ic-3d-star.svg';
import styles from './Transactions.module.scss';
import Notification from '@components/Notification';
import ic_transaction from '@assets/ic-transaction.webp';
import Image from 'next/image';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import {
    AdminRequestTransaction,
    ApiResponse,
    DepartmentResponse,
} from '@common/types/apiDataTypes';
import { EndPoints } from '@common/enum';
import { dateFormated, debounce } from '@common/utils';

const Transactions = () => {
    const [data, loading, error] = useApi<ApiResponse<AdminRequestTransaction>>({
        url: EndPoints.CULTURE_ALL_BUDGET_TRANSACTIONS,
    });
    const [departments] = useApi<DepartmentResponse>({ url: EndPoints.PEOPLE_DEPARTMENTS });
    const [dataLoading, setDataLoading] = React.useState(false);
    const [filteredTransactions, setFilteredTransactions] =
        React.useState<ApiResponse<AdminRequestTransaction> | null>(null);
    const [filter, setFilter] = React.useState({ dept_id: undefined, ordering: undefined });

    const [popOver, setPopOver] = React.useState(-1);

    const handlePopOverOpen = useCallback((index?: number) => {
        setPopOver(index ?? -1);
    }, []);

    const handleFiler = useCallback(
        async (e: ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
            setDataLoading(true);
            const { value, name } = e.target;

            setFilter((prev) => ({ ...prev, [name]: value === 'all' ? undefined : value }));

            const [badgeDetail, error] = await makeApiRequest<ApiResponse<AdminRequestTransaction>>(
                {
                    url: EndPoints.CULTURE_ALL_BUDGET_TRANSACTIONS,
                    requestConfig: {
                        params: {
                            ...filter,
                            [name || 'search']: value === 'all' ? undefined : value,
                        },
                    },
                },
            );

            if (badgeDetail) {
                setFilteredTransactions(badgeDetail);
            } else {
                setFilteredTransactions({ count: 0, next: '', previous: '', results: [] });
                Notification.error(error?.message ?? 'Something went wrong');
            }
            setDataLoading(false);
        },
        [filter],
    );

    const entries = useMemo(() => {
        if (Array.isArray(filteredTransactions?.results)) {
            return filteredTransactions?.results;
        } else {
            return data?.results;
        }
    }, [data, filteredTransactions]);

    const transactionItem = useCallback((item?: { points?: number; name?: string }): string => {
        if (item?.name) {
            return `${item.name}`;
        } else if (item?.points !== undefined) {
            return `${item.points} Points`;
        }
        return '';
    }, []);

    return (
        <Card className={styles.root}>
            <header className={styles.rootHeader}>
                <span>showing {data?.results?.length} transactions</span>
                <div className={styles.rootHeaderRight}>
                    <SearchBar onChange={debounce(handleFiler, 300)} />
                    <Select name={'dept_id'} onChange={handleFiler}>
                        <Select.Option value="all">All Department</Select.Option>
                        {departments?.results?.map((dep, idx) => (
                            <Select.Option key={idx} value={dep.id}>
                                {dep.name}
                            </Select.Option>
                        ))}
                    </Select>
                    <Select name={'ordering'} onChange={handleFiler}>
                        <Select.Option value="-created_at">Latest First</Select.Option>
                        <Select.Option value="created_at">Oldest First</Select.Option>
                    </Select>
                </div>
            </header>
            {loading || dataLoading ? (
                <Skeleton.Row rowCount={20} columnCount={5} />
            ) : !entries?.length ? (
                <div className={styles.rootEmpty}>
                    <Image src={ic_transaction} alt={'ic_transaction'} />
                    <span>No budget transactions recorded yet.</span>
                    <span>
                        No budget transactions have been recorded yet. As budgets <br /> are
                        approved, this space will be filled with valuable insights!
                    </span>
                </div>
            ) : (
                <Card className={styles.rootBody}>
                    <header className={styles.rootBodyHeader}>
                        {/*<Checkbox />*/}
                        <span>Date</span>
                        <span>Disbursed from</span>
                        <span>Disbursed to</span>
                        <span>Lead</span>
                        <span>Points Transacted</span>
                        <span>Comments</span>
                        <span></span>
                    </header>
                    {entries?.map((tra, idx) => (
                        <div key={idx} className={styles.rootBodyItem}>
                            {/*<Checkbox className={styles.rootBodyItemElement} />*/}
                            <div>
                                <span>{dateFormated(tra?.created_at)}</span>
                            </div>
                            <div className={styles.rootBodyItemElement}>
                                <span>{tra?.user?.name}</span>
                                <span>{tra?.role}</span>
                            </div>
                            <div className={styles.rootBodyItemElement}>
                                <span>{tra?.team_request?.name}</span>
                                <span>Team</span>
                            </div>
                            <div className={styles.rootBodyItemElement}>
                                <span>{tra?.lead?.name}</span>
                                <span>{tra?.lead?.email}</span>
                            </div>
                            <span className={styles.rootBodyItemElement}>
                                <Star />
                                <span>{tra?.points}</span>
                            </span>
                            <span className={styles.rootBodyItemElement}>
                                <Tooltip placement={'bottom'} content={tra?.comment}>
                                    <span>{tra?.comment}</span>
                                </Tooltip>
                            </span>
                            <span className={styles.rootBodyItemElement}>
                                <Popover isOpen={popOver === idx} onClose={handlePopOverOpen}>
                                    <Popover.Trigger>
                                        <Button
                                            variant={'transparent'}
                                            onClick={() => handlePopOverOpen(idx)}
                                        >
                                            <MoreVerticalIcon variant={'secondary'} />
                                        </Button>
                                    </Popover.Trigger>
                                    <Popover.Content className={styles.rootBodyItemElementPop}>
                                        <p>View more info</p>
                                    </Popover.Content>
                                </Popover>
                            </span>
                        </div>
                    ))}
                </Card>
            )}
        </Card>
    );
};

export default Transactions;
