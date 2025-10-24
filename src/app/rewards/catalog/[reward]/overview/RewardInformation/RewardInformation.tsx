import React from 'react';
import styles from './RewardInformation.module.scss';
import Card from '@components/Card/Card';
import Star from '@assets/ic-3d-star.svg';
import cx from 'classnames';

const RewardInformation = () => {
    return (
        <Card className={styles.root}>
            <header className={styles.rootHeader}>
                <span className={styles.rootHeaderTitle}>Reward Information</span>
                <div className={styles.rootHeaderLine} />
            </header>
            <Card className={styles.rootBody}>
                <div className={styles.rootBodyItems}>
                    <div className={styles.rootBodyItem}>
                        <span className={styles.rootBodySecondary}> Vendor</span>
                        <span className={styles.rootBodyPrimary}>Nike</span>
                    </div>
                    <div className={styles.rootBodyItem}>
                        <span className={styles.rootBodySecondary}>Type</span>
                        <span className={styles.rootBodyPrimary}>Voucher</span>
                    </div>
                </div>
                <div className={styles.rootBodyItems}>
                    <div className={styles.rootBodyItem}>
                        <span className={styles.rootBodySecondary}>Point Cost</span>
                        <span className={styles.rootBodyPrimary}>
                            <Star /> 25000
                        </span>
                    </div>
                    <div className={styles.rootBodyItem}>
                        <span className={styles.rootBodySecondary}>Created on</span>
                        <span className={styles.rootBodyPrimary}>12 January, 2024</span>
                    </div>
                </div>
                <div className={cx(styles.rootBodyItem, styles.rootBodyBorderBottom)}>
                    <span className={styles.rootBodySecondary}>Reward Value</span>
                    <span className={styles.rootBodyPrimary}>20% Discount upto Rs. 2,500</span>
                </div>
            </Card>
        </Card>
    );
};

export default RewardInformation;
