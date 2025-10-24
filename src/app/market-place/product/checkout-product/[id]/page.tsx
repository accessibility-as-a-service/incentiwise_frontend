'use client';

import React, { useCallback, useEffect, useState } from 'react';
import styles from './Checkout.module.scss';
import Card from '@components/Card/Card';
import { Button, FormControl, Select, Skeleton, TextInput } from '@contentful/f36-components';
import { MinusIcon, PlusIcon } from '@contentful/f36-icons';
import { PlaceOrderPayload } from '@common/types/apiPayloadTypes';
import Star from '@assets/ic-3d-star.svg';
import DummyImage from '@assets/default-image.webp';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { VoucherProduct } from '@common/types/apiDataTypes';
import { EndPoints } from '@common/enum';
import Notification from '@components/Notification';
import { getErrorMessage } from '@common/utils';
import userStore from '@store/userStore';
import { useParams } from 'next/navigation';
import Badge from '@components/ui/Badge/Badge';
import catalogStore from '@store/catalogStore';

const Page = ({}) => {
    const user = userStore((state) => state);
    const placeOrderData = catalogStore((state) => state.placeOrderData);
    const params = useParams();
    const id = params?.id;

    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState<PlaceOrderPayload>();
    const [purchaseLoading, setPurchaseLoading] = useState(false);
    const [voucher, serVoucher] = useState<VoucherProduct>();

    const fetchData = useCallback(async () => {
        setLoading(true);
        const [res, err] = await makeApiRequest<VoucherProduct>({
            url: EndPoints.REWARDS_VOUCHERS,
            requestConfig: {
                params: {
                    id: id,
                },
            },
        });
        if (res) {
            serVoucher(res);
            setFormData({
                product_id: res?.product_id ?? 0,
                denomination: Number(res?.value_denominations?.split(',')[0]),
                quantity: 1,
            });
        }
        setLoading(false);
    }, [id]);

    const handleSubmit = useCallback(() => {
        // console.log('form Data ;================', formData);
    }, [formData]);

    const handleQuantity = useCallback((op: string, id: number) => {
        if (op === 'plus') {
            setFormData((prv) => {
                if (!prv) return;

                if (prv?.product_id === id) {
                    return {
                        ...prv,
                        quantity: prv?.quantity + 1,
                    };
                } else {
                    return prv;
                }
            });
        } else {
            setFormData((prv) => {
                if (!prv) return;

                if (prv?.product_id === id) {
                    return {
                        ...prv,
                        quantity: prv?.quantity - 1,
                    };
                } else {
                    return prv;
                }
            });
        }
    }, []);

    const handlePurchase = useCallback(async () => {
        setPurchaseLoading(true);
        if ((formData?.denomination ?? 0) > (user?.points?.points ?? 0)) {
            setPurchaseLoading(false);
            return Notification?.error('Oops! You don’t have enough points to place this order.');
        }
        if (voucher?.meta?.is_phone_number_mandatory && (formData?.phone_number?.length ?? 0) < 1) {
            setPurchaseLoading(false);
            return Notification?.error('Mobile number is mandatory for this order.');
        }

        if (voucher?.meta?.is_phone_number_mandatory && formData?.phone_number?.length === 10)
            console.log('is mobile number mandatory', true);
        else {
            const data = {
                ...placeOrderData,
                denomination: Number(placeOrderData?.denomination),
            };
            const [res, err] = await makeApiRequest({
                url: EndPoints.PLACE_ORDER,
                method: 'POST',
                requestConfig: { data: data },
            });
            if (res) {
                Notification.success('Your order has been placed.');
            } else {
                Notification.error((getErrorMessage(err) as string) ?? 'Internal server error');
            }
        }
        setPurchaseLoading(false);
    }, [placeOrderData, user?.points?.points, voucher?.meta?.is_phone_number_mandatory]);

    const handleMobileNumber = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData((prv) => {
            if (!prv) return;
            return {
                ...prv,
                phone_number: e.target.value.toString(),
            };
        });
    }, []);

    useEffect(() => {
        if (id !== 'product' && id) {
            void fetchData();
        }
    }, [id]);

    return (
        <div className={styles.root}>
            <div className={styles.rootHead}>
                <span>Checkout</span>
            </div>
            <div className={styles.rootBody}>
                <Card className={styles.rootBodyLeft}>
                    {loading && (
                        <Skeleton.Container className={styles.rootBodyLeftCenter}>
                            {Array.from({ length: 5 }, (_, idx) => (
                                <Skeleton.Image key={idx} width={500} height={100} />
                            ))}
                        </Skeleton.Container>
                    )}
                    <div className={styles.rootBodyLeftCenter}>
                        <div className={styles.rootBodyLeftCenterImg}>
                            <img
                                src={
                                    (voucher?.image_url?.length ?? 0) > 0
                                        ? voucher?.image_url
                                        : DummyImage?.src
                                }
                                alt={''}
                            />
                            <div className={styles.rootBodyLeftCenterQty}>
                                <span>Quantity:</span>
                                <span className={styles.rootBodyLeftCenterQtyCount}>
                                    {placeOrderData?.quantity}
                                </span>
                            </div>
                        </div>
                        <div className={styles.rootBodyLeftCenterDesc}>
                            <div className={styles.rootBodyLeftCenterDescFirst}>
                                <span className={styles.rootBodyLeftCenterDescFirstName}>
                                    {voucher?.name}
                                </span>
                                <span>
                                    <div
                                        dangerouslySetInnerHTML={{
                                            __html: voucher?.description || '',
                                        }}
                                    />
                                </span>

                                <div className={styles.rootBodyLeftCenterDescFirstBadges}>
                                    <Badge variant={'secondary'}>{voucher?.categories}</Badge>
                                    {voucher?.meta?.is_recommended && <Badge>Recommended</Badge>}
                                    {voucher?.meta?.delivery_type === 'realtime' && (
                                        <Badge variant={'positive'}>Instant Delivery</Badge>
                                    )}
                                </div>
                                <span className={styles.rootBodyLeftCenterDescFirstQty}>
                                    {(voucher?.order_quantity_limit ?? 0) > 0 && (
                                        <>
                                            {voucher?.order_quantity_limit ?? 0}{' '}
                                            {(voucher?.order_quantity_limit ?? 0) > 1
                                                ? 'quantities'
                                                : 'quantity'}{' '}
                                            available
                                        </>
                                    )}
                                </span>
                            </div>
                            <span className={styles.rootBodyLeftCenterDescDelivary}>
                                {Number(voucher?.meta?.tat_in_days) > 0 && (
                                    <>
                                        Delivery in {voucher?.meta?.tat_in_days}{' '}
                                        {(voucher?.meta?.tat_in_days ?? 0 > 1) ? 'days' : 'day'}
                                    </>
                                )}
                            </span>
                            <div className={styles.rootBodyLeftCenterDescPrice}>
                                <label>
                                    <Star />
                                </label>
                                <span className={styles.rootBodyLeftCenterDescPriceValue}>
                                    {(placeOrderData?.denomination ?? 1) *
                                        (placeOrderData?.quantity ?? 1)}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className={styles.rootHr}></div>
                    {voucher?.meta?.is_phone_number_mandatory && (
                        <div className={styles.rootBodyLeftMobile}>
                            <FormControl.Label>Mobile number</FormControl.Label>
                            <TextInput
                                placeholder={'Enter your mobile number'}
                                value={formData?.phone_number}
                                type={'number'}
                                name={'phone_number'}
                                onInput={handleMobileNumber}
                            />
                        </div>
                    )}

                    <div className={styles.rootBodyLeftBottom}>
                        <Button
                            isLoading={purchaseLoading}
                            onClick={handlePurchase}
                            variant={'primary'}
                        >
                            Place Order
                        </Button>
                    </div>
                </Card>
                <Card className={styles.rootBodyRight}>
                    <span className={styles.rootBodyRightHeading}>Order Summary</span>
                    <div className={styles.rootHr}></div>
                    <div className={styles.rootBodyRightPrice}>
                        <span className={styles.rootBodyRightPriceName}>Price</span>
                        <span className={styles.rootBodyRightPriceValue}>
                            {(placeOrderData?.denomination ?? 0) * (placeOrderData?.quantity ?? 1)}
                        </span>
                    </div>

                    <div className={styles.rootBodyRightPrice}>
                        <span className={styles.rootBodyRightPriceName}>Net Order Value</span>
                        <span className={styles.rootBodyRightPriceValue}>
                            {' '}
                            {(placeOrderData?.denomination ?? 0) * (placeOrderData?.quantity ?? 1)}
                        </span>
                    </div>
                    <div className={styles.rootHr}></div>
                    <div className={styles.rootBodyRightPrice}>
                        <span className={styles.rootBodyRightPriceName}>
                            Total Order Value (Inc. all Taxes)
                        </span>
                        <span className={styles.rootBodyRightPriceValue}>
                            {(placeOrderData?.denomination ?? 0) * (placeOrderData?.quantity ?? 1)}
                        </span>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default Page;
