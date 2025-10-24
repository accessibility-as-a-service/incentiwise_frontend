'use client';

import React from 'react';
import styles from './Overview.module.scss';
import LeaderBoard from '@components/LeaderBoard/LeaderBoard';
import RewardInformation from './RewardInformation/RewardInformation';
import RewardDetailOverview from './RewardDetailOverview/RewardDetailOverview';
import RewardDetailStats from './RewardDetailStats/RewardDetailStats';

const Page = () => {
    return (
        <div className={styles.root}>
            <div className={styles.rootTop}>
                <div className={styles.rootItem}>
                    <RewardDetailStats className={styles.rootSectionCard} />
                    <RewardDetailOverview className={styles.rootSectionCard} />
                </div>
                <LeaderBoard />
            </div>
            <RewardInformation />
        </div>
    );
};

export default Page;
