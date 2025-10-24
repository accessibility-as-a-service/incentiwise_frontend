'use client';

import React, { useCallback, useMemo, useState } from 'react';
import styles from './cart.module.scss';
import Card from '@components/Card/Card';
import { Button, Skeleton, Spinner, TextInput } from '@contentful/f36-components';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints, Pages } from '@common/enum';
import { MinusIcon, PlusIcon, WarningIcon } from '@contentful/f36-icons';
import { ApiResponse, CartDataType } from '@common/types/apiDataTypes';
import Notification from '@components/Notification';
import { PlaceOrderPayload } from '@common/types/apiPayloadTypes';
import EmptyCart from '@assets/ic-empty-cart.svg';
import Star from '@assets/ic-3d-star.svg';
import DummyImage from '@assets/ic-dummy-image.webp';
import DeleteSvg from '@assets/ic-delete.svg';
import Gift from '@assets/ic-gift-blue.svg';
import { useRouter } from 'next/navigation';
import catalogStore from '@store/catalogStore';
import { Loader } from 'lucide-react';

const Cart = () => {
    const router = useRouter();
    const setPlaceOrderData = catalogStore((state) => state.setPlaceOrderData);
    const [cartItems, loading, error, setCartItems] = useApi<ApiResponse<CartDataType>>({
        url: EndPoints.ADD_TO_CART,
    });

    const [formData, setFormData] = useState<PlaceOrderPayload[]>();

    const orderPrice = useMemo(() => {
        let sum;
        if ((formData?.length ?? 0) > 0) {
            sum = formData
                ?.map((item) => item?.denomination * item?.quantity)
                ?.reduce((acc, val) => acc + val);
        }
        return sum;
    }, [formData]);

    const handleDelete = useCallback(
        async (id: string) => {
            const [res, err] = await makeApiRequest({
                url: EndPoints.ADD_TO_CART,
                method: 'DELETE',
                requestConfig: {
                    params: {
                        id: id,
                    },
                },
            });
            if (!err) {
                setCartItems((prv) => {
                    if (!prv) return;
                    const data = prv?.results?.filter((item) => {
                        if (item?.id !== id) {
                            return {
                                ...item,
                                quantity: item?.quantity + 1,
                            };
                        }
                    });
                    return {
                        ...prv,
                        count: prv.count - 1,
                        results: data,
                    };
                });
                Notification.success('Item deleted from the cart');
            }
        },
        [setCartItems],
    );

    const handleSubmit = useCallback(() => {
        setPlaceOrderData(formData?.[0]);
        router.push(`market-place/product/checkout-product/${formData?.[0]?.id}`);
        // setPurchaseVoucher(voucher);
        // setIsPurchase(true);
    }, [formData, router, setPlaceOrderData]);

    const handleQuantity = useCallback(
        (op: string, id: number) => {
            if (op === 'plus') {
                setFormData((prv) => {
                    if (!prv) return;
                    return prv?.map((item) => {
                        if (item?.product_id === id) {
                            return {
                                ...item,
                                quantity: item?.quantity + 1,
                            };
                        } else {
                            return item;
                        }
                    });
                });
                setCartItems((prv) => {
                    if (!prv) return;
                    const data = prv?.results?.map((item) => {
                        if (item?.voucher?.product_id === id) {
                            return {
                                ...item,
                                quantity: item?.quantity + 1,
                            };
                        } else {
                            return item;
                        }
                    });
                    return {
                        ...prv,
                        results: data,
                    };
                });
            } else {
                setFormData((prv) => {
                    if (!prv) return;
                    return prv?.map((item) => {
                        if (item?.product_id === id) {
                            return {
                                ...item,
                                quantity: item?.quantity - 1,
                            };
                        } else {
                            return item;
                        }
                    });
                });
                setCartItems((prv) => {
                    if (!prv) return;
                    const data = prv?.results?.map((item) => {
                        if (item?.voucher?.product_id === id) {
                            return {
                                ...item,
                                quantity: item?.quantity - 1,
                            };
                        } else {
                            return item;
                        }
                    });
                    return {
                        ...prv,
                        results: data,
                    };
                });
            }
        },
        [setCartItems],
    );

    const handlePriceChange = useCallback(
        (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
            const { id, value } = e.currentTarget;
            setCartItems((prv) => {
                if (!prv) return;
                const data = prv?.results?.map((item) => {
                    if (item?.voucher?.product_id === Number(id)) {
                        return {
                            ...item,
                            denomination: value,
                        };
                    } else {
                        return item;
                    }
                });
                return {
                    ...prv,
                    results: data,
                };
            });

            setFormData((prv) => {
                if (!prv) return;
                return prv?.map((item) => {
                    if (item?.product_id === Number(id)) {
                        return {
                            ...item,
                            denomination: Number(value),
                        };
                    } else {
                        return item;
                    }
                });
            });
        },
        [setCartItems],
    );

    const handleSelectItem = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const { checked, id } = e.target;
            if (checked) {
                if ((formData?.length ?? 0) > 0) {
                    Notification.warning('Only one item can be placed at a time.');
                    e.target.checked = false;

                    return;
                }
                const result = cartItems?.results?.find(
                    (item) => item?.voucher?.product_id === Number(id),
                );
                const finalResult = {
                    product_id: result?.voucher?.product_id ?? 0,
                    denomination: Number(result?.denomination),
                    quantity: result?.quantity ?? 0,
                    id: result?.voucher?.id,
                    name: result?.voucher?.name,
                };
                setFormData((prv) => {
                    return [...(prv ?? []), finalResult];
                });
            } else {
                setFormData((prv) => prv?.filter((item) => item?.product_id !== Number(id)));
            }
        },
        [cartItems?.results, formData?.length],
    );

    const handleDisable = useCallback((qty: number, limit: number | undefined) => {
        if (!limit) {
            return false;
        } else {
            if (qty >= limit) {
                return true;
            }
        }
    }, []);

    return (
        <div className={styles.root}>
            <div className={styles.rootHead}>
                <span>Your Items</span>
            </div>
            {loading && (
                <div className={styles.rootLoading}>
                    <Spinner variant="primary" size="large" />
                </div>
            )}
            {(cartItems?.results?.length ?? 0) > 0 ? (
                <>
                    <div className={styles.rootBody}>
                        <Card className={styles.rootBodyLeft}>
                            <span className={styles.rootBodyLeftCat}>
                                {cartItems?.results?.length ?? 0}{' '}
                                {(cartItems?.results?.length ?? 0 > 1) ? 'Items' : 'Item'} in your
                                cart
                            </span>

                            <div className={styles.rootHr}></div>
                            {cartItems?.results?.map((item) => (
                                <>
                                    <div className={styles.rootBodyLeftCenter}>
                                        <div className={styles.rootBodyLeftCenterCheckbox}>
                                            <input
                                                style={{ cursor: 'pointer' }}
                                                id={item?.voucher?.product_id?.toString()}
                                                onChange={handleSelectItem}
                                                type={'checkbox'}
                                            />
                                        </div>
                                        <div className={styles.rootBodyLeftCenterImg}>
                                            <img
                                                src={
                                                    (item?.voucher?.image_url?.length ?? 0) > 0
                                                        ? item?.voucher?.image_url
                                                        : DummyImage?.src
                                                }
                                                alt={''}
                                            />
                                        </div>
                                        <div className={styles.rootBodyLeftCenterDesc}>
                                            <div className={styles.rootBodyLeftCenterDescFirst}>
                                                <span
                                                    className={
                                                        styles.rootBodyLeftCenterDescFirstName
                                                    }
                                                >
                                                    {item?.voucher?.name}
                                                </span>
                                                <span
                                                    className={
                                                        styles.rootBodyLeftCenterDescFirstQty
                                                    }
                                                >
                                                    {(item?.voucher?.order_quantity_limit ?? 0) >
                                                        0 && (
                                                        <>
                                                            {item?.voucher?.order_quantity_limit ??
                                                                0}{' '}
                                                            {(item?.voucher?.order_quantity_limit ??
                                                                0) > 1
                                                                ? 'Quantities'
                                                                : 'Quantity'}{' '}
                                                            available
                                                        </>
                                                    )}
                                                </span>
                                                <span
                                                    className={
                                                        styles.rootBodyLeftCenterDescFirstCategory
                                                    }
                                                >
                                                    Food & Beverage
                                                </span>
                                            </div>
                                            <span className={styles.rootBodyLeftCenterDescDelivary}>
                                                {Number(item?.voucher?.meta?.tat_in_days) > 0 && (
                                                    <>
                                                        Delivery in{' '}
                                                        {item?.voucher?.meta?.tat_in_days}{' '}
                                                        {(item?.voucher?.meta?.tat_in_days ?? 0 > 1)
                                                            ? 'days'
                                                            : 'day'}
                                                    </>
                                                )}
                                            </span>
                                            <div className={styles.rootBodyLeftCenterDescPrice}>
                                                <span>Choose Value:</span>

                                                {/*{(item?.voucher?.value_denominations?.split(',')*/}
                                                {/*    ?.length ?? 0) > 1 ? (*/}
                                                {/*// <Select*/}
                                                {/*//     id={item?.voucher?.product_id?.toString()}*/}
                                                {/*//     onChange={handlePriceChange}*/}
                                                {/*//     value={item?.denomination}*/}
                                                {/*// >*/}
                                                {/*//     {item?.voucher?.value_denominations*/}
                                                {/*//         ?.split(',')*/}
                                                {/*//         .map((value) => (*/}
                                                {/*//             <option*/}
                                                {/*//                 key={value}*/}
                                                {/*//                 value={`${value}.00`}*/}
                                                {/*//             >*/}
                                                {/*//                 {value}*/}
                                                {/*//             </option>*/}
                                                {/*//         ))}*/}
                                                {/*// </Select>*/}
                                                {/*<>*/}
                                                <div>
                                                    <label>
                                                        <Star />
                                                    </label>
                                                    {item?.voucher?.value_denominations
                                                        ?.split(',')
                                                        .reverse()
                                                        .map((value) => (
                                                            <Button
                                                                id={item?.voucher?.product_id?.toString()}
                                                                variant={
                                                                    `${value}.00` ===
                                                                    item?.denomination
                                                                        ? 'primary'
                                                                        : 'secondary'
                                                                }
                                                                value={`${value}.00`}
                                                                key={value}
                                                                onClick={handlePriceChange}
                                                            >
                                                                {value}
                                                            </Button>
                                                        ))}
                                                    {/*</>*/}
                                                    {/*    /`/ ) : (*/}
                                                    {/*    // <span style={{ fontWeight: '500' }}>*/}
                                                    {/*// {item?.voucher?.value_denominations}*/}
                                                    {/*    //     </span>*/}
                                                    {/*    // )}`*/}
                                                </div>
                                            </div>
                                            <div className={styles.rootBodyLeftCenterDescQty}>
                                                <span>Quantity:</span>
                                                <Button
                                                    isDisabled={item?.quantity < 2}
                                                    onClick={() =>
                                                        handleQuantity(
                                                            'minus',
                                                            item?.voucher?.product_id ?? 0,
                                                        )
                                                    }
                                                >
                                                    <MinusIcon variant={'secondary'} />
                                                </Button>
                                                <TextInput
                                                    isDisabled={true}
                                                    value={item?.quantity?.toString()}
                                                    placeholder={'1'}
                                                    type={'number'}
                                                />
                                                <Button
                                                    isDisabled={handleDisable(
                                                        item?.quantity,
                                                        item?.voucher?.order_quantity_limit,
                                                    )}
                                                    onClick={() =>
                                                        handleQuantity(
                                                            'plus',
                                                            item?.voucher?.product_id ?? 10,
                                                        )
                                                    }
                                                >
                                                    <PlusIcon variant={'secondary'} />
                                                </Button>
                                            </div>
                                        </div>
                                        <div className={styles.rootBodyLeftCenterDelete}>
                                            <span onClick={() => handleDelete(item?.id)}>
                                                <DeleteSvg />
                                            </span>
                                            <div>
                                                <span>
                                                    {item?.denomination} × {item?.quantity}
                                                </span>
                                                <span>
                                                    {Number(item?.denomination) * item?.quantity}
                                                </span>
                                            </div>
                                            {/*<DeleteIcon variant={'muted'} size={'medium'} />*/}
                                        </div>
                                    </div>
                                    <div className={styles.rootHr}></div>
                                </>
                            ))}
                            <div className={styles.rootBodyLeftBottom}>
                                <Button
                                    isDisabled={!formData?.length}
                                    onClick={handleSubmit}
                                    variant={'primary'}
                                >
                                    <Gift /> Place Order
                                </Button>
                            </div>
                        </Card>
                        <Card className={styles.rootBodyRight}>
                            <span className={styles.rootBodyRightHeading}>Order Summary</span>
                            <div className={styles.rootHr}></div>
                            {formData?.map((item) => (
                                <>
                                    <div className={styles.rootBodyRightPrice}>
                                        <span className={styles.rootBodyRightPriceName}>
                                            {item?.name}
                                        </span>
                                        <span className={styles.rootBodyRightPriceValue}>
                                            {orderPrice ?? 0}
                                        </span>
                                    </div>
                                    <div className={styles.rootBodyRightQty}>
                                        <span>
                                            {item?.denomination} × {item?.quantity}{' '}
                                        </span>
                                    </div>
                                </>
                            ))}
                            <div className={styles.rootHr}></div>
                            <div className={styles.rootBodyRightPrice}>
                                <span className={styles.rootBodyRightPriceCount}>Total Items:</span>
                                <span className={styles.rootBodyRightPriceCountv}>
                                    {formData?.reduce(
                                        (acc, val) => acc + (val?.quantity ?? 0),
                                        0,
                                    ) ?? 0}
                                </span>
                            </div>
                            <div className={styles.rootBodyRightPrice}>
                                <span className={styles.rootBodyRightPriceTotal}>Total Value:</span>
                                <span
                                    style={{ color: '#036fe3', fontWeight: '600' }}
                                    className={styles.rootBodyRightPriceValue}
                                >
                                    {orderPrice ?? 0}
                                </span>
                            </div>
                        </Card>
                    </div>
                </>
            ) : (
                <>
                    {!loading && (cartItems?.results?.length ?? 0) < 1 && (
                        <>
                            <Card className={styles.rootEmpty}>
                                <span className={styles.rootEmptyIcon}>
                                    <EmptyCart />
                                    {/*<ShoppingCartIcon />*/}
                                </span>
                                <div className={styles.rootEmptyDesc}>
                                    <span className={styles.rootEmptyDescText}>
                                        Your cart is empty.
                                    </span>
                                    <span className={styles.rootEmptyDescTexttwo}>
                                        Discover amazing rewards with flexible value options!
                                    </span>
                                </div>
                                <div className={styles.rootEmptyNote}>
                                    <span>
                                        <WarningIcon variant={'warning'} /> Coming soon! Order
                                        placement will be available shortly. Stay tuned!
                                    </span>
                                </div>
                                <Button
                                    onClick={() => router.push(Pages.MARKET_PLACE)}
                                    variant={'primary'}
                                >
                                    <Gift />
                                    <span>Explore Rewards</span>
                                </Button>
                            </Card>
                        </>
                    )}
                </>
            )}
        </div>
    );
};
export default Cart;
