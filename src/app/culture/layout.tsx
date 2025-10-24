'use client';

import '@styles/core.scss';
import React, { useMemo } from 'react';
import { Tabs } from '@contentful/f36-components';
import { Pages, Permissions, UserRoles } from '@common/enum';
import styles from './layout.module.scss';
import { usePathname } from 'next/navigation';
import cx from 'classnames';
import PageTitle from '@components/PageTitle/PageTitle';
import CultureLayoutHeader from './CultureLayoutHeader/CultureLayoutHeader';
import userStore from '@store/userStore';
import { hasPermission } from '@common/utils';

export default function RootLayout({ children }: { children: React.ReactNode }) {
    const user = userStore((state) => state);
    const userRole = userStore((state) => state.user_role);

    const pathName = usePathname();

    const role = user.user_role;

    const isMainHeader = useMemo(() => {
        return pathName.split('/').length < 4;
    }, [pathName]);

    const isBadgeDetail = useMemo(() => {
        return pathName.split('/').length === 5 && pathName.includes('badges') ? true : false;
    }, [pathName]);

    const subHeader = useMemo(() => {
        if (userRole === UserRoles.TEAM_LEAD) {
            return 'Here, you can request and manage your team allowances.';
        } else {
            return "Here, you can analyze and manage your organization's Budget and Culture.";
        }
    }, [userRole]);

    const isRewardDetail = useMemo(() => {
        return pathName.split('/').length === 5 && pathName.includes('catalog') ? true : false;
    }, [pathName]);

    const activeTab = useMemo(() => {
        if (isBadgeDetail || isRewardDetail) {
            return pathName.split('/').pop();
        } else {
            return pathName;
        }
    }, [pathName, isBadgeDetail, isRewardDetail]);

    const isPageTitle = useMemo(() => {
        return isMainHeader || isBadgeDetail || isRewardDetail;
    }, [isMainHeader, isBadgeDetail, isRewardDetail]);

    return (
        <Tabs
            currentTab={activeTab}
            defaultTab={Pages.CULTURE_CREATE_TEAM_REQUEST}
            className={styles.root}
        >
            {isPageTitle && <PageTitle header={'Culture'} subHeader={subHeader} />}
            {hasPermission(Permissions.VIEW_ADMIN_CULTURE, role) && <CultureLayoutHeader />}
            <div className={cx(styles.rootBody, { [styles.rootBodyLarge]: !isPageTitle })}>
                {children}
            </div>
        </Tabs>
    );
}
