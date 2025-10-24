'use client';

import React from 'react';
import styles from './Catalog.module.scss';
import Card from '@components/Card/Card';
import SearchBar from '@components/SearchBar/SearchBar';
import { Select } from '@contentful/f36-components';
import ManageRewardCard from './ManageRewardCard/ManageRewardCard';
import Image from 'next/image';
import ic_star from '@assets/ic-star-bordered.webp';
import useApi from '@hooks/makeApiRequest';
import { ApiResponse, VoucherProduct } from '@common/types/apiDataTypes';
import { EndPoints } from '@common/enum';
import ComingSoon from '@components/ComingSoon/ComingSoon';

const Catalog = () => {
    const isEmpty = true;

    const [rewards] = useApi<ApiResponse<VoucherProduct>>({
        url: EndPoints.REWARDS_VOUCHERS,
        requestConfig: {
            params: {
                page: 2,
            },
        },
    });
    const isComingSoon = true;

    if (isComingSoon) {
        return <ComingSoon />;
    }

    return (
        <div className={styles.root}>
            {/*<AppreciationChanges data={secOneData} reward />*/}
            {/*<section className={styles.rootSectionTwo}>*/}
            {/*    <BadgesReportCard data={mostRedeemedTypes} reward title={'most redeemed types'} />*/}
            {/*    <BadgesReportCard*/}
            {/*        data={peopleRedeemLeaderboards}*/}
            {/*        reward*/}
            {/*        title={'People Redeem Leaderboards'}*/}
            {/*    />*/}
            {/*</section>*/}
            <Card className={styles.rootSectionThree}>
                <header className={styles.rootSectionThreeHeader}>
                    <span>Manage Rewards</span>
                    <div className={styles.rootSectionThreeHeaderRight}>
                        <SearchBar />
                        <Select>
                            <Select.Option value="optionOne">Reward Type</Select.Option>
                            <Select.Option value="optionTwo">Developer Team</Select.Option>
                        </Select>
                    </div>
                </header>
                {isEmpty ? (
                    <div className={styles.rootEmpty}>
                        <Image src={ic_star} alt={'ic_star'} />
                        <span>There are no rewards to manage yet!</span>
                        <span>Add some rewards first to manage later.</span>
                    </div>
                ) : (
                    <div className={styles.rootSectionThreeBody}>
                        <ManageRewardCard data={rewards?.results} />
                    </div>
                )}
            </Card>
        </div>
    );
};

export default Catalog;
