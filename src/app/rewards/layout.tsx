'use client';

import '@styles/core.scss';
import React, { useMemo, useRef } from 'react';
import { Tabs } from '@contentful/f36-components';
import { Pages, Permissions } from '@common/enum';
import styles from './layout.module.scss';
import { usePathname } from 'next/navigation';
import cx from 'classnames';
import PageTitle from '@components/PageTitle/PageTitle';
import RewardsLayoutHeader from './RewardsLayoutHeader/RewardsLayoutHeader';
import badgeDetailStore from '@store/badgeDetailStore';
import userStore from '@store/userStore';
import { hasPermission } from '@common/utils';
import rewardStore from '@store/rewardStore';
import useInfinityScrolling from '@hooks/infiniteScrolling';

export default function RootLayout({ children }: { children: React.ReactNode }) {
    const pathName = usePathname();
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);

    const badgeDetail = badgeDetailStore((state) => state.badgeDetail);
    const userRole = userStore((state) => state.user_role);
    const fetchNext = rewardStore((state) => state.fetchNext);
    const setFetchNext = rewardStore((state) => state.setFetchNext);
    useInfinityScrolling({ scrollContainerRef, fetchNext, setFetchNext });

    const isMainHeader = useMemo(() => {
        return pathName.split('/').length < 4;
    }, [pathName]);

    const isBadgeDetail = useMemo(() => {
        return pathName.split('/').length === 5 && pathName.includes('badges') ? true : false;
    }, [pathName]);

    const isRewardDetail = useMemo(() => {
        return pathName.split('/').length === 5 && pathName.includes('catalog') ? true : false;
    }, [pathName]);

    const activeTab = useMemo(() => {
        return isBadgeDetail || isRewardDetail ? pathName.split('/').pop() : pathName;
    }, [pathName, isBadgeDetail, isRewardDetail]);

    const isPageTitle = useMemo(() => {
        return isMainHeader || isBadgeDetail || isRewardDetail;
    }, [isMainHeader, isBadgeDetail, isRewardDetail]);

    return (
        <Tabs
            ref={scrollContainerRef}
            currentTab={activeTab}
            defaultTab={Pages.REWARDS_OVERVIEW}
            className={styles.root}
        >
            {isPageTitle && (
                <PageTitle
                    header={isBadgeDetail || isRewardDetail ? (badgeDetail?.name ?? '') : 'Rewards'}
                    subHeader={
                        isBadgeDetail || isRewardDetail
                            ? "Manage and view your organization's reward activity."
                            : 'Welcome to your rewards hub! Here, explore everything from rewards and badges to detailed transactions and insights across each page.'
                    }
                />
            )}
            {hasPermission(Permissions.VIEW_REWARDS_NAVIGATION, userRole) && (
                <RewardsLayoutHeader />
            )}
            <div className={cx(styles.rootBody, { [styles.rootBodyLarge]: !isPageTitle })}>
                {children}
            </div>
        </Tabs>
    );
}
