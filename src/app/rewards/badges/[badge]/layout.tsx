'use client';

import React, { useEffect } from 'react';
import styles from './layout.module.scss';
import BadgeDetailAside from './BadgeDetailAside/BadgeDetailAside';
import { useParams } from 'next/navigation';
import useApi from '@hooks/makeApiRequest';
import { BadgeDetail } from '@common/types/apiDataTypes';
import { EndPoints } from '@common/enum';
import SkeletonCard from '@components/ui/SkeletonCard/SkeletonCard';
import badgeDetailStore from '@store/badgeDetailStore';

const Layout = ({ children }: { children: React.ReactNode }) => {
    const { badge } = useParams();
    const setBadgeDetail = badgeDetailStore((state) => state.setBadgeDetail);
    const badgeOverview = badgeDetailStore((state) => state.badgeDetail);
    const [badgeDetail, loading] = useApi<BadgeDetail>({
        url: EndPoints.BADGES,
        requestConfig: { params: { badge } },
    });

    useEffect(() => {
        setBadgeDetail(badgeDetail ?? null);
    }, [badgeDetail, setBadgeDetail]);

    return (
        <div className={styles.root}>
            {loading || !badgeDetail ? <SkeletonCard /> : <BadgeDetailAside />}
            <div className={styles.rootCildren}>{children}</div>
        </div>
    );
};
export default Layout;
