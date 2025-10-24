'use client';

import React, { ChangeEvent, useEffect, useRef, useState } from 'react';
import { TextInput } from '@contentful/f36-components';
import styles from './PriceRange.module.scss';
import { FilterDataType } from '@common/types/apiDataTypes';

interface Props {
    setFilters: React.Dispatch<React.SetStateAction<FilterDataType | undefined>>;
}

const PriceRange = ({ setFilters }: Props) => {
    const priceGap = 1;
    const [minPrice, setMinPrice] = useState(0);
    const [maxPrice, setMaxPrice] = useState(0);
    const rangeMinRef = useRef<HTMLInputElement>(null);
    const rangeMaxRef = useRef<HTMLInputElement>(null);
    const progressRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        updateProgressBar();
    }, [minPrice, maxPrice]);

    const handlePriceInput = (
        e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
        type: 'min' | 'max',
    ) => {
        const value = parseInt(e.target.value) || 0;

        if (type === 'min') {
            if (maxPrice - value >= priceGap) {
                setMinPrice(value);
                setFilters((prv) => {
                    return {
                        ...prv,
                        min_price: value,
                    };
                });
            }
        } else {
            if (value - minPrice >= priceGap) {
                setMaxPrice(value);
                setFilters((prv) => {
                    return {
                        ...prv,
                        max_price: value,
                    };
                });
            }
        }
    };

    const updateProgressBar = () => {
        if (!rangeMinRef.current || !rangeMaxRef.current || !progressRef.current) return;

        const min = parseInt(rangeMinRef.current.min);
        const max = parseInt(rangeMinRef.current.max);
        const left = ((minPrice - min) / (max - min)) * 100;
        const right = 100 - ((maxPrice - min) / (max - min)) * 100;

        progressRef.current.style.left = `${left}%`;
        progressRef.current.style.right = `${right}%`;
    };

    return (
        <div className={styles.root}>
            <div className={styles.rootPriceinput}>
                <div className={styles.rootPriceinputField}>
                    <TextInput
                        type="number"
                        className={styles.rootPriceinputFieldInputmin}
                        value={minPrice.toString()}
                        onChange={(e) => handlePriceInput(e, 'min')}
                    />
                </div>
                <div className={styles.rootPriceinputField}>
                    <TextInput
                        type="number"
                        className={styles.rootPriceinputFieldInputmax}
                        value={maxPrice.toString()}
                        onChange={(e) => handlePriceInput(e, 'max')}
                    />
                </div>
            </div>
        </div>
    );
};

export default PriceRange;
