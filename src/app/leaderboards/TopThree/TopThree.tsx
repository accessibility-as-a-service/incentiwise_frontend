import React from 'react';
import cx from 'classnames';
import styles from '../leaderboards.module.scss';
import Image from 'next/image';
import User from '@assets/ic-user-placeholder.webp';
import { UserRoles } from '@common/enum';
import { LeaderBoardRes } from '@common/types/apiDataTypes';
import medal_1 from '@images/ic-leaderboard-medal-1.webp';
import medal_2 from '@images/ic-leaderboard-medal-2.webp';
import medal_3 from '@images/ic-leaderboard-medal-3.webp';

interface Props {
    classNames?: string;
    userRole: string | undefined;
    handleOpenEmp: (id: string) => void;
    sortBy: string;
    medalData: LeaderBoardRes[];
}

const TopThree: React.FC<Props> = ({ handleOpenEmp, sortBy, medalData, userRole }) => {
    return (
        <div className={styles.rootTopMedal}>
            {medalData.map((leader, i) => (
                <div
                    key={leader.id}
                    className={cx(styles.medal, {
                        [styles.rootTopMedalSecond]: i === 1,
                        [styles.rootTopMedalFirst]: i === 0,
                        [styles.rootTopMedalThird]: i === 2,
                    })}
                >
                    <div className={styles.medalImage}>
                        <Image
                            src={i === 0 ? medal_1 : i === 1 ? medal_2 : medal_3}
                            alt={'medal_1'}
                        />
                        <div className={styles.medalImageUser}>
                            {/*<UserAvatar profile_image={leader?.profile_image} />*/}
                            <Image
                                alt={'profile'}
                                width={62}
                                height={62}
                                src={leader?.profile_image ?? User.src}
                            />
                        </div>
                    </div>
                    <div className={styles.medalBody}>
                        {/*<span className={styles.medalBodyPosition}>0{index}</span>*/}
                        <div className={styles.medalBodyPositionProfile}>
                            <h6
                                style={{
                                    cursor: userRole === UserRoles.ADMIN ? 'pointer' : 'text',
                                }}
                                onClick={() => handleOpenEmp(leader?.id)}
                                title={leader.name}
                            >
                                {leader.name}
                            </h6>
                        </div>
                        <span>
                            {sortBy === 'points'
                                ? leader?.total_points
                                : leader?.total_badges_received}{' '}
                            {sortBy === 'points' ? 'Points' : 'Badges'}
                        </span>
                        <div className={styles.medalBodyBottom}>
                            {/*<span>Position</span>*/}
                            {/*<PercentageChange*/}
                            {/*    value={parseInt(leader?.position)}*/}
                            {/*    up={parseInt(leader?.position) >= 0}*/}
                            {/*    percentageIcon={false}*/}
                            {/*/>*/}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default TopThree;
