import React, { useMemo } from 'react';
import Card from '@components/Card/Card';
import cx from 'classnames';
import { Button } from '@contentful/f36-components';
import BadgeCom from '@components/ui/Badge/Badge';
import styles from './YourBadges.module.scss';
import useApi from '@hooks/makeApiRequest';
import { EndPoints, Pages, Permissions } from '@common/enum';
import SkeletonCard from '@components/ui/SkeletonCard/SkeletonCard';
import { Badge, BadgeOverview, TempEmployeeBadgeOverview } from '@common/types/apiDataTypes';
import Link from 'next/link';
import Image from 'next/image';
import { hasPermission } from '@common/utils';
import { usePathname } from 'next/navigation';
import userStore from '@store/userStore';

type BadgeVariant = 'warning' | 'featured';

interface YourBadgesProps {
    employee?: TempEmployeeBadgeOverview | undefined;
}

const YourBadges: React.FC<YourBadgesProps> = ({ employee }) => {
    const pathname = usePathname();
    const segments = pathname.split('/');
    const userId = segments[3];
    const userRole = userStore((state) => state.user_role);

    const [badgesRes, loading] = useApi<BadgeOverview>({
        url: EndPoints.PEOPLE_EMPLOYEES_ME_BADGES,
        fetch: !employee,
    });

    const badges: Badge[] | undefined = useMemo(() => {
        if (pathname === `/organisation/people/${userId}/user-overview`) {
            return employee?.badges?.badges;
        }
        return badgesRes?.badges;
    }, [badgesRes?.badges, employee, pathname, userId]);

    if (loading) {
        return <SkeletonCard />;
    }

    return (
        <Card className={cx(styles.rootCard, styles.root)}>
            <header className={styles.rootHeader}>
                <span className={styles.rootHeaderTitle}>
                    {badges?.length} {`Badge${(badges?.length ?? 0) > 1 ? 's' : ''}`}
                </span>
                {hasPermission(Permissions.VIEW_REWARDS_NAVIGATION, userRole) && (
                    <Link href={Pages.REWARDS_BADGES}>
                        <Button>View All</Button>
                    </Link>
                )}
            </header>
            <div
                className={cx(styles.rootMedalBody, {
                    [styles.rootBodyEmpty]: !badges?.length,
                })}
            >
                {(badges?.length === 0 || !badges) && (
                    <span className={styles.rootBodyEmptyText}>No badges available yet.</span>
                )}
                {badges?.map((medal) => (
                    <div key={medal?.id} className={styles.rootMedalBodyMedal}>
                        <div className={styles.rootMedalBodyMedalImg}>
                            <Image
                                width={48}
                                height={48}
                                src={medal?.badge_photo}
                                alt={medal.name}
                            />
                            <span className={styles.rootMedalBodyMedalImgCount}>
                                {medal?.count}
                            </span>
                        </div>
                        <span className={styles.rootMedalBodyMedalName}>{medal.name}</span>
                        {medal.badge_type && (
                            <BadgeCom variant={'featured' as BadgeVariant}>
                                {medal.badge_type}
                            </BadgeCom>
                        )}
                    </div>
                ))}
            </div>
        </Card>
    );
};

export default YourBadges;
