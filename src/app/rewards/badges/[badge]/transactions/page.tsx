'use client';

import React from 'react';
import BadgeDetailTransactions from '../BadgeDetailTransactions/BadgeDetailTransactions';
import styles from '../overview/Overview.module.scss';

const Page = () => {
    return <BadgeDetailTransactions className={styles.rootSectionCard} />;
};

export default Page;
