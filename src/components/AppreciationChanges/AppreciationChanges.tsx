import React, { memo } from 'react';
import Card from '@components/Card/Card';
import styles from './AppreciationChanges.module.scss';
import Badge from '@components/ui/Badge/Badge';
import { Button } from '@contentful/f36-components';
import useApi from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import { BadgesStats } from '@common/types/apiDataTypes';
import SkeletonCard from '@components/ui/SkeletonCard/SkeletonCard';

interface AppreciationChangesProps {
    data?: {
        number: string;
        text1: string;
        text2: string;
        change?: string;
        compared?: string;
        button?: string;
    }[];
    reward?: boolean;
    handleViewBadges?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

const AppreciationChanges: React.FC<AppreciationChangesProps> = ({
    data,
    reward,
    handleViewBadges,
}) => {
    const [secData, loading] = useApi<BadgesStats>({
        url: EndPoints.BADGES_STATS,
        fetch: !reward && !data,
    });
    const badgeData = data ?? [
        {
            number: secData?.total_badges_given?.count ?? 0,
            text1: 'Total badges',
            text2: 'with people',
            change: secData?.total_badges_given?.percent_change?.toString() ?? '0',
            compared: 'compared to last week',
        },
        {
            number: secData?.badges_given_this_week?.count ?? 0,
            text1: 'Badges given',
            text2: 'this week',
            change: secData?.badges_given_this_week?.percent_change?.toString() ?? '0',
            compared: 'compared to last week',
        },
        {
            number: secData?.legendary_badge_count ?? 0,
            text1: 'Legendary badges',
            text2: 'in catalogue',
            button: 'View Badges',
        },
        {
            number: secData?.rare_badge_count ?? 0,
            text1: 'Rare badges',
            text2: 'in catalogue',
            button: 'View Badges',
        },
    ];

    const rewardData = [
        {
            number: '0',
            text1: 'total rewards redeemed',
            text2: 'all time',
            change: '0',
        },
        {
            number: '0',
            text1: 'rewards redeemed',
            text2: 'this week',
            change: '0',
        },
        {
            number: '0',
            text1: 'rewards sent ',
            text2: 'this week',
            change: '0',
            button: 'view badges',
        },
        {
            number: '0',
            text1: 'rewards purchased',
            text2: 'this week',
            change: '0',
            button: 'view badges',
        },
    ];

    if (loading) {
        return <SkeletonCard maxHeight={'147px'} minHeight={'147px'} />;
    }

    return (
        <Card className={styles.rootSectionOne}>
            {(reward ? rewardData : badgeData).map((el, index) => (
                <div key={el?.text1} className={styles.rootSectionOneCard}>
                    <h2>{el.number ?? 0}</h2>
                    <div className={styles.rootSectionOneCardMiddle}>
                        <span>{el.text1}</span>
                        <span> {el.text2}</span>
                    </div>
                    {reward || index === 0 || index === 1 ? (
                        <div className={styles.rootSectionOneCardFooter}>
                            {el?.change === '0' ? (
                                <span className={styles.rootText2}>
                                    Last week’s data unavailable.
                                </span>
                            ) : (
                                <>
                                    <Badge
                                        variant={
                                            el?.change?.includes('-') ? 'negative' : 'positive'
                                        }
                                    >
                                        {el.change}%
                                    </Badge>
                                    <span className={styles.rootText2}> compared to last week</span>
                                </>
                            )}
                        </div>
                    ) : (
                        <Button
                            onClick={handleViewBadges}
                            id={el.text1}
                            className={styles.rootSectionOneCardBtm}
                        >
                            {el.button}
                        </Button>
                    )}
                </div>
            ))}
        </Card>
    );
};

export default memo(AppreciationChanges);
