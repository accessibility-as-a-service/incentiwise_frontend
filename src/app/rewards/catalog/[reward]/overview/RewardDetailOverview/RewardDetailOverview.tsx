import React from 'react';
import Card from '@components/Card/Card';
import cx from 'classnames';
import styles from './RewardDetailOverview.module.scss';
import { Select } from '@contentful/f36-components';
import Star from '@assets/ic-3d-star.svg';
import PercentageChangeBadge from '@components/ui/PercentageChangeBadge/PercentageChangeBadge';
import Badge from '@components/ui/Badge/Badge';

interface BadgeDetailOverviewProps {
    className?: string;
}

const RewardDetailOverview: React.FC<BadgeDetailOverviewProps> = ({ className }) => {
    return (
        <Card className={cx(styles.root, className)}>
            <header className={styles.rootHeader}>
                <span className={styles.rootHeaderTitle}>This Quarter</span>
                <Select>
                    <Select.Option value="optionOne">Members</Select.Option>
                    <Select.Option value="optionTwo">Developer Team</Select.Option>
                </Select>
            </header>
            <div className={styles.rootFirst}>
                <h1>21</h1>
                <div className={styles.rootFirstRight}>
                    <span className={styles.rootFirstRightText1}>Redeems</span>
                    <div className={styles.rootFirstRightBottom}>
                        <PercentageChangeBadge value={12} up />
                        <span className={styles.rootFirstRightText2}>compared to last quarter</span>
                    </div>
                </div>
            </div>
            <div className={cx(styles.rootFirst, styles.rootSecond)}>
                <div className={styles.rootSecondStars}>
                    <Star />
                    <h1>1,100</h1>
                </div>
                <div className={styles.rootFirstRight}>
                    <span className={styles.rootFirstRightText1}>Points spent</span>
                    <div className={styles.rootFirstRightBottom}>
                        <Badge>0.3%</Badge>
                        <span className={styles.rootFirstRightText2}>of total budget</span>
                    </div>
                </div>
            </div>
            <Card className={styles.rootBottom}>
                This reward is very popular throughout the organisation. This reward is mainly
                linked to the key values of Passion, Efficiency, Ownership, and Accountability when
                sent through appreciations.
            </Card>
        </Card>
    );
};

export default RewardDetailOverview;
