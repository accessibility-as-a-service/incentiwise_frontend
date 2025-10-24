'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    ApiResponse,
    CategoryFilter,
    FilterDataType,
    VoucherProduct,
} from '@common/types/apiDataTypes';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints, Pages } from '@common/enum';
import styles from './ProductCategory.module.scss';
import { useRouter } from 'next/navigation';
import {
    Button,
    Form,
    Select,
    Skeleton,
    Spinner,
    TextInput,
    Tooltip,
} from '@contentful/f36-components';
import DummyImage from '@assets/default-image.webp';
import Star from '@assets/ic-3d-star.svg';
import catalogStore from '@store/catalogStore';
import useInfinityScrolling from '@hooks/infiniteScrolling';
import { Multiselect } from '@contentful/f36-multiselect';
import EmptyTransaction from '@components/EmptyTransaction/EmptyTransaction';
import { FilterIcon, MinusIcon, PlusIcon } from '@contentful/f36-icons';
import userStore from '@store/userStore';
import Notification from '@components/Notification';
import { getErrorMessage } from '@common/utils';
import {
    EyeIcon,
    Funnel,
    RotateCcw,
    ShoppingCart,
    Tag,
    ThumbsUp,
    TruckElectric,
} from 'lucide-react';
import { useDebounce } from '@hooks/useDebounce';
import cx from 'classnames';

const categoryColors = [
    { bg: '#E3F2FD', text: '#1565C0', border: '#2196F3' },
    { bg: '#F3E5F5', text: '#7B1FA2', border: '#9C27B0' },
    { bg: '#E8F5E8', text: '#2E7D32', border: '#4CAF50' },
    { bg: '#FFF3E0', text: '#EF6C00', border: '#FF9800' },
    { bg: '#FCE4EC', text: '#C2185B', border: '#E91E63' },
    { bg: '#F1F8E9', text: '#689F38', border: '#8BC34A' },
    { bg: '#E0F2F1', text: '#00695C', border: '#009688' },
    { bg: '#FFF8E1', text: '#F57F17', border: '#FFEB3B' },
    { bg: '#EFEBE9', text: '#5D4037', border: '#795548' },
    { bg: '#FAFAFA', text: '#424242', border: '#9E9E9E' },
];

const getCategoryColor = (category: string) => {
    let hash = 0;
    for (let i = 0; i < category.length; i++) {
        const char = category.charCodeAt(i);
        hash = (hash << 5) - hash + char;
        hash = hash & hash;
    }

    const colorIndex = Math.abs(hash) % categoryColors.length;
    return categoryColors[colorIndex];
};

