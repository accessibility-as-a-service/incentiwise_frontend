import React from 'react';
import Card from '@components/Card/Card';
import cx from 'classnames';
import SearchBar from '@components/SearchBar/SearchBar';
import { Button, Select } from '@contentful/f36-components';
import Link from 'next/link';
import { Pages } from '@common/enum';
import Badge from '@components/ui/Badge/Badge';
import styles from './YourRewards.module.scss';
import ComingSoon from '@components/ComingSoon/ComingSoon';

interface YourRewardsProps {
    page?: boolean;
}

const YourRewards: React.FC<YourRewardsProps> = ({ page }) => {
    const isEmpty = true;
    const isComingSoon = true;

    return (
        <Card className={cx(styles.root)}>
            <header className={styles.rootHeader}>
                <span className={styles.rootHeaderTitle}>Your Rewards</span>
                <div className={styles.rootHeaderRight}>
                    <SearchBar isDisabled />
                    <Select isDisabled={true}>
                        <Select.Option value="optionOne">Reward type</Select.Option>
                        <Select.Option value="optionTwo">Long Option 2</Select.Option>
                    </Select>
                    {!page && (
                        <Button isDisabled={true}>
                            <Link href={Pages.YOUR_REWARDS}>View All</Link>
                        </Button>
                    )}
                </div>
            </header>
            {isComingSoon ? (
                <ComingSoon />
            ) : isEmpty ? (
                <div className={styles.rootEmpty}>
                    <span>No rewards owned yet</span>
                    <span>
                        Complete tasks or earn points to unlock your <br /> first reward!
                    </span>
                </div>
            ) : (
                <div
                    className={cx(styles.rootYourRewards, { [styles.rootYourRewardsSmall]: !page })}
                >
                    {(page
                        ? [...dummyRewards, ...dummyRewards, ...dummyRewards, ...dummyRewards]
                        : dummyRewards
                    ).map((reward) => (
                        <Card key={reward?.color} className={styles.rootYourRewardsReward}>
                            <div
                                style={{ background: reward.color }}
                                className={styles.rootYourRewardsRewardTop}
                            >
                                <Badge variant={'featured'}>Reward</Badge>
                                <div className={styles.rootYourRewardsRewardTopIcon}>
                                    <div />
                                    <span>Nike</span>
                                </div>
                            </div>
                            <div className={styles.rootYourRewardsRewardBottom}>
                                <h3>20% Discount on footwear</h3>
                                <div>
                                    <span>2300 Coins</span>
                                    <span>{reward.status}</span>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </Card>
    );
};

export default YourRewards;

const dummyRewards = [
    {
        color: '#FFF6CC',
        status: 'Expiring Soon',
    },
    {
        color: '#CEECFF',
        status: 'Claimed',
    },
    {
        color: '#FFE0E0',
        status: 'Expired',
    },
];
