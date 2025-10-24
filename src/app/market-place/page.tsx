'use client';
import styles from './MarketPlace.module.scss';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import { ApiResponse, Banner, CategoryFilter, VoucherProduct } from '@common/types/apiDataTypes';
import { EndPoints } from '@common/enum';
import { Button, Paragraph, Popover, Skeleton } from '@contentful/f36-components';
import { ArrowForwardIcon, ChevronDownIcon, FilterIcon } from '@contentful/f36-icons';
import { useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useState } from 'react';
import miscStore from '@store/miscStore';
import Card from '@components/Card/Card';
import Carousel from '@components/ImageCarousle/Carousel';
import First from '@images/ic-safari.webp';
import Second from '@images/ic-omega.webp';
import Third from '@images/ic-philips.webp';
import cx from 'classnames';
import Filter from './product/Filter/Filter';

const MarketPlace = () => {
    const router = useRouter();
    const setSearchValue = miscStore((state) => state.setSearchValue);
    const color = ['#fceeee', '#fdf1e6', '#eefcf6', '#fceeee', '#fdf1e6', '#eefcf6'];

    const [loading, setLoading] = useState(false);
    const [rewards, setRewards] = useState<Record<string, VoucherProduct[]>>({});
    const [popOver, setPopOver] = React.useState(false);
    const [filterOpen, setFilterOpen] = React.useState(false);

    const [categoryFilter] = useApi<CategoryFilter>({
        url: EndPoints.REWARDS_VOUCHERS,
        requestConfig: {
            params: {
                categoryFilter: 'true',
            },
        },
    });

    const fetchData = useCallback(async (category: string) => {
        // setLoading(true);
        const [res, error] = await makeApiRequest<ApiResponse<VoucherProduct>>({
            url: EndPoints.REWARDS_VOUCHERS,
            requestConfig: {
                params: {
                    categories: category,
                    page: 1,
                },
            },
        });
        if (res) {
            setRewards((prv) => ({
                ...prv,
                [category]: res?.results,
            }));
        }
        // setLoading(false);
    }, []);

    const [banner] = useApi<ApiResponse<Banner>>({
        url: EndPoints.SETTING_BANNER,
    });

    // const imageSlides = useMemo(() => {
    //     return banner?.results as Banner[];
    // }, [banner];
    // )
    // ;

    const imageSlides = [
        {
            id: '1',
            image: First?.src,
        },
        {
            id: '2',
            image: Second?.src,
        },
        {
            id: '3',
            image: Third?.src,
        },
    ];

    const handlePopOverOpen = useCallback(() => {
        setPopOver((prevState) => !prevState);
    }, []);

    useEffect(() => {
        if (categoryFilter?.categories) {
            const fetchAll = async () => {
                for (const cat of categoryFilter?.categories?.slice(0, 5)) {
                    await fetchData(cat.category);
                }
            };
            fetchAll();
        }
    }, [categoryFilter, fetchData]);

    return (
        <div className={styles.root}>
            <div className={styles.rootBanner}>
                <Carousel isDisableBtn={false} slides={imageSlides} interval={3000} />
            </div>
            <div className={styles.rootFilters}>
                <Popover isOpen={popOver} onClose={handlePopOverOpen}>
                    <Popover.Trigger>
                        <span onClick={handlePopOverOpen}>
                            Sort <ChevronDownIcon variant={'muted'} />
                        </span>
                    </Popover.Trigger>
                    <Popover.Content className={styles.rootFiltersPopup}>
                        <Paragraph>Recommended</Paragraph>
                        <Paragraph>Price: Low to High</Paragraph>
                        <Paragraph>Price: High to Low</Paragraph>
                    </Popover.Content>
                </Popover>
                <span onClick={() => setFilterOpen((prv) => !prv)}>
                    Filters <FilterIcon variant={'muted'} />
                </span>

                <div
                    className={cx(styles.rootFiltersFilter, {
                        [styles.rootFiltersFilterActive]: filterOpen,
                    })}
                >
                    <Filter setFilterOpen={setFilterOpen} />
                </div>
            </div>
            <div className={styles.rootRows}>
                {categoryFilter?.categories.slice(0, 5).map((cat, idx) => (
                    <Card key={cat?.count} className={styles.rootBody}>
                        <div style={{ backgroundColor: color[idx] }} className={styles.rootBodyTop}>
                            <div className={styles.rootBodyTopHeading}>{cat?.category}</div>
                        </div>
                        <div className={styles.rootBodySlidshow}>
                            {loading &&
                                [...Array(4)].map((_, index) => (
                                    <Skeleton.Container
                                        className={styles.rootBodySlidshowBody}
                                        key={index}
                                    >
                                        <Skeleton.Image
                                            key={index}
                                            height={'250px'}
                                            width={'250px'}
                                        />
                                    </Skeleton.Container>
                                ))}
                            {rewards?.[cat?.category]?.map((data) => (
                                <div
                                    onClick={() => router.push(`/market-place/${data?.id}`)}
                                    className={styles.rootBodySlidshowBody}
                                    key={data?.id}
                                >
                                    <div>
                                        <img
                                            className={styles.rootBodySlidshowBodyImg}
                                            src={data?.image_url}
                                            alt={data?.name}
                                        />
                                    </div>
                                    <span
                                        title={data?.name}
                                        className={styles.rootBodySlidshowBodyName}
                                    >
                                        {' '}
                                        {data?.name}
                                    </span>
                                    <span className={styles.rootBodySlidshowBodyDenomination}>
                                        start from{' '}
                                        <strong>
                                            INR {data?.value_denominations?.split(',')[0]}
                                        </strong>
                                    </span>
                                </div>
                            ))}
                        </div>
                        <div className={styles.rootBodyMore}>
                            <Button
                                onClick={() =>
                                    router?.push(`market-place/product/${cat?.category}`)
                                }
                            >
                                Explore All <ArrowForwardIcon />
                            </Button>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
};
export default MarketPlace;
