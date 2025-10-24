'use client';

import React, { useEffect, useState } from 'react';
import styles from './OrderDetails.module.scss';
import Card from '@components/Card/Card';
import { ProgressStepper } from '@contentful/f36-progress-stepper';
import { VoucherTransaction } from '@common/types/apiDataTypes';
import { EndPoints } from '@common/enum';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { useRouter } from 'next/navigation';
import Star from '@assets/ic-3d-star.svg';

const Page = () => {
    const router = useRouter();
    const [orderData, setOrderData] = useState<VoucherTransaction | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchOrderData = async (id: string) => {
        setLoading(true);
        const [response, error] = await makeApiRequest<VoucherTransaction>({
            url: EndPoints.PLACE_ORDER,
            requestConfig: {
                params: { id },
            },
        });

        if (!error && response) {
            setOrderData(response);
        }

        setLoading(false);
    };

    useEffect(() => {
        const pathSegments = window.location.pathname.split('/');
        const id = pathSegments[pathSegments.length - 1];

        if (id) {
            void fetchOrderData(id);
        }
    }, []);

    return (
        <div className={styles.root}>
            <div className={styles.rootHead}>
                <span>Your Orders</span>
            </div>
            <div className={styles.rootBody}>
                <Card className={styles.rootBodyLeft}>
                    <div className={styles.rootHr}></div>
                    {/*{loading && (*/}
                    {/*    <Skeleton.Container className={styles.rootBodyLeftCenter}>*/}
                    {/*        {Array.from({ length: 5 }, (_, idx) => (*/}
                    {/*            <Skeleton.Image key={idx} width={500} height={100} />*/}
                    {/*        ))}*/}
                    {/*    </Skeleton.Container>*/}
                    {/*)}*/}
                    <div className={styles.rootBodyLeftCenter}>
                        <div className={styles.rootBodyLeftCenterCheckbox}>
                            {/*<input*/}
                            {/*    style={{ cursor: 'pointer' }}*/}
                            {/*    id={item?.voucher?.product_id?.toString()}*/}
                            {/*    onChange={handleSelectItem}*/}
                            {/*    type={'checkbox'}*/}
                            {/*/>*/}
                        </div>
                        <div className={styles.rootBodyLeftCenterImg}>
                            <img
                                onClick={() =>
                                    router.push(`/market-place/${orderData?.voucher?.id}`)
                                }
                                src={orderData?.voucher?.image_url}
                                alt={''}
                            />
                            {/*<div className={styles.rootBodyLeftCenterQty}>*/}
                            {/*    {orderData?.quantity}*/}
                            {/*</div>*/}
                        </div>
                        <div className={styles.rootBodyLeftCenterDesc}>
                            <div className={styles.rootBodyLeftCenterDescFirst}>
                                <span
                                    onClick={() =>
                                        router.push(`/market-place/${orderData?.voucher?.id}`)
                                    }
                                    className={styles.rootBodyLeftCenterDescFirstName}
                                >
                                    {orderData?.voucher?.name}
                                </span>
                                <span className={styles.rootBodyLeftCenterDescFirstQty}>
                                    {(orderData?.voucher?.order_quantity_limit ?? 0) > 0 && (
                                        <>
                                            {orderData?.voucher?.order_quantity_limit ?? 0}{' '}
                                            {(orderData?.voucher?.order_quantity_limit ?? 0) > 1
                                                ? 'quantities'
                                                : 'quantity'}{' '}
                                            available
                                        </>
                                    )}
                                </span>
                            </div>
                            <span className={styles.rootBodyLeftCenterDescDelivary}>
                                {/*{Number(orderData?.response_data?.data?.placeOrder?) > 0 && (*/}
                                {/*    <>*/}
                                {/*        Delivery in {orderData?.voucher?.meta?.tat_in_days}{' '}*/}
                                {/*        {(orderData?.voucher?.meta?.tat_in_days ?? 0 > 1)*/}
                                {/*            ? 'days'*/}
                                {/*            : 'day'}*/}
                                {/*    </>*/}
                                {/*)}*/}
                            </span>
                            <div className={styles.rootBodyLeftCenterDescPrice}>
                                <label>
                                    <Star />
                                </label>
                                <span style={{ fontWeight: '500' }}>{orderData?.denomination}</span>
                            </div>
                        </div>
                    </div>
                    <div className={styles.rootHr}></div>
                    <div
                        style={{
                            height: '400px',
                            display: 'flex',
                            justifyContent: 'start',
                        }}
                    >
                        <ProgressStepper
                            activeStep={4}
                            orientation="vertical"
                            ariaLabel="Vertical progress stepper with labels"
                        >
                            <ProgressStepper.Step
                                state="complete"
                                labelText="Order Confirmed, July 28"
                            />
                            <ProgressStepper.Step state="complete" labelText="Shipped" />
                            <ProgressStepper.Step labelText="Delivered" />
                        </ProgressStepper>
                    </div>
                </Card>
                <Card className={styles.rootBodyRight}>
                    <span className={styles.rootBodyRightHeading}>Order Summary</span>
                    <div className={styles.rootHr}></div>
                    <div className={styles.rootBodyRightPrice}>
                        <span className={styles.rootBodyRightPriceName}>Price</span>
                        <span className={styles.rootBodyRightPriceValue}>
                            {orderData?.denomination}
                        </span>
                    </div>

                    <div className={styles.rootBodyRightPrice}>
                        <span className={styles.rootBodyRightPriceName}>Net Order Value</span>
                        <span className={styles.rootBodyRightPriceValue}>
                            {' '}
                            {orderData?.denomination}
                        </span>
                    </div>
                    <div className={styles.rootHr}></div>
                    <div className={styles.rootBodyRightPrice}>
                        <span className={styles.rootBodyRightPriceName}>
                            Total Order Value (Inc. all Taxes)
                        </span>
                        <span className={styles.rootBodyRightPriceValue}>
                            {orderData?.denomination}
                        </span>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default Page;
