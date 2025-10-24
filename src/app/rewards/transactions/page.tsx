'use client';

import React, { useCallback, useEffect } from 'react';
import SearchBar from '@components/SearchBar/SearchBar';
import { Select, Skeleton, Spinner, Tooltip } from '@contentful/f36-components';
import Card from '@components/Card/Card';
import Star from '@assets/ic-3d-star.svg';
import styles from './Transactions.module.scss';
import Notification from '@components/Notification';
import ic_transaction from '@assets/ic-transaction.webp';
import Image from 'next/image';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import { BadgeTransaction, DepartmentResponse } from '@common/types/apiDataTypes';
import { EndPoints } from '@common/enum';
import { dateFormated, debounce } from '@common/utils';
import rewardStore from '@store/rewardStore';
import { useDebounce } from '@hooks/useDebounce';
import UserName from '@components/UserName/UserName';
import UserAvatar from '@components/UserAvatar/userAvatar';
import { Users } from 'lucide-react';
import Pagination from '@components/Pagination/Pagination';

const Transactions = () => {
    const fetchNext = rewardStore((state) => state.fetchNext);
    const setFetchNext = rewardStore((state) => state.setFetchNext);
    const pageNo = rewardStore((state) => state.pageNo);
    const setPageNo = rewardStore((state) => state.setPageNo);

    const [departments] = useApi<DepartmentResponse>({ url: EndPoints.PEOPLE_DEPARTMENTS });
    const [loading, setLoading] = React.useState(false);
    const [searchValue, setSearchValue] = React.useState('');
    const [filterValue, setFilterValue] = React.useState('');
    const [ordering, setOrdering] = React.useState('');
    const [nextLoading, setNextLoading] = React.useState(false);

    const [data, dataLoading, _, setData, reFetch] = useApi<BadgeTransaction>({
        url: EndPoints.REWARDS_TRANSACTIONS,
        requestConfig: { params: { ordering: ordering } },
    });

    const fetchTransaction = useCallback(
        async (searchVal?: string, name?: string, value?: string) => {
            // let page = 1;
            // if (!searchVal && !value) {
            //     page = (data?.results?.length ?? 0) / 10 + 1;
            //     if (loading || !data?.next || !Number.isInteger(page)) return;
            //     setNextLoading(true);
            // }
            const [res] = await makeApiRequest<BadgeTransaction>({
                url: EndPoints.REWARDS_TRANSACTIONS,
                requestConfig: {
                    params: {
                        filter_by: name === 'dept_id' ? value : filterValue,
                        search: searchVal ?? searchValue,
                        page: pageNo,
                        ordering: name === 'ordering' ? value : ordering,
                    },
                },
            });
            if (res) {
                // if (pageNo ?? 0 > 1) {
                //     setData((prv) => {
                //         return {
                //             ...prv,
                //             ...res,
                //             results: [...(prv?.results ?? []), ...res.results],
                //         };
                //     });
                // } else {
                setData(res);
                // }
            } else {
                Notification.error('Failed to fetch transactions.');
            }
            // setNextLoading(false);
            setLoading(false);
            setFetchNext(false);
        },
        [pageNo, filterValue, ordering, searchValue, setData, setFetchNext],
    );

    const handleFilter = useCallback(
        (e: React.ChangeEvent<HTMLSelectElement>) => {
            const { name, value } = e.target;
            setPageNo(1);
            if (name === 'ordering') {
                setOrdering(value);
            } else {
                setFilterValue(value);
                if (!value && !searchValue) {
                    reFetch();
                    return;
                }
            }
            setLoading(true);
            void fetchTransaction(searchValue, name, value);
        },
        [fetchTransaction, reFetch, searchValue, setLoading, setPageNo],
    );

    const transactionItem = useCallback((item?: { points?: number; name?: string }): string => {
        if (item?.name) {
            return `${item.name}`;
        } else if (item?.points !== undefined) {
            return `${item.points} Points`;
        }
        return '';
    }, []);

    const debouncedFunc = useDebounce(fetchTransaction, 1000);

    const handleSearch = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const value = e.target.value;
            setSearchValue(value);
            if (!value && !filterValue) reFetch();
            else if (value) {
                setLoading(true);
                void debouncedFunc(value);
            } else {
                setLoading(true);
                void fetchTransaction('', 'dept_id', filterValue);
            }
        },
        [debouncedFunc, fetchTransaction, filterValue, reFetch, setLoading],
    );

    useEffect(() => {
        // if (fetchNext) {
        setLoading(true);
        void fetchTransaction();
        // }
    }, [fetchTransaction, pageNo]);

    return (
        <Card className={styles.root}>
            <header className={styles.rootHeader}>
                <span>
                    showing {`${data?.results?.length ?? 0}/${data?.count ?? 0}`} transactions
                </span>
                <div className={styles.rootHeaderRight}>
                    <SearchBar onChange={debounce(handleSearch, 1000)} />
                    <Select name={'dept_id'} onChange={handleFilter}>
                        <Select.Option value="">All Department</Select.Option>
                        {departments?.results?.map((dep, idx) => (
                            <Select.Option key={idx} value={dep.id}>
                                {dep.name}
                            </Select.Option>
                        ))}
                    </Select>
                    <Select name={'ordering'} onChange={handleFilter}>
                        <Select.Option value="-created_at">Latest First</Select.Option>
                        <Select.Option value="created_at">Oldest First</Select.Option>
                    </Select>
                </div>
            </header>
            {!dataLoading && !data?.results?.length ? (
                <div className={styles.rootEmpty}>
                    <Image src={ic_transaction} alt={'ic_transaction'} />
                    <span>No reward transactions recorded yet.</span>
                    <span>
                        As rewards are shared, this space will fill with <br /> valuable insights!
                    </span>
                </div>
            ) : (
                <Card className={styles.rootBody}>
                    <header className={styles.rootBodyHeader}>
                        {/*<Checkbox />*/}
                        <span>Awarded by</span>
                        <span>Awarded to</span>
                        <span>Badge</span>
                        <span>Points</span>
                        <span>Awarded On</span>
                        {/*<span>Actions</span>*/}
                    </header>
                    {loading || dataLoading ? (
                        <Skeleton.Row rowCount={10} columnCount={5} />
                    ) : (
                        data?.results?.map((tra) => (
                            <div key={tra?.id} className={styles.rootBodyItem}>
                                {/*<Checkbox className={styles.rootBodyItemElement} />*/}
                                <div className={styles.rootBodyItemElement}>
                                    {/*<span>{tra?.sender_details?.name}</span>*/}
                                    {/*<span>{tra?.sender_details?.designations}</span>*/}
                                    <UserName
                                        name={tra?.sender_details?.name}
                                        id={tra?.sender_details?.id}
                                        email={tra?.sender_details?.job_title}
                                        image={tra?.sender_details?.profile_image}
                                        isImage={true}
                                    />
                                </div>
                                <div className={styles.rootBodyItemElement}>
                                    {tra?.recipients_details?.length === 1 ? (
                                        <>
                                            <UserName
                                                name={tra?.recipients_details?.[0]?.name}
                                                image={tra?.recipients_details?.[0]?.profile_image}
                                                id={tra?.recipients_details?.[0]?.id}
                                                isImage={true}
                                                email={tra?.recipients_details?.[0]?.job_title}
                                            />
                                        </>
                                    ) : (
                                        <div className={styles.rootBodyItemElementRecipients}>
                                            <div
                                                className={
                                                    styles.rootBodyItemElementRecipientsUserimages
                                                }
                                            >
                                                {tra?.recipients_details
                                                    ?.slice(0, 4)
                                                    ?.map((user) => (
                                                        <UserAvatar
                                                            key={user.id}
                                                            name={user.name}
                                                            profile_image={user.profile_image}
                                                        />
                                                    ))}
                                            </div>
                                            <div
                                                className={styles.rootBodyItemElementRecipientsMore}
                                            >
                                                {tra?.recipients_details?.length > 4 && (
                                                    <>
                                                        <Tooltip
                                                            content={tra?.recipients_details
                                                                ?.slice(4)
                                                                ?.map((user) => user.name)
                                                                .join(',')}
                                                        >
                                                            <Users size={16} />
                                                            <span>
                                                                +
                                                                {tra?.recipients_details?.length -
                                                                    4}{' '}
                                                                more
                                                            </span>
                                                        </Tooltip>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <span className={styles.rootBodyItemElement}>
                                    {tra.badge_details
                                        ? transactionItem(tra.badge_details)
                                        : tra.total_points + ' Points'}
                                </span>
                                <span className={styles.rootBodyItemElement}>
                                    <Star />
                                    <span>{tra.total_points}</span>
                                </span>
                                <span className={styles.rootBodyItemElement}>
                                    {dateFormated(tra.created_at)}
                                </span>
                                {/*<span className={styles.rootBodyItemElement}>*/}
                                {/*    <Popover isOpen={popOver === idx} onClose={handlePopOverOpen}>*/}
                                {/*        <Popover.Trigger>*/}
                                {/*            <Button*/}
                                {/*                variant={'transparent'}*/}
                                {/*                onClick={() => handlePopOverOpen(idx)}*/}
                                {/*            >*/}
                                {/*                <MoreVerticalIcon variant={'secondary'} />*/}
                                {/*            </Button>*/}
                                {/*        </Popover.Trigger>*/}
                                {/*        <Popover.Content className={styles.rootBodyItemElementPop}>*/}
                                {/*            <p>View more info</p>*/}
                                {/*        </Popover.Content>*/}
                                {/*    </Popover>*/}
                                {/*</span>*/}
                            </div>
                        ))
                    )}
                    <Pagination
                        pageNo={pageNo}
                        setPageNo={setPageNo}
                        totalPages={Math.ceil((data?.count ?? 1) / 10)}
                        currentPage={pageNo ?? 1}
                    />
                </Card>
            )}
            {nextLoading && (
                <div className={styles.rootLoading}>
                    <Spinner variant="primary" size={'large'} />
                </div>
            )}
        </Card>
    );
};

export default Transactions;
