import React from 'react';
import styles from './OrgStats.module.scss';
import PercentageChange from '@components/PercentageChange/PercentageChange';
import cx from 'classnames';
import { OrgStatsTypes } from '@common/types/apiDataTypes';

interface OrgStatsProps {
    org?: 'department' | 'team' | 'budget';
    stats?: OrgStatsTypes;
}

const OrgStats: React.FC<OrgStatsProps> = ({ org, stats }) => {
    const orgStats = {
        one: {
            number: org === 'budget' ? stats?.budget?.allocated : stats?.rewards_received?.count,
            percent:
                org === 'budget'
                    ? stats?.budget?.percent_change
                    : stats?.rewards_received?.percent_change,
            text: org === 'budget' ? 'Budget Allocated' : 'Rewards received',
        },
        two: {
            number: org === 'budget' ? stats?.budget_used?.total : stats?.budget_used?.total,
            percent:
                org === 'budget'
                    ? stats?.budget_used?.percent_change
                    : stats?.budget_used?.percent_change,
            text: 'Budget Used',
        },
        three: {
            number:
                org === 'budget'
                    ? stats?.appreciations_given?.count
                    : stats?.redemption_ratio?.total_in_percent,
            percent:
                org === 'budget'
                    ? stats?.appreciations_given?.percent_change
                    : stats?.redemption_ratio?.percent_change,
            text: org === 'budget' ? 'Appreciation given' : 'Redemption Ratio',
        },
    };

    return (
        <div className={cx(styles.root, { [styles.rootDepa]: org !== 'team' })}>
            <div className={styles.rootItem}>
                <div className={styles.rootItemLeft}>
                    <h4>{orgStats?.one?.number}</h4>{' '}
                    <PercentageChange
                        value={orgStats?.one?.percent ?? 0}
                        up={(orgStats?.one?.percent ?? 0) > -1}
                    />
                </div>
                <span>{orgStats?.one?.text}</span>
            </div>
            <div className={styles.rootItem}>
                <div className={styles.rootItemLeft}>
                    <h4> {orgStats?.two?.number}</h4>{' '}
                    <PercentageChange
                        value={orgStats?.two?.percent ?? 0}
                        up={(orgStats?.two?.percent ?? 0) > -1}
                    />
                </div>
                <span>{orgStats?.two?.text}</span>
            </div>
            <div className={styles.rootItem}>
                <div className={styles.rootItemLeft}>
                    <h4>{orgStats?.three?.number}</h4>{' '}
                    <PercentageChange
                        value={orgStats?.three?.percent ?? 0}
                        up={(orgStats?.three?.percent ?? 0) > -1}
                    />
                </div>
                <span>{orgStats?.three?.text}</span>
            </div>
        </div>
    );
};

export default OrgStats;
