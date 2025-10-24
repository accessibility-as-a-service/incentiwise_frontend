import React, { useCallback, useState } from 'react';
import styles from './Filter.module.scss';
// import { Radio } from '@contentful/f36-forms';
import { CategoryFilter, FilterDataType } from '@common/types/apiDataTypes';
import catalogStore from '@store/catalogStore';
import { EndPoints } from '@common/enum';
import useApi from '@hooks/makeApiRequest';

interface Props {
    setFilterOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const Filter = ({ setFilterOpen }: Props) => {
    const [categoryFilter] = useApi<CategoryFilter>({
        url: EndPoints.REWARDS_VOUCHERS,
        requestConfig: {
            params: {
                categoryFilter: 'true',
            },
        },
    });

    const [filters, setFilters] = useState<FilterDataType>();
    const setFilterStore = catalogStore((state) => state.setFilterValue);

    const handleInput = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;

        setFilters((prv) => ({
            ...prv,
            [name]: value ? Number(value) : undefined,
        }));
    }, []);

    const handleClear = useCallback(() => {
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
        });
    }, [setFilterStore]);

    // const handleSubmit = useCallback(() => {
    //     console.log('filters', filters);
    //
    //     setFilterStore(filters);
    //     setFilterOpen(false);
    //     // if (path === Pages.MARKET_PLACE) {
    //     //     router.push(Pages.MARKET_PLACE + '/products');
    //     // }
    // }, [filters, setFilterOpen, setFilterStore]);

    return (
        <div className={styles.root}>
            {/*<div onClick={() => setFilterOpen(false)} className={styles.rootClose}>*/}
            {/*    <CloseIcon size={'medium'} variant={'secondary'} />*/}
            {/*</div>*/}
            {/*<div className={styles.rootHeading}>*/}
            {/*    <span>Filters</span>*/}
            {/*    <div>*/}
            {/*        <Button onClick={handleClear} variant={'transparent'}>*/}
            {/*            Clear*/}
            {/*        </Button>*/}
            {/*        <Button onClick={handleSubmit} variant={'primary'}>*/}
            {/*            Done*/}
            {/*        </Button>*/}
            {/*    </div>*/}
            {/*</div>*/}
            {/*<div className={styles.rootHr}></div>*/}
            {/*<div className={styles.rootCategory}>*/}
            {/*    <span className={styles.rootTitle}>Categories</span>*/}
            {/*    <div>*/}
            {/*        {categoryFilter?.categories.map((item, idx) => (*/}
            {/*            <div key={idx}>*/}
            {/*                <Checkbox*/}
            {/*                    name={item?.category}*/}
            {/*                    id={item?.category}*/}
            {/*                    isChecked={filters?.categories?.includes(item?.category)}*/}
            {/*                    onChange={() =>*/}
            {/*                        setFilters((prv) => ({*/}
            {/*                            ...prv,*/}
            {/*                            categories: prv?.categories?.includes(item?.category)*/}
            {/*                                ? Array.isArray(prv?.categories)*/}
            {/*                                    ? prv?.categories?.filter(*/}
            {/*                                          (val) => val !== item?.category,*/}
            {/*                                      )*/}
            {/*                                    : undefined*/}
            {/*                                : [...(prv?.categories ?? []), item?.category],*/}
            {/*                        }))*/}
            {/*                    }*/}
            {/*                >*/}
            {/*                    {item?.category}*/}
            {/*                </Checkbox>*/}
            {/*            </div>*/}
            {/*        ))}*/}
            {/*    </div>*/}
            {/*</div>*/}
            {/*<div className={styles.rootHr}></div>*/}

            {/*<div className={styles.rootDelivery}>*/}
            {/*    <span className={styles.rootTitle}>Delivery Type</span>*/}
            {/*    <div className={styles.rootDeliveryRadio}>*/}
            {/*        <Radio*/}
            {/*            id="delivery-type-all"*/}
            {/*            name="delivery-type"*/}
            {/*            value="all"*/}
            {/*            isChecked={filters?.delivery_type === 'all'}*/}
            {/*            onChange={() =>*/}
            {/*                setFilters((prv) => {*/}
            {/*                    return {*/}
            {/*                        ...prv,*/}
            {/*                        delivery_type: 'all',*/}
            {/*                    };*/}
            {/*                })*/}
            {/*            }*/}
            {/*        >*/}
            {/*            All*/}
            {/*        </Radio>*/}
            {/*        <Radio*/}
            {/*            id="realtime"*/}
            {/*            name="delivery-type"*/}
            {/*            value="no"*/}
            {/*            isChecked={filters?.delivery_type === 'realtime'}*/}
            {/*            onChange={() =>*/}
            {/*                setFilters((prv) => {*/}
            {/*                    return {*/}
            {/*                        ...prv,*/}
            {/*                        delivery_type: 'realtime',*/}
            {/*                    };*/}
            {/*                })*/}
            {/*            }*/}
            {/*        >*/}
            {/*            Instant*/}
            {/*        </Radio>*/}
            {/*        <Radio*/}
            {/*            id="delayed"*/}
            {/*            name="delivery-type"*/}
            {/*            value="no"*/}
            {/*            isChecked={filters?.delivery_type === 'delayed'}*/}
            {/*            onChange={() =>*/}
            {/*                setFilters((prv) => {*/}
            {/*                    return {*/}
            {/*                        ...prv,*/}
            {/*                        delivery_type: 'delayed',*/}
            {/*                    };*/}
            {/*                })*/}
            {/*            }*/}
            {/*        >*/}
            {/*            Delayed*/}
            {/*        </Radio>*/}
            {/*    </div>*/}
            {/*</div>*/}
            {/*<div className={styles.rootHr}></div>*/}

            {/*<div className={styles.rootDelivery}>*/}
            {/*    <span className={styles.rootTitle}>Redemption Type</span>*/}
            {/*    <div className={styles.rootDeliveryRadio}>*/}
            {/*        <Radio*/}
            {/*            id="redemption-type-all"*/}
            {/*            name="redemption-type"*/}
            {/*            value="online"*/}
            {/*            isChecked={filters?.redemption_type === 'online'}*/}
            {/*            onChange={() =>*/}
            {/*                setFilters((prv) => {*/}
            {/*                    return {*/}
            {/*                        ...prv,*/}
            {/*                        redemption_type: 'online',*/}
            {/*                    };*/}
            {/*                })*/}
            {/*            }*/}
            {/*        >*/}
            {/*            Redeem Online*/}
            {/*        </Radio>*/}
            {/*        <Radio*/}
            {/*            id="in-store"*/}
            {/*            name="redemption-type"*/}
            {/*            value="in-store"*/}
            {/*            isChecked={filters?.redemption_type === 'in-store'}*/}
            {/*            onChange={() =>*/}
            {/*                setFilters((prv) => {*/}
            {/*                    return {*/}
            {/*                        ...prv,*/}
            {/*                        redemption_type: 'in-store',*/}
            {/*                    };*/}
            {/*                })*/}
            {/*            }*/}
            {/*        >*/}
            {/*            Redeem In-store*/}
            {/*        </Radio>*/}
            {/*        <Radio*/}
            {/*            id="value-type-all"*/}
            {/*            name="redemption-type"*/}
            {/*            value="all"*/}
            {/*            isChecked={filters?.redemption_type === 'all'}*/}
            {/*            onChange={() =>*/}
            {/*                setFilters((prv) => {*/}
            {/*                    return {*/}
            {/*                        ...prv,*/}
            {/*                        redemption_type: 'all',*/}
            {/*                    };*/}
            {/*                })*/}
            {/*            }*/}
            {/*        >*/}
            {/*            Redeem Online/In-store*/}
            {/*        </Radio>*/}
            {/*    </div>*/}
            {/*</div>*/}
            {/*<div className={styles.rootHr}></div>*/}

            {/*<div className={styles.rootAmount}>*/}
            {/*    <span className={styles.rootTitle}>Amount Range</span>*/}
            {/*    <div className={styles.rootAmountBox}>*/}
            {/*        <div>*/}
            {/*            <span>Min</span>*/}
            {/*            <TextInput*/}
            {/*                name={'min_price'}*/}
            {/*                onChange={handleInput}*/}
            {/*                type={'number'}*/}
            {/*                placeholder={'0'}*/}
            {/*                value={filters?.min_price?.toString()}*/}
            {/*                max={filters?.max_price ?? 0}*/}
            {/*            />*/}
            {/*        </div>*/}
            {/*        <div>*/}
            {/*            <span>Max</span>*/}
            {/*            <TextInput*/}
            {/*                onChange={handleInput}*/}
            {/*                name={'max_price'}*/}
            {/*                value={filters?.max_price?.toString()}*/}
            {/*                type={'number'}*/}
            {/*                placeholder={'0'}*/}
            {/*                min={filters?.min_price ?? 0}*/}
            {/*            />*/}
            {/*        </div>*/}
            {/*    </div>*/}
            {/*</div>*/}
            {/*<div className={styles.rootHr}></div>*/}

            {/*<div className={styles.rootDelivery}>*/}
            {/*    <span className={styles.rootTitle}>Amount Type</span>*/}
            {/*    <div className={styles.rootDeliveryRadio}>*/}
            {/*        <Radio*/}
            {/*            id="all"*/}
            {/*            name="value-type"*/}
            {/*            value="all"*/}
            {/*            isChecked={filters?.value_type === 'all'}*/}
            {/*            onChange={() =>*/}
            {/*                setFilters((prv) => {*/}
            {/*                    return {*/}
            {/*                        ...prv,*/}
            {/*                        value_type: 'all',*/}
            {/*                    };*/}
            {/*                })*/}
            {/*            }*/}
            {/*        >*/}
            {/*            All*/}
            {/*        </Radio>*/}
            {/*        <Radio*/}
            {/*            id="fixed"*/}
            {/*            name="value-type"*/}
            {/*            value="fixed"*/}
            {/*            isChecked={filters?.value_type === 'fixed'}*/}
            {/*            onChange={() =>*/}
            {/*                setFilters((prv) => {*/}
            {/*                    return {*/}
            {/*                        ...prv,*/}
            {/*                        value_type: 'fixed',*/}
            {/*                    };*/}
            {/*                })*/}
            {/*            }*/}
            {/*        >*/}
            {/*            Fixed*/}
            {/*        </Radio>*/}
            {/*        <Radio*/}
            {/*            id="open"*/}
            {/*            name="value-type"*/}
            {/*            value="open"*/}
            {/*            isChecked={filters?.value_type === 'open'}*/}
            {/*            onChange={() =>*/}
            {/*                setFilters((prv) => {*/}
            {/*                    return {*/}
            {/*                        ...prv,*/}
            {/*                        value_type: 'open',*/}
            {/*                    };*/}
            {/*                })*/}
            {/*            }*/}
            {/*        >*/}
            {/*            Variable*/}
            {/*        </Radio>*/}
            {/*    </div>*/}
            {/*</div>*/}
        </div>
    );
};

export default Filter;
