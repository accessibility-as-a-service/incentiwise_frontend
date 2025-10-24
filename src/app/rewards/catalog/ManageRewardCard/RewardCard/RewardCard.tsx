import React, { useCallback } from 'react';
import styles from './RewardCard.module.scss';
import { Switch } from '@contentful/f36-components';
import Badge from '@components/ui/Badge/Badge';
import { MoreVerticalIcon } from '@contentful/f36-icons';
import Star from '@assets/ic-3d-star.svg';
import cx from 'classnames';
import { useRouter } from 'next/navigation';
import { Pages } from '@common/enum';
import { VoucherProduct } from '@common/types/apiDataTypes';
import UserAvatar from '@components/UserAvatar/userAvatar';

const RewardCard: React.FC<VoucherProduct> = (props) => {
    const router = useRouter();

    const openReward = useCallback(() => {
        router.push(
            `${Pages.REWARDS_CATALOG}${Pages.ROOT}54e8fef4f8ef-e4fe84-ef848ff8438-4fe4f5e/overview`,
        );
    }, []);

    return (
        <div onClick={openReward} className={styles.root}>
            <header className={cx(styles.rootHeader, { [styles.rootHeaderDisabled]: false })}>
                <div className={styles.rootHeaderLeft}>
                    <UserAvatar profile_image={props?.image_url} />
                    <h3>Nike</h3>
                </div>
                <div className={styles.rootHeaderRight}>
                    <Badge variant={'featured'}>REWARD</Badge>
                    <MoreVerticalIcon variant={'secondary'} />
                </div>
            </header>
            <div className={styles.rootBody}>
                <div className={styles.rootBodyTop}>
                    <div className={styles.rootBodyTopLeft}>
                        <h1>{props.name}</h1>
                    </div>
                    <div className={styles.rootBodyTopRight}>
                        <Badge variant={false ? 'positive' : 'negative'}>
                            {false ? 'ENABLED' : 'DISABLED'}
                        </Badge>
                        <Switch />
                    </div>
                </div>
                <div className={styles.rootBodyBottom}>
                    <div className={styles.rootBodyBottomItem}>
                        <div className={styles.rootBodyBottomItemTop}>
                            <Star /> <h1>{props?.value_denominations}</h1>
                        </div>
                        <span className={styles.rootBodyBottomItemBottom}>Points</span>
                    </div>
                    {/*<div className={styles.rootBodyBottomItem}>*/}
                    {/*    <div className={styles.rootBodyBottomItemTop}>*/}
                    {/*        <h1>89</h1> <PercentageChange value={19} up={true} />*/}
                    {/*    </div>*/}
                    {/*    <span className={styles.rootBodyBottomItemBottom}>Redeems</span>*/}
                    {/*</div>*/}
                    {/*<div className={styles.rootBodyBottomItem}>*/}
                    {/*    <div className={styles.rootBodyBottomItemTop}>*/}
                    {/*        <h1>45</h1> <PercentageChange value={19} up={true} />*/}
                    {/*    </div>*/}
                    {/*    <span className={styles.rootBodyBottomItemBottom}>Sent</span>*/}
                    {/*</div>*/}
                </div>
            </div>
            {/*<footer className={styles.rootBodyFooter}>*/}
            {/*    <span>*/}
            {/*        {props.departments} Departments, {props.teams} Teams*/}
            {/*    </span>*/}
            {/*</footer>*/}
        </div>
    );
};

export default RewardCard;
