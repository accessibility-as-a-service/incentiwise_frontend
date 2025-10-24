'use client';

import React from 'react';
import Star from '@assets/ic-3d-star.svg';
import Card from '@components/Card/Card';
import styles from './RewardDetailAside.module.scss';
import { Avatar } from '@contentful/f36-components';
import Badge from '@components/ui/Badge/Badge';

const RewardDetailAside = () => {
    return (
        <Card className={styles.root}>
            <div className={styles.rootSquare} />
            <div className={styles.rootName}>
                <div className={styles.rootNameLeft}>
                    <Avatar />
                    <span>Nike</span>
                </div>
                <div className={styles.rootNameRight}>
                    <Star />
                    <span>2500</span>
                </div>
            </div>

            <p className={styles.rootDescription}>20% Discount on footwear</p>

            <p className={styles.rootDescription2}>
                Get up to Rs. 2,500 off on all Nike footwear in stores
            </p>
            <Badge variant={'featured'}>Voucher</Badge>
        </Card>
    );
};

export default RewardDetailAside;
