import React from 'react';
import styles from './BadgeInformation.module.scss';
import Card from '@components/Card/Card';
import Star from '@assets/ic-3d-star.svg';
import cx from 'classnames';
import { dateFormated, jointNamesFromArray } from '@common/utils';
import badgeDetailStore from '@store/badgeDetailStore';
import SkeletonCard from '@components/ui/SkeletonCard/SkeletonCard';
import { Badge } from '@common/types/apiDataTypes';
import { Tooltip } from '@contentful/f36-components';

const BadgeInformation = () => {
    const badgeDetail: Badge | null = badgeDetailStore((state) => state.badgeDetail) as Badge;

    if (!badgeDetail) {
        return <SkeletonCard minHeight={'249px'} />;
    }
    return (
        <Card className={styles.root}>
            <header className={styles.rootHeader}>
                <span className={styles.rootHeaderTitle}>Badge Information</span>
                <div className={styles.rootHeaderLine} />
            </header>
            <Card className={styles.rootBody}>
                <div className={styles.rootBodyItems}>
                    <div className={styles.rootBodyItem}>
                        <span className={styles.rootBodySecondary}> Name</span>
                        <span className={styles.rootBodyPrimary}>{badgeDetail?.name}</span>
                    </div>
                    <div className={styles.rootBodyItem}>
                        <span className={styles.rootBodySecondary}>Type</span>
                        <span className={styles.rootBodyPrimary}>
                            {badgeDetail?.badge_type?.toUpperCase()}
                        </span>
                    </div>
                </div>
                <div className={styles.rootBodyItems}>
                    <div className={styles.rootBodyItem}>
                        <span className={styles.rootBodySecondary}>Created On</span>
                        <span className={styles.rootBodyPrimary}>
                            {dateFormated(badgeDetail?.created_at)}
                        </span>
                    </div>
                    <div className={styles.rootBodyItem}>
                        <span className={styles.rootBodySecondary}>Created by</span>
                        <span className={styles.rootBodyPrimary}>
                            {badgeDetail?.created_by?.name ?? 'N/A'}
                        </span>
                    </div>
                </div>
                <div className={styles.rootBodyItems}>
                    <div className={styles.rootBodyItem}>
                        <span className={styles.rootBodySecondary}>Points associated</span>
                        <span className={styles.rootBodyPrimary}>
                            <Star /> {badgeDetail?.points}
                        </span>
                    </div>
                    <div className={styles.rootBodyItem}>
                        <span className={styles.rootBodySecondary}>Departments</span>
                        <span className={styles.rootBodyPrimary}>
                            <Tooltip
                                placement={'bottom'}
                                content={badgeDetail?.sender_access_list?.departments
                                    ?.map((dept) => dept.name)
                                    ?.join(', ')}
                            >
                                <span>
                                    {jointNamesFromArray(
                                        badgeDetail?.sender_access_list?.departments?.map(
                                            (dept) => dept.name,
                                        ),
                                    ) ?? 'N/A'}
                                </span>
                            </Tooltip>
                        </span>
                    </div>
                </div>
                <div className={cx(styles.rootBodyItem, styles.rootBodyBorderBottom)}>
                    <span className={styles.rootBodySecondary}>Teams</span>
                    <span className={styles.rootBodyPrimary}>
                        <Tooltip
                            placement={'bottom'}
                            content={badgeDetail?.sender_access_list?.teams
                                ?.map((team) => team.name)
                                ?.join(', ')}
                        >
                            <span>
                                {jointNamesFromArray(
                                    badgeDetail?.sender_access_list?.teams?.map(
                                        (team) => team.name,
                                    ),
                                ) ?? 'N/A'}
                            </span>
                        </Tooltip>
                    </span>
                </div>
            </Card>
        </Card>
    );
};

export default BadgeInformation;
