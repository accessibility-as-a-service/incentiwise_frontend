'use client';

import React from 'react';
import BadgeDetailOverview from '../BadgeDetailOverview/BadgeDetailOverview';
import BadgeDetailStats from '../BadgeDetailStats/BadgeDetailStats';
import styles from './Overview.module.scss';
import LeaderBoard from '@components/LeaderBoard/LeaderBoard';
import BadgeInformation from '../BadgeInformation/BadgeInformation';
import { useParams } from 'next/navigation';

const Page = () => {
    const { badge } = useParams();

    return (
        <div className={styles.root}>
            <div className={styles.rootTop}>
                <div className={styles.rootItem}>
                    <BadgeDetailOverview className={styles.rootSectionCard} />
                    <BadgeDetailStats className={styles.rootSectionCard} />
                </div>
                <LeaderBoard badge={badge as string} />
            </div>
            <BadgeInformation />
        </div>
    );
};

export default Page;
