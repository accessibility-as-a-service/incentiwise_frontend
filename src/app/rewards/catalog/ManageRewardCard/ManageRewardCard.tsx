'use client';

import React, { memo, useState } from 'react';
import styles from './ManageRewardCard.module.scss';
import RewardCard from './RewardCard/RewardCard';
import { VoucherProduct } from '@common/types/apiDataTypes';

interface ManageRewardCardProps {
    data: VoucherProduct[] | undefined;
}

const ManageRewardCard: React.FC<ManageRewardCardProps> = ({ data }) => {
    const [open, setOpen] = useState(false);

    return (
        <div className={styles.container}>
            {/*<Card className={styles.root}>*/}
            {/*    <header className={styles.rootHeader}>*/}
            {/*        <span*/}
            {/*            onClick={() => setOpen((prv) => !prv)}*/}
            {/*            className={cx(styles.rootHeaderChev, { [styles.rootHeaderChevOpen]: open })}*/}
            {/*        >*/}
            {/*            <ChevronDownIcon variant="secondary" />*/}
            {/*        </span>*/}
            {/*        <h4>{data.name}</h4>*/}
            {/*        <div className={styles.rootHeaderBadges}>*/}
            {/*            {data.badges.map((bg) => (*/}
            {/*                <Badge key={bg} variant={'featured'}>*/}
            {/*                    {bg}*/}
            {/*                </Badge>*/}
            {/*            ))}*/}
            {/*        </div>*/}
            {/*        <MoreVerticalIcon variant="secondary" />*/}
            {/*    </header>*/}
            {/*    <div className={styles.rootBody}>*/}
            {/*        <span />*/}
            {/*        <div className={cx(styles.rootBodyItem, styles.rootBodyFirst)}>*/}
            {/*            <div className={styles.rootBodyItemTop}>*/}
            {/*                <h5>{data.noOfRewards}</h5>*/}
            {/*            </div>*/}
            {/*            <p>No. of Rewards</p>*/}
            {/*        </div>*/}
            {/*        <div className={cx(styles.rootBodyItem, styles.rootBodySecond)}>*/}
            {/*            <div className={styles.rootBodyItemTop}>*/}
            {/*                <h5>{data.rewardsGiven}</h5>*/}
            {/*                <PercentageChange value={data.rewardChange} up={true} />*/}
            {/*            </div>*/}
            {/*            <p>Rewards Given</p>*/}
            {/*        </div>*/}
            {/*        <div className={cx(styles.rootBodyItem, styles.rootBodyThird)}>*/}
            {/*            <div className={styles.rootBodyItemTop}>*/}
            {/*                <h5>{data.budgetUsed}</h5>*/}
            {/*                <PercentageChange value={data.budgetChange} up={false} />*/}
            {/*            </div>*/}
            {/*            <p>Budget Used</p>*/}
            {/*        </div>*/}
            {/*        <div className={cx(styles.rootBodyItem, styles.rootBodyFourth)}>*/}
            {/*            <div className={styles.rootBodyItemTop}>*/}
            {/*                <h5>{data.redemptionRatio}</h5>*/}
            {/*                <PercentageChange value={data.redemptionRatioChange} up={true} />*/}
            {/*            </div>*/}
            {/*            <p>Redemption Ratio</p>*/}
            {/*        </div>*/}
            {/*        <span />*/}
            {/*    </div>*/}
            {/*</Card>*/}
            {/*{open && (*/}
            <div className={styles.content}>
                {data?.map((reward) => (
                    <RewardCard {...reward} key={reward?.id} />
                ))}
            </div>
            {/*)}*/}
        </div>
    );
};

export default memo(ManageRewardCard);
