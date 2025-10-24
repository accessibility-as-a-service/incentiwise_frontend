import React, { memo } from 'react';
import Card from '@components/Card/Card';
import cx from 'classnames';
import Star from '@assets/ic-3d-star.svg';
import styles from './RewardCard.module.scss';
import Badge from '@components/ui/Badge/Badge';
import Image from 'next/image';
import Avatar from '@components/UserAvatar/userAvatar';

interface BadgeTypesData {
    badge_photo: string;
    badge_type: string;
    id: string;
    name: string;
}

interface RewardCardProps {
    className?: string;
    theme?: { dark: string; light: string; superLite: string; extraLite: string };
    badge?: BadgeTypesData;
    points?: number;
}

const RewardCard: React.FC<RewardCardProps> = ({ badge, className, points }) => {
    return (
        <Card className={cx(styles.root, className)}>
            <div className={styles.rootLeft}>
                {/*<CurveLine color={theme?.extraLite} className={styles.rootLeftCurve} />*/}
                <div className={styles.rootLeftPoints}>
                    <Star /> <span>{points}</span>
                </div>
            </div>
            <div className={styles.rootRight}>
                {/*<CurveLine color={theme?.extraLite} className={styles.rootRightCurve} />*/}
                <div className={styles.rootRightTop}>
                    {badge && badge ? (
                        <Image
                            width={48}
                            height={48}
                            src={badge?.badge_photo ?? ''}
                            alt={badge?.name}
                        />
                    ) : (
                        <>
                            <Avatar profile_image="https://i.pinimg.com/736x/88/53/37/8853372c59eb8a0b7c4c467dbe633211.jpg" />
                            <span>Nike</span>
                        </>
                    )}
                </div>
                <div>
                    <p>{badge?.name}</p>
                </div>
                <Badge variant="featured">{badge?.badge_type}</Badge>
            </div>
        </Card>
    );
};

export default memo(RewardCard);
