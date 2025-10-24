import React from 'react';
import Card from '@components/Card/Card';
import cx from 'classnames';
import SearchBar from '@components/SearchBar/SearchBar';
import { Badge, Button, Select } from '@contentful/f36-components';
import Link from 'next/link';
import { Pages } from '@common/enum';
import Image from 'next/image';
import ic_snack from '@assets/ic-snack-design.webp';
import { MoreVerticalIcon } from '@contentful/f36-icons';
import Star from '@assets/ic-3d-star.svg';
import styles from './AvailableRewards.module.scss';
import ic_star from '@assets/ic-star-bordered.webp';
import ComingSoon from '@components/ComingSoon/ComingSoon';

interface AvailableRewardsProps {
    page?: boolean;
}

const AvailableRewards: React.FC<AvailableRewardsProps> = ({ page }) => {
    const isEmpty = false;
    const isComingSoon = true;

    return (
        <section className={styles.root}>
            <Card className={cx(styles.rootCard, styles.rootBudget)}>
                <header className={styles.rootHeader}>
                    <span className={styles.rootHeaderTitle}>Available Rewards</span>
                    <div className={styles.rootHeaderRight}>
                        <SearchBar isDisabled />
                        <Select isDisabled={true}>
                            <Select.Option value="optionOne">Reward type</Select.Option>
                            <Select.Option value="optionTwo">Long Option 2</Select.Option>
                        </Select>
                        {!page && (
                            <Button isDisabled={true}>
                                <Link href={Pages.AVAILABLE_REWARDS}>View All</Link>
                            </Button>
                        )}
                    </div>
                </header>
                {isComingSoon ? (
                    <ComingSoon />
                ) : isEmpty ? (
                    <div className={styles.rootEmpty}>
                        <Image src={ic_star} alt={'ic_star'} />
                        <span>New exciting rewards coming soon!</span>
                        <span>Check back later to redeem exciting rewards.</span>
                    </div>
                ) : (
                    <div className={cx(styles.rootYourRewards, styles.rootAvailableRewards)}>
                        {[...Array(page ? 12 : 4)].map((_, idx) => (
                            <Card key={idx} className={styles.rootYourRewardsReward}>
                                <div
                                    className={cx(
                                        styles.rootYourRewardsRewardTop,
                                        styles.rootAvailableRewardsRewardsTop,
                                    )}
                                >
                                    <Image
                                        className={styles.rootAvailableRewardsRewardsTopImg}
                                        src={ic_snack}
                                        alt={'ic_snack'}
                                    />
                                    <div className={styles.rootFlexSpace}>
                                        <Badge variant={'featured'} className={styles.rootBadge}>
                                            Reward
                                        </Badge>
                                        <MoreVerticalIcon variant={'secondary'} />
                                    </div>
                                    <div className={styles.rootYourRewardsRewardTopIcon}>
                                        <div />
                                        <span>Nike</span>
                                    </div>
                                </div>
                                <div className={styles.rootYourRewardsRewardBottom}>
                                    <h3>20% Discount on footwear</h3>
                                    <div>
                                        <span>
                                            Get up to Rs. 2,500 off on all Nike footwear in stores
                                        </span>{' '}
                                        <span />
                                    </div>
                                </div>
                                <div className={styles.rootAvailableRewardsPurchase}>
                                    <div>
                                        <Star />
                                        <span>2500</span>
                                    </div>
                                    <Button variant={'primary'}>Purchase</Button>
                                </div>
                                <div className={styles.rootAvailableRewardsFooter}>
                                    <span>Department name, 3 more...</span>
                                    <span>250 redeems this week</span>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </Card>
        </section>
    );
};

export default AvailableRewards;
