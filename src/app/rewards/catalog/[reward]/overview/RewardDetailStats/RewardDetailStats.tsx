import React from 'react';
import Card from '@components/Card/Card';
import cx from 'classnames';
import Star from '@assets/ic-3d-star.svg';
import styles from './RewardDetailStats.module.scss';
import Badge from '@components/ui/Badge/Badge';

interface BadgeDetailStatsProps {
    className?: string;
}

interface StatsCardProps {
    number: string;
    text: string;
    text2: string;
    badge: React.ReactNode;
    star?: boolean;
}

const RewardDetailStats: React.FC<BadgeDetailStatsProps> = ({ className }) => {
    const StatsCard: React.FC<StatsCardProps> = ({ number, text, text2, badge, star }) => {
        return (
            <div className={styles.rootCard}>
                <div className={styles.rootCardTop}>
                    <div className={styles.rootCardTopSec}>
                        {star && <Star />} <h1>{number}</h1>
                    </div>
                    <p className={styles.rootCardTopText}>{text}</p>
                </div>
                <div className={styles.rootCardBottom}>
                    {badge}
                    <small>{text2}</small>
                </div>
            </div>
        );
    };

    return (
        <Card className={cx(styles.root, className)}>
            <div className={styles.rootContent}>
                <StatsCard
                    star
                    number={'35,000'}
                    text={'total points spent'}
                    badge={<Badge>0.3%</Badge>}
                    text2={'of total budget'}
                />
                <StatsCard
                    badge={<Badge variant={'positive'}>+12</Badge>}
                    number={'277'}
                    text={'total redeemed'}
                    text2={'in the last week'}
                />
            </div>
        </Card>
    );
};

export default RewardDetailStats;
