'use client';

import React, { useCallback, useEffect, useState } from 'react';
import styles from './VoucherOverview.module.scss';
import { VoucherProduct } from '@common/types/apiDataTypes';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints, Pages } from '@common/enum';
import {
    Accordion,
    Badge,
    Button,
    IconButton,
    Select,
    Skeleton,
    TextInput,
    Tooltip,
} from '@contentful/f36-components';
import Notification from '@components/Notification';
import { PlaceOrderPayload } from '@common/types/apiPayloadTypes';
import { getErrorMessage } from '@common/utils';
import DummyImage from '@assets/default-image.webp';
import Star from '@assets/ic-3d-star.svg';
import Gift from '@assets/ic-gift-blue.svg';
import userStore from '@store/userStore';
import Card from '@components/Card/Card';
import { ArrowBackwardIcon, ErrorCircleOutlineIcon } from '@contentful/f36-icons';
import { useRouter } from 'next/navigation';
import { Minus, Plus, ShoppingCart } from 'lucide-react';
import catalogStore from '@store/catalogStore';

const Page = () => {
    const user = userStore((state) => state);
    const setPlaceOrderData = catalogStore((state) => state.setPlaceOrderData);
    const router = useRouter();

    const pathSegments = window.location.pathname.split('/');
    const id = pathSegments[pathSegments.length - 1];

    const [voucherData, setVoucherData] = useState<VoucherProduct>();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState<PlaceOrderPayload>();
    const [purchaseLoading, setPurchaseLoading] = useState(false);
    const [cartLoading, setCartLoading] = useState(false);
    const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);

    // Helper function to strip HTML and get plain text for length checking
    const getPlainText = (html: string) => {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = html;
        return tempDiv.textContent || tempDiv.innerText || '';
    };

    // Helper function to truncate HTML content
    const truncateHtmlContent = (html: string, maxLength: number = 220) => {
        const plainText = getPlainText(html);
        if (plainText.length <= maxLength) return html;

        // Simple truncation - you might want to make this more sophisticated
        const truncatedText = plainText.substring(0, maxLength) + '...';
        return truncatedText;
    };

    const toggleDescription = () => {
        setIsDescriptionExpanded(!isDescriptionExpanded);
    };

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
            setVoucherData(res);
            setFormData({
                product_id: res?.product_id ?? 0,
                denomination: Number(res?.value_denominations?.split(',')[0]),
                quantity: 1,
            });
        }
        setLoading(false);
    }, [id]);

    const handleAddToCart = useCallback(async () => {
        setCartLoading(true);
        const [res, err] = await makeApiRequest({
            url: EndPoints.ADD_TO_CART,
            method: 'POST',
            requestConfig: {
                data: {
                    voucher: id,
                    quantity: formData?.quantity,
                    denomination: formData?.denomination,
                },
            },
        });
        if (res) {
            Notification.success('Item successfully added to your cart.');
        } else {
            Notification.error((getErrorMessage(err) as string) ?? 'Internal server error');
        }
        setCartLoading(false);
    }, [formData?.denomination, formData?.quantity, id]);

    // const handlePurchase = useCallback(async () => {
    //     setPurchaseLoading(true);
    //     if ((formData?.denomination ?? 0) > (user?.points?.points ?? 0)) {
    //         setPurchaseLoading(false);
    //         return Notification?.error('Oops! You don’t have enough points to place this order.');
    //     }
    //
    //     if (voucherData?.meta?.is_phone_number_mandatory && formData?.phone_number?.length === 10)
    //         console.log('is mobile number mandatory', true);
    //     else {
    //         const [res, err] = await makeApiRequest({
    //             url: EndPoints.PLACE_ORDER,
    //             method: 'POST',
    //             requestConfig: { data: formData },
    //         });
    //         if (res) {
    //             Notification.success('Your order has been placed.');
    //         } else {
    //             Notification.error((getErrorMessage(err) as string) ?? 'Internal server error');
    //         }
    //     }
    //     setPurchaseLoading(false);
    // }, [formData, user?.points?.points, voucherData?.meta?.is_phone_number_mandatory]);

    const handleSelect = useCallback(
        (e: React.ChangeEvent<HTMLSelectElement | HTMLTextAreaElement | HTMLInputElement>) => {
            const { name, value } = e.target;
            setFormData((prv) => ({
                product_id: prv?.product_id ?? 0,
                denomination: prv?.denomination ?? 0,
                quantity: prv?.quantity ?? 0,
                [name]: value ?? 0,
            }));
        },
        [],
    );

    const handleQuantity = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
        const name = e.currentTarget.name;
        setFormData((prv) => ({
            ...prv,
            product_id: prv?.product_id ?? 0,
            denomination: prv?.denomination ?? 0,
            quantity: name === 'minus' ? (prv?.quantity ?? 0) - 1 : (prv?.quantity ?? 0) + 1,
        }));
    }, []);

    useEffect(() => {
        if (id) {
            void fetchData();
        }
    }, [id]);

    return (
        <div className={styles.root}>
            <div className={styles.rootBackward}>
                {/* <span onClick={() => router.push('/market-place/product')}>
                    <ArrowBackwardIcon variant={'secondary'} /> Back to Marketplace
                </span> */}
                <div onClick={() => router.push(Pages.CART)} className={styles.rootCart}>
                    <ShoppingCart size={32} />
                    <div className={styles.rootCartCount}>{/* <span>10</span> */}</div>
                </div>
            </div>
            <div className={styles.rootMain}>
                <div className={styles.rootRight}>
                    <div className={styles.rootRightImg}>
                        {loading ? (
                            <Skeleton.Image width={450} height={450} />
                        ) : (
                            <img
                                src={
                                    (voucherData?.image_url?.length ?? 0 > 0)
                                        ? voucherData?.image_url
                                        : DummyImage?.src
                                }
                                onError={(e) => {
                                    e.currentTarget.src = DummyImage?.src;
                                }}
                                alt={voucherData?.name ?? ''}
                                width={450}
                                height={450}
                            />
                        )}
                        <div className={styles.rootRightImgBadge}>
                            <span>
                                {voucherData?.categories.split(',')[0]?.split('_').join(' ')}
                            </span>
                        </div>
                        {/* {Number(voucherData?.meta?.discount ?? 0) > 0 && (
                            <div className={styles.rootRightImgDiscount}>
                                <span>{voucherData?.meta?.discount}% OFF</span>
                            </div>
                        )} */}
                    </div>
                    {/* <Card className={styles.rootRightTnc}>
                        <span className={styles.rootRightTncHeading}>
                            {' '}
                            <ErrorCircleOutlineIcon variant={'warning'} />
                            Terms and Conditions
                        </span>
                        <div
                            dangerouslySetInnerHTML={{
                                __html: voucherData?.terms_and_conditions || '',
                            }}
                        />
                    </Card> */}
                </div>
                <div className={styles.rootLeft}>
                    {/* <div className={styles.rootLeftBadge}>
                        <Badge variant={'secondary'}>
                            <span className={styles.rootLeftBadgeDays} >
                                {voucherData?.categories.split(',')[0]?.split('_').join(' ')}
                            </span>
                        </Badge>
                    </div> */}
                    <span className={styles.rootLeftName}>{voucherData?.name}</span>
                    <div className={styles.rootLeftDesc}>
                        {/* <div
                            dangerouslySetInnerHTML={{
                                __html: isDescriptionExpanded
                                    ? voucherData?.description || ''
                                    : truncateHtmlContent(voucherData?.description || ''),
                            }}
                        /> */}
                        <Accordion className={styles.rootLeftDescAcc}>
                            <Accordion.Item title="Description">
                                <div
                                    // className={styles.rootLeftAccItemBody}
                                    dangerouslySetInnerHTML={{
                                        __html: voucherData?.description || '',
                                    }}
                                />
                            </Accordion.Item>
                        </Accordion>
                        {/* {voucherData?.description && getPlainText(voucherData.description).length > 220 && (
                            <button
                                onClick={toggleDescription}
                                className={styles.rootLeftDescButton}
                            >
                                {isDescriptionExpanded ? 'Read Less' : 'Read More'}
                            </button>
                        )} */}
                    </div>
                    <div className={styles.rootLeftContainer}>
                        <div className={styles.rootLeftContainerHeading}>
                            <span>Select Value</span>
                            <span>Choose your preferred gift card value</span>
                        </div>
                        <div className={styles.rootLeftDetails}>
                            <div className={styles.rootLeftPrice}>
                                {/* <Star /> */}
                                {(voucherData?.value_denominations?.split(',')?.length ?? 0) > 1 ? (
                                    <Select
                                        value={formData?.denomination.toString()}
                                        name={'denomination'}
                                        onChange={handleSelect}
                                        className={styles.rootLeftPriceSelect}
                                    >
                                        {voucherData?.value_denominations
                                            ?.split(',')
                                            .map((value) => (
                                                <option key={value} value={Number(value)}>
                                                    {value}
                                                </option>
                                            ))}
                                    </Select>
                                ) : (
                                    <span style={{ fontWeight: '500' }}>
                                        {' '}
                                        {voucherData?.value_denominations}
                                    </span>
                                )}
                            </div>
                        </div>
                        <div className={styles.rootLeftQty}>
                            <span>Quantity </span>
                            <div className={styles.rootLeftQtyButtons}>
                                <p>(Max {voucherData?.order_quantity_limit} per order)</p>
                                <Button
                                    name={'minus'}
                                    id={voucherData?.product_id.toString() ?? '0'}
                                    onClick={handleQuantity}
                                    variant={'secondary'}
                                    isDisabled={formData?.quantity === 1}
                                >
                                    <Minus size={16} />
                                </Button>
                                {/* <TextInput
                                    value={formData?.quantity.toString()}
                                    onChange={handleSelect}
                                    name={'quantity'}
                                    placeholder={'0'}
                                    type={'number'}
                                /> */}
                                <span>{formData?.quantity ?? 1}</span>
                                <Button
                                    name={'plus'}
                                    id={voucherData?.product_id.toString() ?? '0'}
                                    onClick={handleQuantity}
                                    isDisabled={
                                        formData?.quantity === voucherData?.order_quantity_limit
                                    }
                                    variant={'secondary'}
                                >
                                    <Plus size={16} />
                                </Button>
                            </div>
                        </div>
                        <span className={styles.rootLeftQtyHr}></span>
                        <div className={styles.rootLeftBadge}>
                            {voucherData?.meta?.delivery_type === 'realtime' ? (
                                <Badge variant={'secondary'}>
                                    <span className={styles.rootLeftBadgeRecommended}>
                                        Instant delivery
                                    </span>
                                </Badge>
                            ) : (
                                <Badge variant={'secondary'}>
                                    <span className={styles.rootLeftBadgeDays}>
                                        Delivery in {voucherData?.meta?.tat_in_days}{' '}
                                        {Number(voucherData?.meta?.tat_in_days) > 1
                                            ? 'days'
                                            : 'day'}
                                    </span>
                                </Badge>
                            )}
                            {voucherData?.meta?.is_recommended && (
                                <Badge variant={'positive'}>
                                    <span className={styles.rootLeftBadgeRecommended}>
                                        Recommended
                                    </span>
                                </Badge>
                            )}
                        </div>
                        <div className={styles.rootLeftTotal}>
                            <span>Total: </span>
                            <div className={styles.rootLeftTotalAmount}>
                                <Star />
                                {Number(formData?.denomination) * Number(formData?.quantity)}
                            </div>
                        </div>
                        <div className={styles.rootLeftButtons}>
                            <Button
                                isLoading={cartLoading}
                                onClick={handleAddToCart}
                                variant={'secondary'}
                            >
                                Add to Cart
                            </Button>
                            <Button
                                isLoading={purchaseLoading}
                                onClick={() => {
                                    // void handlePurchase();
                                    setPlaceOrderData(formData);
                                    router.push(`product/checkout-product/${voucherData?.id}`);
                                }}
                                variant={'primary'}
                            >
                                Purchase Now
                            </Button>
                        </div>
                    </div>
                    {/* <Card className={styles.rootLeftTnc}>
                        <span className={styles.rootLeftTncHeading}>
                            {' '}
                            <Gift />
                            How to Redeem
                        </span>
                        <div
                            dangerouslySetInnerHTML={{
                                __html: voucherData?.redemption_instructions || '',
                            }}
                        />
                    </Card> */}
                </div>
            </div>
            <Accordion className={styles.rootLeftAcc}>
                <Card className={styles.rootLeftAccItem}>
                    <Accordion.Item title="Redemption Instructions">
                        <div
                            className={styles.rootLeftAccItemBody}
                            dangerouslySetInnerHTML={{
                                __html: voucherData?.redemption_instructions || '',
                            }}
                        />
                    </Accordion.Item>
                </Card>
                <Card className={styles.rootLeftAccItem}>
                    <Accordion.Item className={styles.rootLeftAccItem} title="Terms and Conditions">
                        <div
                            className={styles.rootLeftAccItemBody}
                            dangerouslySetInnerHTML={{
                                __html: voucherData?.terms_and_conditions || '',
                            }}
                        />
                    </Accordion.Item>
                </Card>
            </Accordion>
        </div>
    );
};

export default Page;
