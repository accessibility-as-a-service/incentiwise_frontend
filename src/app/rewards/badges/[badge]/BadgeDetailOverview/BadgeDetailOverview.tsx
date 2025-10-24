import React, { useEffect } from 'react';
import Image from 'next/image';
import Card from '@components/Card/Card';
import cx from 'classnames';
import styles from './BadgeDetailOverview.module.scss';
import badgeDetailStore from '@store/badgeDetailStore';
import SkeletonCard from '@components/ui/SkeletonCard/SkeletonCard';
import { usePathname } from 'next/navigation';

interface BadgeDetailOverviewProps {
    className?: string;
}

const BadgeDetailOverview: React.FC<BadgeDetailOverviewProps> = ({ className }) => {
    const pathname = usePathname();

    const badgeDetail = badgeDetailStore((state) => state.badgeDetail);
    const clearBadgeDetail = badgeDetailStore((state) => state.clearBadgeDetail);

    useEffect(() => {
        // This cleanup function runs when the component unmounts
        return () => {
            // If navigating away from the badge detail pages
            // if (pathname.includes('/rewards/badges/')) {
            //     clearBadgeDetail();
            // }
        };
    }, [pathname, clearBadgeDetail]);

    if (!badgeDetail) {
        return <SkeletonCard minHeight={'188px'} />;
    }

    return (
        <Card className={cx(styles.root, className)}>
            <div className={styles.rootTop}>
                <div>
                    <Image
                        width={40}
                        height={40}
                        src={badgeDetail?.badge_photo ?? ''}
                        alt={'silver_medal'}
                    />
                    <span>{badgeDetail?.total_awarded}</span>
                </div>
                <span>Badges distributed all time </span>
            </div>
            <Card className={styles.rootBottom}>{badgeDetail?.description}</Card>
        </Card>
    );
};

export default BadgeDetailOverview;
