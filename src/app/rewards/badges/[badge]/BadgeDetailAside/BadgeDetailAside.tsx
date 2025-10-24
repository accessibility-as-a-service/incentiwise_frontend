'use client';

import React, { memo, useMemo } from 'react';
import Image from 'next/image';
import Star from '@assets/ic-3d-star.svg';
import Card from '@components/Card/Card';
import styles from './BadgeDetailAside.module.scss';
import { BadgeChipTypes } from '@common/types';
import Badge from '@components/ui/Badge/Badge';
import { dateFormated } from '@common/utils';
import badgeDetailStore from '@store/badgeDetailStore';

const BadgeDetailAside = () => {
    const badgeDetail = badgeDetailStore((state) => state.badgeDetail);

    const badgeVariant: BadgeChipTypes = useMemo(() => {
        if (badgeDetail?.badge_type === 'rare') {
            return 'featured';
        } else if (badgeDetail?.badge_type === 'common') {
            return 'primary';
        } else if (badgeDetail?.badge_type === 'epic') {
            return 'warning';
        } else if (badgeDetail?.badge_type === 'legendary') {
            return 'positive';
        } else {
            return 'secondary';
        }
    }, [badgeDetail?.badge_type]);

    return (
        <Card className={styles.root}>
            <div className={styles.rootTop}>
                <div className={styles.rootTopTop}>
                    {badgeDetail?.badge_photo && (
                        <Image
                            height={100}
                            width={100}
                            src={badgeDetail?.badge_photo ?? ''}
                            alt={badgeDetail?.name ?? ''}
                        />
                    )}
                    <h2>{badgeDetail?.name}</h2>
                    <div className={styles.rootTopNumber}>
                        <Badge variant={badgeVariant}>{badgeDetail?.badge_type}</Badge>
                        <span>
                            <Star />
                            <span>{badgeDetail?.points}</span>
                        </span>
                    </div>
                    <div className={styles.rootTopText}>
                        <span>Created by : {badgeDetail?.created_by?.name}</span>
                        <span>Created on : {dateFormated(badgeDetail?.created_at ?? '')}</span>
                    </div>
                </div>
            </div>
        </Card>
    );
};

export default memo(BadgeDetailAside);
