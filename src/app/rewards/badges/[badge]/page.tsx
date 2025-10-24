'use client';
import React from 'react';
import Card from '@components/Card/Card';
import styles from './BadgeDetail.module.scss';
import cx from 'classnames';
import BadgeDetailOverview from './BadgeDetailOverview/BadgeDetailOverview';
import BadgeDetailStats from './BadgeDetailStats/BadgeDetailStats';
import BadgeDetailTransactions from './BadgeDetailTransactions/BadgeDetailTransactions';
import BadgeDetailAside from './BadgeDetailAside/BadgeDetailAside';

const BadgeDetail = () => {
    return (
        <div className={styles.root}>
            <BadgeDetailAside />
            <Card className={cx(styles.rootSection, styles.rootSectionTwo)}>
                <BadgeDetailOverview className={styles.rootSectionTwoCard} />
                {/* <BadgeDetailTopOwned className={styles.rootSectionTwoCard} /> */}
                <BadgeDetailStats className={styles.rootSectionTwoCard} />
                <BadgeDetailTransactions className={styles.rootSectionTwoCard} />
            </Card>
        </div>
    );
};

export default BadgeDetail;
