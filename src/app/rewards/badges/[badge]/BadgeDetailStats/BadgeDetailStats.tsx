import React, { ChangeEvent, useCallback, useEffect, useState } from 'react';
import Card from '@components/Card/Card';
import cx from 'classnames';
import Image, { StaticImageData } from 'next/image';
import { Badge, Select } from '@contentful/f36-components';
import Star from '@assets/ic-3d-star.svg';
import styles from './BadgeDetailStats.module.scss';
import style from '../BadgeDetail.module.scss';
import badgeDetailStore from '@store/badgeDetailStore';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { BadgeDetail } from '@common/types/apiDataTypes';
import { EndPoints } from '@common/enum';
import { useParams, usePathname } from 'next/navigation';
import SkeletonCard from '@components/ui/SkeletonCard/SkeletonCard';
import Notification from '@components/Notification';

interface BadgeDetailStatsProps {
    className?: string;
}

interface StatsCardProps {
    imgSrc?: StaticImageData | string;
    star?: boolean;
    number: string;
    text: string;
    percentage?: string;
    text2?: string;
}

const BadgeDetailStats: React.FC<BadgeDetailStatsProps> = ({ className }) => {
    const { badge } = useParams();
    const pathname = usePathname();

    // const [departments] = useApi<DepartmentResponse>({ url: EndPoints.PEOPLE_DEPARTMENTS });

    const badgeDetail = badgeDetailStore((state) => state.badgeDetail);
    const setBadgeDetail = badgeDetailStore((state) => state.setBadgeDetail);
    const clearBadgeDetail = badgeDetailStore((state) => state.clearBadgeDetail);

    const handleFiler = useCallback(
        async (e: ChangeEvent<HTMLSelectElement>) => {
            const { value } = e.target;

            const [badgeDetail, error] = await makeApiRequest<BadgeDetail | null>({
                url: EndPoints.BADGES,
                requestConfig: { params: { dept_id: value === 'all' ? undefined : value, badge } },
            });

            if (badgeDetail) {
                setBadgeDetail(badgeDetail);
            } else {
                setBadgeDetail(null);
                Notification.error(error?.message ?? 'Something went wrong');
            }
        },
        [badge, setBadgeDetail],
    );

    useEffect(() => {
        // This cleanup function runs when the component unmounts
        return () => {
            // If navigating away from the badge detail pages
            // if (pathname.includes('/rewards/badges/')) {
            //         clearBadgeDetail();
            // }
        };
    }, [pathname, clearBadgeDetail]);

    const StatsCard: React.FC<StatsCardProps> = ({
        imgSrc,
        number,
        text,
        percentage,
        text2,
        star,
    }) => {
        return (
            <div className={styles.rootCard}>
                {star ? <Star /> : <Image src={imgSrc ?? ''} height={36} width={36} alt={text} />}
                <span className={styles.rootCardNumber}>{number}</span>
                <div className={styles.rootCardText}>
                    <span>{text}</span>
                    <div className={styles.rootCardRight}>
                        {percentage === '0' ? (
                            <small>No data available yet</small>
                        ) : (
                            text2 !== undefined && (
                                <>
                                    <Badge
                                        className={style.rootBadge}
                                        variant={
                                            percentage && percentage.includes('-')
                                                ? 'negative'
                                                : 'positive'
                                        }
                                    >
                                        {percentage}%
                                    </Badge>
                                    <small>{text2}</small>
                                </>
                            )
                        )}
                    </div>
                </div>
            </div>
        );
    };

    if (!badgeDetail) {
        return <SkeletonCard minHeight={'136px'} />;
    }

    return (
        <Card className={cx(styles.root, className)}>
            <header className={styles.rootHeader}>
                <span className={styles.rootHeaderTitle}>This Quarter</span>
                <Select onChange={handleFiler}>
                    <Select.Option value="all">All Departments</Select.Option>
                    {/*{departments?.results?.map((dep) => (*/}
                    {/*    <Select.Option key={dep?.id} value={dep.id}>*/}
                    {/*        {dep.name}*/}
                    {/*    </Select.Option>*/}
                    {/*))}*/}
                </Select>
            </header>
            <div className={styles.rootContent}>
                <StatsCard
                    imgSrc={badgeDetail?.badge_photo ?? ''}
                    number={badgeDetail?.this_quarter_count?.toString() ?? ''}
                    text={'Badges distributed'}
                    percentage={badgeDetail?.percent_change?.toString() ?? ''}
                    text2={'compared to last week'}
                />
                <StatsCard
                    star={true}
                    number={
                        (
                            (badgeDetail?.this_quarter_count || 0) * (badgeDetail?.points || 0)
                        ).toString() ?? ''
                    }
                    text={'Points sent'}
                />
            </div>
        </Card>
    );
};

export default BadgeDetailStats;
