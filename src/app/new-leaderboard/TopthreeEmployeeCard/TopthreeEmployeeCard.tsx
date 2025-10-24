'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { LeaderBoardRes, TempEmployeeBadgeOverview } from '@common/types/apiDataTypes';
import styles from './TopthreeEmployeeCard.module.scss';
import Image from 'next/image';
import Card from '@components/Card/Card';
import UserName from '@components/UserName/UserName';
import { EndPoints } from '@common/enum';
import { makeApiRequest } from '@hooks/makeApiRequest';
import RankOne from '@assets/rankOne.webp';
import AvatarPalceholder from '@components/AvatarPlaceholder/AvatarPalceholder';
// import RankTwo from '@assets/rankTwo.png.png';
// import RankThree from '@assets/rankThree.png.png';

interface Props {
    employee: LeaderBoardRes | undefined;
}

const TopThreeEmployeeCard: React.FC<Props> = ({ employee }) => {
    const [badgeRes, setBadgeRes] = useState<TempEmployeeBadgeOverview>();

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
            <div className={styles.rootTop}>
                <div className={styles.rootTopImage}>
                    {employee?.profile_image ? (
                        <Image
                            src={employee?.profile_image}
                            alt={employee?.name ?? ''}
                            width={100}
                            height={100}
                        />
                    ) : (
                        <AvatarPalceholder
                            className={styles.rootTopImageAvatar}
                            name={employee?.name ?? ''}
                        />
                    )}
                </div>
                <div className={styles.rootTopDetails}>
                    <span>{employee?.name}</span>
                    <span>
                        <Image height={30} width={150} src={RankOne} alt={'rank'} />
                    </span>
                    <span>{employee?.total_badges_received} Badges</span>
                </div>
            </div>
            <div className={styles.rootBio}>
                <p>
                    {`${employee?.name} is an integral part of the wTVision India team. While we may not have a detailed bio available at the moment, we want to take this opportunity to acknowledge and appreciate ${employee?.name}'s valuable contributions. Their dedication and efforts play a crucial role in helping us deliver innovative and reliable broadcasting solutions. We thank ${employee?.name} for being a part of our journey and look forward to many more milestones together.`}
                </p>
            </div>
            <div className={styles.rootAchivment}>
                <span>Achievements</span>
                <div className={styles.rootAchivmentBadges}>
                    {badgeRes?.badges?.badges?.map((badge) => (
                        <>
                            <Card>
                                <UserName
                                    name={badge?.name}
                                    id={badge?.id}
                                    image={badge?.badge_photo}
                                    isImage={true}
                                    email={`${badge?.count} Times`}
                                />
                            </Card>
                        </>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default TopThreeEmployeeCard;
