'use client';

import React from 'react';
import YourRewards from './YourRewards/YourRewards';
import styles from './overview.module.scss';
import AvailableRewards from './AvailableRewards/AvailableRewards';
import YourPoints from '@components/YourPoints/YourPoints';
import YourBadges from '@components/YourBadges/YourBadges';

const Overview = () => {
    return (
        <div className={styles.root}>
            <section className={styles.rootSection}>
                <YourPoints />
                <YourBadges />
            </section>
            <YourRewards />
            <AvailableRewards />
        </div>
    );
};

export default Overview;
