import React from 'react';
import Card from '@components/Card/Card';
import Star from '@assets/ic-3d-star.svg';
import styles from './PointsOwned.module.scss';
import PercentageChangeBadge from '@components/ui/PercentageChangeBadge/PercentageChangeBadge';
import userStore from '../../stores/userStore';
import { useRouter } from 'next/navigation';
import { Pages } from '@common/enum';

const PointsOwned = () => {
    const router = useRouter();
    const user = userStore((state) => state);
    const handleClick = () => {
        router.push(Pages.REWARDS_OVERVIEW);
    };
    return (
        <Card className={styles.root}>
            <header className={styles.rootHeader}>
                <span className={styles.rootHeaderTitle}>Points Owned</span>
                {/*<Button onClick={handleClick}> Redeem </Button>*/}
            </header>
            <div className={styles.rootBody}>
                <div className={styles.rootBodyStar ?? 0}>
                    <Star />
                    <span>{user?.points?.points}</span>
                </div>
                <small>points </small>
            </div>
            <div className={styles.rootFooter}>
                {/*{(user?.points?.percentage_change ?? 0) === 0 ? (*/}
                {/*    <span className={styles.rootFooterText}>*/}
                {/*        Your growth is starting. No data from last week.*/}
                {/*    </span>*/}
                {/*) : (*/}
                {/*    <>*/}
                <PercentageChangeBadge
                    value={user?.points?.percentage_change ?? 0}
                    up={(user?.points?.percentage_change ?? 0) > -1}
                />
                <span className={styles.rootFooterText}>compared to last week</span>
                {/*    </>*/}
                {/*)}*/}
            </div>
        </Card>
    );
};

export default PointsOwned;
