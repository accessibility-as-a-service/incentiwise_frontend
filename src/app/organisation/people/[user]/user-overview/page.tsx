'use client';

import React, { useCallback, useEffect, useState } from 'react';
import YourRewards from '../../../../rewards/overview/YourRewards/YourRewards';
import AppreciationChanges from '@components/AppreciationChanges/AppreciationChanges';
import UserInformation from './UserInformation/UserInformation';
import YourPoints from '@components/YourPoints/YourPoints';
import YourBadges from '@components/YourBadges/YourBadges';
import styles from './UserOverview.module.scss';
import employeeStore from '@store/employeeStore';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import { TempEmployeeBadgeOverview } from '@common/types/apiDataTypes';

const Page = () => {
    const employee = employeeStore((state) => state.employee);
    const [badgeRes, setBadgeRes] = useState<TempEmployeeBadgeOverview>();

    const secOneData = [
        {
            number: employee?.stats?.points_earned_this_week?.value?.toString() ?? '0',
            text1: 'Points earned',
            text2: ' this week',
            change: employee?.stats?.points_earned_this_week?.percentage_change?.toString() ?? '0',
            compared: 'compared to last week',
        },
        {
            number: employee?.stats?.points_redeemed?.value?.toString() ?? '0',
            text1: 'Total Points ',
            text2: 'redeemed',
            change: employee?.stats?.points_redeemed?.percentage_change?.toString() ?? '0',
            compared: 'compared to last week',
        },
        {
            number: employee?.stats?.total_badges_earned?.toString() ?? '0',
            text1: 'Total badges  ',
            text2: 'earned',
            change: '',
            compared: '',
            button: 'View Badges',
        },
        {
            number: employee?.stats?.position_in_department?.toString() ?? '0',
            text1: 'Position ',
            text2: 'in department',
            change: '',
            compared: '',
            button: 'View Leaderboard',
        },
    ];

    const fetchBadge = useCallback(async () => {
        const [badge] = await makeApiRequest<TempEmployeeBadgeOverview>({
            url: EndPoints.EMPLOYEE_BADGE_OVERVIEW,
            requestConfig: { params: { id: employee?.id } },
        });
        if (badge) {
            setBadgeRes(badge);
        }
    }, [employee?.id]);

    useEffect(() => {
        if (employee?.id) {
            void fetchBadge();
        }
    }, [employee]);

    return (
        <div className={styles.root}>
            <AppreciationChanges data={secOneData} />
            <UserInformation />
            <div className={styles.rootTwo}>
                <YourPoints employee={employee} />
                <YourBadges employee={badgeRes} />
            </div>
            <YourRewards />
        </div>
    );
};

export default Page;
