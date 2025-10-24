'use client';

import React from 'react';
import RewardDetailTransactions from './RewardDetailTransactions/RewardDetailTransactions';
import styles from '../overview/Overview.module.scss';

const Page = () => {
    return <RewardDetailTransactions className={styles.rootSectionCard} />;
};

export default Page;
