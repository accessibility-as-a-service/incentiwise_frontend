import React from 'react';
import cx from 'classnames';
import styles from './NewTopThree.module.scss';
import { LeaderBoardRes } from '@common/types/apiDataTypes';
import Image from 'next/image';
import User from '@assets//ic-user-placeholder.webp';
import medal_1 from '@images/ic-leaderboard-medal-1.webp';
import medal_2 from '@images/ic-leaderboard-medal-2.webp';
import medal_3 from '@images/ic-leaderboard-medal-3.webp';
import AvatarPlaceholder from '@components/AvatarPlaceholder/AvatarPalceholder';

interface Props {
    classNames?: string;
    userRole: string | undefined;
    handleOpenEmp: (id: string) => void;
    sortBy: string;
    medalData: LeaderBoardRes[];
}

const NewTopThree: React.FC<Props> = ({ handleOpenEmp, sortBy, medalData, userRole }) => {
    return (
        <div className={styles.rootTopMedal}>
            {medalData.map((leader, i) => (
                <div key={leader?.id}>
                    <div className={styles.rootTopMedalImage}>
                        <Image
                            src={i === 0 ? medal_1 : i === 1 ? medal_2 : medal_3}
                            alt={'medal_1'}
                        />
                        {leader?.profile_image ? (
                            <Image
                                className={styles.rootTopMedalImageImg}
                                width={62}
                                height={62}
                                src={leader?.profile_image ?? User}
                                alt={leader?.name}
                            />
                        ) : (
                            <AvatarPlaceholder
                                className={cx(
                                    styles.rootTopMedalImageImg,
                                    styles.rootTopMedalImageDiv,
                                )}
                                name={leader?.name}
                            />
                        )}
                    </div>
                    <div className={styles.rootTopMedalDetails}>
                        <span>{leader?.name}</span>
                        <span>
                            {sortBy === 'badges'
                                ? `${leader?.total_badges_received} Badges`
                                : `${leader?.total_points} Points`}{' '}
                        </span>
                    </div>
                    <div
                        className={cx(styles.medal, {
                            [styles.rootTopMedalSecond]: i === 1,
                            [styles.rootTopMedalFirst]: i === 0,
                            [styles.rootTopMedalThird]: i === 2,
                        })}
                    >
                        <div>{i === 0 ? '2' : i === 1 ? '1' : '3'}</div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default NewTopThree;
