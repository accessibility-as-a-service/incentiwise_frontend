import React, { memo, useCallback } from 'react';
import styles from './BadgesReportCard.module.scss';
import Card from '@components/Card/Card';
import Image from 'next/image';
import useApi from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import SkeletonCard from '@components/ui/SkeletonCard/SkeletonCard';
import { BadgesByTypeApiRes } from '@common/types/apiDataTypes';

interface BadgesReportCardProps {
    title: string;
    reward?: boolean;
}

const BadgesReportCard: React.FC<BadgesReportCardProps> = ({ title, reward }) => {
    const [stats, loading] = useApi<BadgesByTypeApiRes[]>({
        url: EndPoints.REWARDS_BADGE_BY_TYPE,
        requestConfig: { params: { badge_type: title } },
    });

    const percentage = useCallback(
        (count?: number) => {
            let highestCount = 0;
            stats?.forEach((el) => {
                if (el.count > highestCount) {
                    highestCount = el.count;
                }
            });

            return ((count ?? 0) / highestCount) * 100;
        },
        [stats],
    );

    if (loading) {
        return <SkeletonCard minHeight={'349px'} />;
    }

    return (
        <Card className={styles.root}>
            <header>{title === 'common' ? 'MOST COMMON' : 'MOST RARE'}</header>
            <div className={styles.rootBody}>
                {stats?.map((el) => (
                    <div className={styles.rootBodyItem} key={el?.id}>
                        <div className={styles.rootBodyItemLeft}>
                            {!reward && (
                                <Image width={32} height={32} src={el.url} alt={'ic_gold'} />
                            )}
                            <span>{el.name}</span>
                        </div>
                        <div className={styles.rootBodyItemRight}>
                            <div style={{ width: `${percentage(el.count)}%` }} />
                            <span>{el.count}</span>
                        </div>
                    </div>
                ))}
            </div>
        </Card>
    );
};

export default memo(BadgesReportCard);
