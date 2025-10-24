import React from 'react';
import RewardDetailAside from './RewardDetailAside/RewardDetailAside';
import styles from './layout.module.scss';

const Layout = ({ children }: { children: React.ReactNode }) => {
    return (
        <div className={styles.root}>
            <RewardDetailAside />
            <div className={styles.rootCildren}>{children}</div>
        </div>
    );
};
export default Layout;
