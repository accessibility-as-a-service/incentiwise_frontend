'use client';

import React, { useCallback } from 'react';
import styles from './Orders.module.scss';
import User from '@assets/ic-silver-medal.webp';
import Card from '@components/Card/Card';
import useApi from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import { useRouter } from 'next/navigation';
import { ApiResponse, VoucherTransaction } from '@common/types/apiDataTypes';
import { Select, TextInput } from '@contentful/f36-components';
import EmptyCart from '@assets/ic-empty-cart.svg';

const Page = () => {
    const router = useRouter();

    const [orderHistory, loading] = useApi<ApiResponse<VoucherTransaction>>({
        url: EndPoints.PLACE_ORDER,
    });

    const orderStatus = useCallback((status: string) => {
        if (status === 'failed') {
            return '🔴 Your order has failed to be placed';
        } else if (status === 'delivered') {
            return '🟢 Your item has been delivered';
        } else if (status === 'pending') {
            return '🟡 Your item status is pending';
        }
    }, []);

    return (
        <div className={styles.root}>
            <div className={styles.rootHeading}>
                <TextInput type={'search'} placeholder={'Search your order here...'} />
                <Select>
                    <option>Select Status</option>
                    <option>Pending</option>
                    <option>Failed</option>
                    <option>Success</option>
                </Select>
            </div>
            <div className={styles.rootBody}>
                {orderHistory?.results.map((item, idx) => (
                    <Card
                        onClick={() => router.push(EndPoints.YOUR_ORDERS + `/${item?.id}`)}
                        className={styles.rootBodyCard}
                        key={idx}
                    >
                        <img
                            src={item?.voucher?.image_url ?? User}
                            height={120}
                            width={200}
                            alt={'name'}
                        />
                        <span className={styles.rootBodyCardName}>{item?.voucher?.name}</span>
                        <span className={styles.rootBodyCardPrice}>Rs. {item?.denomination}</span>
                        <div className={styles.rootBodyCardStatus}>
                            {/*<span>Delivered on june 29</span>*/}
                            <span>
                                {' '}
                                {orderStatus(
                                    item?.response_data?.data?.placeOrder?.data?.deliveryStatus ??
                                        item?.status,
                                )}
                            </span>
                        </div>
                    </Card>
                ))}
                {!loading && orderHistory?.results?.length === 0 && (
                    <Card className={styles.rootBodyEmpty}>
                        <EmptyCart />
                        <div>
                            <span>No orders found.</span>
                            <span>Start by placing your first order!</span>
                        </div>
                    </Card>
                )}
            </div>
        </div>
    );
};

export default Page;
