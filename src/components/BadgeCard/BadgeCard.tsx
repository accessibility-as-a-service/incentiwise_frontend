import React from 'react';
import Card from '@components/Card/Card';
import { Badge } from '@common/types/apiDataTypes';
import Star from '@assets//ic-3d-star.svg';
import Image from 'next/image';
import styles from './BadgeCard.module.scss';
import cx from 'classnames';

interface BadgeCardProps {
    item: Badge;
    isSelected?: boolean;
}

const BadgeCard: React.FC<BadgeCardProps> = ({ item, isSelected }) => {
    return (
        <Card className={cx(styles.root, { [styles.rootSelected]: isSelected })}>
            <Image src={item?.badge_photo} alt={item?.name} width={40} height={40} />
            <div className={styles.rootRight}>
                <h4 className={styles.rootRightTitle}>{item?.name}</h4>
                <div className={styles.rootRightPoints}>
                    <Star />
                    <span>{item?.points}</span>
                </div>
            </div>
        </Card>
    );
};

export default BadgeCard;