const Page = () => {
    const user = userStore((state) => state);
    const rangeRef = useRef<HTMLDivElement>(null);
    const router = useRouter();
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const description = useCallback((desc: string) => {
        return desc?.replace(/<[^>]+>/g, '');
    }, []);

    const [categoryFilter] = useApi<CategoryFilter>({
        url: EndPoints.REWARDS_VOUCHERS,
        requestConfig: {
            params: {
                categoryFilter: 'true',
            },
        },
    });

    const fetchNext = catalogStore((state) => state.fetchNext);
    const setFetchNext = catalogStore((state) => state.setFetchNext);
    const filterValue = catalogStore((state) => state.filterValue);
    const setFilterStore = catalogStore((state) => state.setFilterValue);

    useInfinityScrolling({ scrollContainerRef, fetchNext, setFetchNext });

    const [voucherData, setVoucherData] = useState<ApiResponse<VoucherProduct>>();
    const [RecVoucherData, setRecVoucherData] = useState<ApiResponse<VoucherProduct>>();
    const [sort, setSort] = useState('');
    const [l, setL] = useState(false);
    const [filters, setFilters] = useState<FilterDataType>();
    const [uiPriceRange, setUiPriceRange] = useState({ min: 0, max: 5000 });
    const [denominations, setDenominations] = useState<Record<string, number>>({});
    const [cartLoading, setCartLoading] = useState<Record<string, boolean>>();
    const [searchValue, setSearchValue] = useState('');

    const [loading, setLoading] = useState(false);

    const fetchData = useCallback(
        async (isFilter = false, isRecommended = false) => {
            let page = 1;
            if (!isFilter) {
                page = (voucherData?.results?.length ?? 0) / 20 + 1;
                if (loading || !voucherData?.next || !Number.isInteger(page)) return;
                setLoading(true);
            }
            const params = {
                ...filterValue,
                search: searchValue,
                page: page,
                categories: Array.isArray(filterValue?.categories)
                    ? filterValue?.categories?.join(',')
                    : '',
            };
            const [res, err] = await makeApiRequest<ApiResponse<VoucherProduct>>({
                url: EndPoints.REWARDS_VOUCHERS,
                requestConfig: {
                    params,
                },
            });
            if (isRecommended) {
                const [recRes, err] = await makeApiRequest<ApiResponse<VoucherProduct>>({
                    url: EndPoints.REWARDS_VOUCHERS,
                    requestConfig: {
                        params: {
                            ...params,
                            is_recommended: true,
                        },
                    },
                });
                if (recRes) {
                    setRecVoucherData(recRes);
                }
            }
            if (res) {
                if (page > 1) {
                    setVoucherData((prv) => {
                        if (!prv) return res;
                        return {
                            ...res,
                            results: [...prv?.results, ...res?.results],
                        };
                    });
                } else {
                    setVoucherData(res);
                }
            }
            setFetchNext(false);
            setLoading(false);
            setL(false);
        },
        [
            filterValue,
            loading,
            setFetchNext,
            voucherData?.next,
            voucherData?.results?.length,
            searchValue,
        ],
    );

    const handleClear = useCallback(() => {
        setL(true);
        setFilters({
            categories: '',
            min_price: null,
            max_price: null,
            search: '',
            country: '',
            currency_code: '',
            delivery_type: '',
            redemption_type: '',
            value_type: '',
            ordering: '',
        });
        setFilterStore({
            categories: '',
            min_price: null,
            max_price: null,
            search: '',
            country: '',
            currency_code: '',
            delivery_type: '',
            redemption_type: '',
            value_type: '',
            ordering: '',
        });
        // Reset UI price range
        setUiPriceRange({ min: 0, max: 5000 });
        setSearchValue('');
    }, [setFilterStore]);

    const handleSelectItem = (
        event: React.ChangeEvent<HTMLInputElement>,
        item: {
            category: string;
            count: number;
        },
    ) => {
        const { checked, value } = event.target;
        if (checked) {
            setFilters((prv) => ({
                ...prv,
                categories: prv?.categories?.includes(item?.category)
                    ? Array.isArray(prv?.categories)
                        ? prv?.categories?.filter((val) => val !== item?.category)
                        : undefined
                    : [...(prv?.categories ?? []), item?.category],
            }));
            setFilterStore((prv) => ({
                ...prv,
                categories: prv?.categories?.includes(item?.category)
                    ? Array.isArray(prv?.categories)
                        ? prv?.categories?.filter((val) => val !== item?.category)
                        : undefined
                    : [...(prv?.categories ?? []), item?.category],
            }));
        } else {
            setFilters((prv) => ({
                ...prv,
                categories: prv?.categories?.includes(item?.category)
                    ? Array.isArray(prv?.categories)
                        ? prv?.categories?.filter((val) => val !== item?.category)
                        : undefined
                    : [...(prv?.categories ?? []), item?.category],
            }));
            setFilterStore((prv) => ({
                ...prv,
                categories: prv?.categories?.includes(item?.category)
                    ? Array.isArray(prv?.categories)
                        ? prv?.categories?.filter((val) => val !== item?.category)
                        : undefined
                    : [...(prv?.categories ?? []), item?.category],
            }));
        }
    };

    const handleFilterClear = useCallback(
        (e: React.MouseEvent<HTMLSpanElement, MouseEvent>) => {
            const name = e.currentTarget.id;
            const value = e.currentTarget.dataset.id;

            setFilters((prev) => {
                if (!prev) return;
                if (name === 'category') {
                    const catValue = value ?? '';
                    const currentCategories = Array.isArray(prev.categories)
                        ? prev.categories
                        : prev.categories
                          ? [prev.categories]
                          : [];

                    return {
                        ...prev,
                        categories: currentCategories.filter((val) => val !== catValue),
                    };
                }
                if (name === 'min_max') {
                    return { ...prev, min_price: null, max_price: null };
                }
                return { ...prev, [name]: '' };
            });

            // Sync Zustand store
            setFilterStore((prev) => {
                if (!prev) return prev;
                if (name === 'category') {
                    const catValue = value ?? '';
                    const currentCategories = Array.isArray(prev.categories)
                        ? prev.categories
                        : prev.categories
                          ? [prev.categories]
                          : [];
                    return {
                        ...prev,
                        categories: currentCategories.filter((val) => val !== catValue),
                    };
                }
                if (name === 'min_max') {
                    return { ...prev, min_price: null, max_price: null };
                }
                return { ...prev, [name]: '' };
            });
        },
        [setFilterStore],
    );

    const handleDenomination = useCallback((name: string, id: string) => {
        if (name === 'minus') {
            setDenominations((prv) => {
                if (!prv) return { [id]: 1 };
                return { ...prv, [id]: (prv?.[id] ?? 0) + 1 };
            });
        } else {
            setDenominations((prv) => {
                if (!prv) return { [id]: 1 };
                return { ...prv, [id]: (prv?.[id] ?? 0) - 1 };
            });
        }
    }, []);

    const updateRangeSlider = useCallback(() => {
        if (rangeRef.current) {
            const minValue = uiPriceRange.min;
            const maxValue = uiPriceRange.max;
            const minPercent = (minValue / 5000) * 100;
            const maxPercent = (maxValue / 5000) * 100;

            rangeRef.current.style.left = `${minPercent}%`;
            rangeRef.current.style.width = `${maxPercent - minPercent}%`;
        }
    }, [uiPriceRange.min, uiPriceRange.max]);

    const debouncedPriceUpdate = useDebounce((minPrice: number, maxPrice: number) => {
        setFilterStore((prv) => ({
            ...prv,
            min_price: minPrice,
            max_price: maxPrice,
        }));
    }, 300);

    const handleMinMax = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const { name, value } = e.target;
            const numValue = Number(value);
            const GAP = 100;

            if (name === 'min') {
                if (numValue <= uiPriceRange.max - GAP) {
                    const newMin = numValue;
                    const currentMax = uiPriceRange.max;

                    setUiPriceRange((prv) => ({
                        ...prv,
                        min: newMin,
                    }));

                    setFilters((prv) => ({
                        ...prv,
                        min_price: newMin,
                    }));

                    debouncedPriceUpdate(newMin, currentMax);
                }
            } else if (name === 'max') {
                if (numValue >= uiPriceRange.min + GAP) {
                    const newMax = numValue;
                    const currentMin = uiPriceRange.min;

                    setUiPriceRange((prv) => ({
                        ...prv,
                        max: newMax,
                    }));

                    setFilters((prv) => ({
                        ...prv,
                        max_price: newMax,
                    }));

                    debouncedPriceUpdate(currentMin, newMax);
                }
            }
        },
        [uiPriceRange.min, uiPriceRange.max, debouncedPriceUpdate],
    );

    const handleSearchInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchValue(e.target.value);
    }, []);

    const debounceUse = useDebounce(() => fetchData(true), 500);

    useEffect(() => {
        if (filterValue) {
            setLoading(true);
            void fetchData(true);
        } else if (sort) {
            void fetchData(true);
        } else if (searchValue) {
            void debounceUse();
        }
    }, [filterValue, sort, searchValue]);

    useEffect(() => {
        if (fetchNext) {
            void fetchData();
        }
    }, [fetchData, fetchNext]);

    useEffect(() => {
        // Initialize component state
        setL(true);

        // Sync UI price range with store values on mount
        if (filterValue?.min_price !== undefined || filterValue?.max_price !== undefined) {
            setUiPriceRange({
                min: filterValue?.min_price ?? 0,
                max: filterValue?.max_price ?? 5000,
            });
        }

        void fetchData(true, true);

        // Update range slider after a short delay to ensure DOM is ready
        setTimeout(() => updateRangeSlider(), 100);
    }, []); // Remove filterValue dependency to prevent re-initialization

    useEffect(() => {
        updateRangeSlider();
    }, [updateRangeSlider]);

    // Handle navigation back - ensure range slider is properly initialized
    useEffect(() => {
        if (filterValue) {
            // Update range slider when filter values change (e.g., when navigating back)
            setTimeout(() => updateRangeSlider(), 50);
        }
    }, [filterValue, updateRangeSlider]);

    useEffect(() => {
        console.log('filterValue', filterValue);
        // Only update uiPriceRange if the filter values are different from current UI values
        // This prevents unnecessary updates that could interfere with user interaction
        const newMin = filterValue?.min_price ?? 0;
        const newMax = filterValue?.max_price ?? 5000;

        if (uiPriceRange.min !== newMin || uiPriceRange.max !== newMax) {
            setUiPriceRange({
                min: newMin,
                max: newMax,
            });
        }
    }, [filterValue?.min_price, filterValue?.max_price, uiPriceRange.min, uiPriceRange.max]);

    return (
        <div ref={scrollContainerRef} className={styles.root}>
            <div onClick={() => router.push(Pages.CART)} className={styles.rootCart}>
                <ShoppingCart size={32} />
                <div className={styles.rootCartCount}>{/* <span>10</span> */}</div>
            </div>
            <div className={styles.rootBanner}>
                <Form className={styles.rootBannerForm}>
                    <div className={styles.rootBannerFormLeft}>
                        <span>
                            {(filterValue?.categories?.length ?? 0) > 0 ||
                            filterValue?.min_price ||
                            filterValue?.max_price ||
                            filterValue?.search ||
                            filterValue?.country ||
                            filterValue?.currency_code ||
                            filterValue?.delivery_type ||
                            filterValue?.redemption_type ||
                            filterValue?.value_type ? (
                                <span style={{ cursor: 'pointer' }} onClick={handleClear}>
                                    <RotateCcw size={16} color="#67728a" />
                                </span>
                            ) : (
                                <FilterIcon variant={'muted'} />
                            )}
                        </span>
                        <div className={styles.rootBannerFormLeftSearch}>
                            <TextInput
                                value={searchValue}
                                onInput={handleSearchInput}
                                type="text"
                                placeholder="Search by name"
                            />
                        </div>
                        <Multiselect
                            className={styles.rootBannerFormLeftMultiselect}
                            currentSelection={filterValue?.categories as string[]}
                            popoverProps={{ isFullWidth: true }}
                            placeholder="Categories"
                        >
                            {categoryFilter?.categories.map((item, idx) => {
                                return (
                                    <Multiselect.Option
                                        key={item?.category}
                                        itemId={item?.category}
                                        value={item?.category}
                                        label={item?.category}
                                        onSelectItem={(e) => handleSelectItem(e, item)}
                                        isChecked={filterValue?.categories?.includes(
                                            item?.category,
                                        )}
                                    />
                                );
                            })}
                        </Multiselect>
                        <Select
                            value={filterValue?.redemption_type}
                            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                                setFilters((prv) => {
                                    return {
                                        ...prv,
                                        redemption_type: e.target.value,
                                    };
                                });
                                setFilterStore((prv) => {
                                    return {
                                        ...prv,
                                        redemption_type: e.target.value,
                                    };
                                });
                            }}
                        >
                            <option value={''}>Mode</option>
                            <option value={'online'}> Redeem Online</option>
                            <option value={'in-store'}>Redeem In-store</option>
                        </Select>
                    </div>
                    <div className={styles.rootBannerFormRight}>
                        <div className={styles.rootBannerFormRightPriceRange}>
                            <div className={styles.rootBannerFormRightPriceRangeContainer}>
                                <div
                                    className={styles.rootBannerFormRightPriceRangeContainerLabels}
                                >
                                    <span>
                                        ₹{filters?.min_price ?? filterValue?.min_price ?? 0}
                                    </span>
                                    <span>
                                        ₹{filters?.max_price ?? filterValue?.max_price ?? 5000}
                                    </span>
                                </div>
                                <div
                                    className={styles.rootBannerFormRightPriceRangeContainerSlider}
                                >
                                    <div
                                        className={
                                            styles.rootBannerFormRightPriceRangeContainerTrack
                                        }
                                    >
                                        <div
                                            className={
                                                styles.rootBannerFormRightPriceRangeContainerTrackRange
                                            }
                                            ref={rangeRef}
                                        ></div>
                                    </div>
                                    <input
                                        title={
                                            uiPriceRange.min
                                                ? uiPriceRange.min.toString()
                                                : filterValue?.min_price?.toString()
                                        }
                                        type="range"
                                        name="min"
                                        min={0}
                                        max={5000}
                                        value={uiPriceRange.min ?? filterValue?.min_price ?? 150}
                                        onChange={handleMinMax}
                                        className={
                                            styles.rootBannerFormRightPriceRangeContainerSliderInputMin
                                        }
                                    />
                                    <input
                                        title={
                                            uiPriceRange.max
                                                ? uiPriceRange.max.toString()
                                                : filterValue?.max_price?.toString()
                                        }
                                        type="range"
                                        name="max"
                                        min={0}
                                        max={5000}
                                        value={uiPriceRange.max ?? filterValue?.max_price ?? 5000}
                                        onChange={handleMinMax}
                                        className={
                                            styles.rootBannerFormRightPriceRangeContainerSliderInputMax
                                        }
                                    />
                                </div>
                            </div>
                        </div>
                        <Select
                            className={styles.rootBannerFormRightSelect}
                            value={filterValue?.ordering}
                            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                                setFilters((prv) => {
                                    return {
                                        ...prv,
                                        ordering: e.target.value,
                                    };
                                });
                                setFilterStore((prv) => {
                                    return {
                                        ...prv,
                                        ordering: e.target.value,
                                    };
                                });
                            }}
                        >
                            <option value={''}>Sort</option>
                            <option value={'price'}>Low to High</option>
                            <option value={'-price'}>High to Low</option>
                        </Select>
                    </div>
                </Form>
                <div className={styles.rootFilters}>
                    {((filterValue?.categories?.length ?? 0) > 0 ||
                        filterValue?.min_price ||
                        filterValue?.max_price ||
                        filterValue?.ordering ||
                        filterValue?.redemption_type) && (
                        <>
                            <p className={styles.rootFiltersTitle}>Filtered by: </p>
                            {Array.isArray(filterValue?.categories) &&
                                filterValue?.categories?.map((cat) => {
                                    const categoryName = cat?.split('_')?.join(' ');
                                    const categoryColor = getCategoryColor(categoryName || '');
                                    return (
                                        <>
                                            <span
                                                style={{
                                                    border: `1px solid ${categoryColor.border}`,
                                                    backgroundColor: categoryColor.bg,
                                                    color: categoryColor.text,
                                                }}
                                                className={styles.rootFiltersCategory}
                                                key={cat}
                                                onClick={handleFilterClear}
                                                data-id={cat}
                                                id={'category'}
                                            >
                                                {cat}
                                            </span>
                                        </>
                                    );
                                })}
                            {filterValue?.redemption_type &&
                                filterValue?.redemption_type !== '' && (
                                    <span
                                        className={styles.rootFiltersRedemptionType}
                                        onClick={handleFilterClear}
                                        id={'redemption_type'}
                                    >
                                        {filterValue?.redemption_type}
                                    </span>
                                )}
                            {(filterValue?.max_price ?? 0) > 0 && (
                                <span
                                    className={styles.rootFiltersMinMax}
                                    onClick={handleFilterClear}
                                    id={'min_max'}
                                >{`Rs.${filterValue?.min_price} - Rs.${filterValue?.max_price}`}</span>
                            )}
                            {filterValue?.ordering && (
                                <span
                                    className={styles.rootFiltersOrdering}
                                    onClick={handleFilterClear}
                                    id={'ordering'}
                                >
                                    {filterValue?.ordering === 'price'
                                        ? 'Low to High'
                                        : ' High to Low'}
                                </span>
                            )}
                        </>
                    )}
                </div>
            </div>

            <div className={styles.rootGrid}>
                {l &&
                    [...Array(20)].map((_, index) => (
                        <Skeleton.Container className={styles.rootBodySkeleton} key={index}>
                            <Skeleton.Image key={index} height={'430px'} width={'300px'} />
                        </Skeleton.Container>
                    ))}

                {voucherData?.results?.map((voucher) => {
                    const categoryName = voucher?.categories?.split(',')[0]?.split('_')?.join(' ');
                    const categoryColor = getCategoryColor(categoryName || '');

                    return (
                        <div
                            style={{ border: `1px solid ${categoryColor.border}` }}
                            key={voucher?.id}
                            className={styles.rootBody}
                        >
                            <span
                                className={styles.rootBodyCategory}
                                style={{
                                    backgroundColor: categoryColor.bg,
                                    color: categoryColor.text,
                                    border: `1px solid ${categoryColor.border}`,
                                }}
                            >
                                {categoryName}
                            </span>
                            {voucher?.meta?.is_recommended && (
                                <span title="Recommended" className={styles.rootBodyDiscount}>
                                    <ThumbsUp size={16} />
                                </span>
                            )}
                            <div className={styles.rootBodyImg}>
                                <img
                                    onClick={() => router.push(`/market-place/${voucher?.id}`)}
                                    onError={(e) => {
                                        e.currentTarget.src = DummyImage?.src;
                                    }}
                                    src={
                                        voucher?.image_url?.length > 0
                                            ? voucher?.image_url
                                            : DummyImage?.src
                                    }
                                    alt={voucher?.name}
                                />
                            </div>
                            {voucher?.meta?.delivery_type === 'realtime' ? (
                                <span title="Instant Delivery" className={styles.rootBodyDelivery}>
                                    <Tag size={20} />{' '}
                                </span>
                            ) : (
                                <span
                                    title={`Delivery in ${voucher?.meta?.tat_in_days} ${Number(voucher?.meta?.tat_in_days) > 1 ? 'days' : 'day'}`}
                                    className={styles.rootBodyDelivery}
                                >
                                    <TruckElectric size={20} />
                                </span>
                            )}
                            <div className={styles.rootBodyDetails}>
                                <div>
                                    <span
                                        onClick={() => router.push(`/market-place/${voucher?.id}`)}
                                        title={voucher?.name}
                                        className={styles.rootBodyDetailsName}
                                    >
                                        {voucher?.name}
                                    </span>
                                    <div className={styles.rootBodyDetailsDesc}>
                                        {description(voucher?.description)}
                                    </div>
                                </div>
                            </div>
                            <div className={styles.rootBodyButtons}>
                                <div className={styles.rootBodyDetailsPrice}>
                                    <div>
                                        {(voucher?.denominations?.length ?? 0) > 0 ? (
                                            <div
                                                style={{
                                                    border: `1px solid ${categoryColor.border}`,
                                                    backgroundColor: categoryColor.bg,
                                                }}
                                                className={styles.rootBodyDetailsPriceButtons}
                                            >
                                                <span
                                                    className={
                                                        styles.rootBodyDetailsPriceButtonsValue
                                                    }
                                                >
                                                    <Star />{' '}
                                                    {(() => {
                                                        const sortedDenominations =
                                                            filterValue?.ordering === 'price'
                                                                ? [
                                                                      ...(voucher?.denominations ??
                                                                          []),
                                                                  ].sort(
                                                                      (a, b) =>
                                                                          Number(a.amount) -
                                                                          Number(b.amount),
                                                                  )
                                                                : filterValue?.ordering === '-price'
                                                                  ? [
                                                                        ...(voucher?.denominations ??
                                                                            []),
                                                                    ].sort(
                                                                        (a, b) =>
                                                                            Number(b.amount) -
                                                                            Number(a.amount),
                                                                    )
                                                                  : [
                                                                        ...(voucher?.denominations ??
                                                                            []),
                                                                    ].sort(
                                                                        (a, b) =>
                                                                            Number(a.amount) -
                                                                            Number(b.amount),
                                                                    );

                                                        return sortedDenominations[
                                                            denominations?.[voucher?.id] ?? 0
                                                        ]?.amount;
                                                    })()}
                                                </span>
                                                <div>
                                                    <Button
                                                        isDisabled={
                                                            filterValue?.ordering === 'price'
                                                                ? 0 ===
                                                                  (denominations?.[voucher?.id] ??
                                                                      0)
                                                                : filters?.ordering === '-price'
                                                                  ? voucher?.denominations?.length -
                                                                        1 ===
                                                                    (denominations?.[voucher?.id] ??
                                                                        0)
                                                                  : 0 ===
                                                                    (denominations?.[voucher?.id] ??
                                                                        0)
                                                        }
                                                        onClick={() =>
                                                            handleDenomination(
                                                                filterValue?.ordering === 'price'
                                                                    ? 'plus'
                                                                    : filters?.ordering === '-price'
                                                                      ? 'minus'
                                                                      : 'plus',
                                                                voucher?.id,
                                                            )
                                                        }
                                                    >
                                                        <MinusIcon variant={'secondary'} />
                                                    </Button>
                                                    <Button
                                                        isDisabled={
                                                            filterValue?.ordering === 'price'
                                                                ? voucher?.denominations?.length -
                                                                      1 ===
                                                                  (denominations?.[voucher?.id] ??
                                                                      0)
                                                                : filterValue?.ordering === '-price'
                                                                  ? 0 ===
                                                                    (denominations?.[voucher?.id] ??
                                                                        0)
                                                                  : voucher?.denominations?.length -
                                                                        1 ===
                                                                    (denominations?.[voucher?.id] ??
                                                                        0)
                                                        }
                                                        onClick={() =>
                                                            handleDenomination(
                                                                filterValue?.ordering === 'price'
                                                                    ? 'minus'
                                                                    : filterValue?.ordering ===
                                                                        '-price'
                                                                      ? 'plus'
                                                                      : 'minus',
                                                                voucher?.id,
                                                            )
                                                        }
                                                    >
                                                        <PlusIcon variant={'secondary'} />
                                                    </Button>
                                                </div>
                                            </div>
                                        ) : (
                                            <span
                                                className={styles.rootBodyDetailsPriceButtonsValue}
                                            >
                                                <Star /> {voucher?.value_denominations}
                                            </span>
                                        )}
                                    </div>
                                    {voucher?.meta?.show_discount_percent && (
                                        <span className={styles.rootBodyDetailsPriceDiscount}>
                                            {voucher?.meta?.discount}% OFF
                                        </span>
                                    )}
                                </div>
                                <Button
                                    isLoading={cartLoading?.[voucher?.id]}
                                    onClick={() => router.push(`/market-place/${voucher?.id}`)}
                                    variant={'secondary'}
                                >
                                    <EyeIcon size={16} /> View Details
                                </Button>
                            </div>
                        </div>
                    );
                })}
            </div>
            {!loading && !l && (voucherData?.results?.length ?? 0) < 1 && (
                <>
                    <div className={styles.rootLoading}>
                        <EmptyTransaction
                            text1={'No data found'}
                            text2={'Please try to find somthing else'}
                        />
                    </div>
                </>
            )}
            {loading && (
                <div className={styles.rootLoading}>
                    <Spinner variant={'primary'} size={'large'} />
                </div>
            )}
        </div>
    );
};

export default Page;
