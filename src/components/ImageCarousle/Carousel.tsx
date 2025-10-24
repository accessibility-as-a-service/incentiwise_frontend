'use client';

import cx from 'classnames';
import { memo, useEffect, useState } from 'react';
import styles from './Carousel.module.scss';
import { Banner, LeaderBoardRes } from '@common/types/apiDataTypes';
import Card from '@components/Card/Card';
import UserName from '@components/UserName/UserName';
import User from '/public/assets/ic-user-placeholder.webp';
import RankOne from '@assets/rankOne.webp';
import Image from 'next/image';
import RankTwo from '@assets/rankTwo.webp';
import RankThree from '@assets/rankThree.webp';
import AvatarPalceholder from '@components/AvatarPlaceholder/AvatarPalceholder';

interface CarouselProps {
    slides?: Banner[];
    interval?: number;
    isDisableBtn?: boolean;
    employee?: LeaderBoardRes[];
}

const Carousel = ({ slides, interval = 3000, isDisableBtn = true, employee }: CarouselProps) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    // const [badgeRes, setBadgeRes] = useState<TempEmployeeBadgeOverview[]>();

    const handleDotClick = (index: number) => {
        setCurrentIndex(index);
    };

    // const fetchBadge = useCallback(async (emp: LeaderBoardRes) => {
    //     const [badge] = await makeApiRequest<TempEmployeeBadgeOverview>({
    //         url: EndPoints.EMPLOYEE_BADGE_OVERVIEW,
    //         requestConfig: { params: { id: emp?.id } },
    //     });
    //     if (badge) {
    //         setBadgeRes((prv) => {
    //             if (!prv) return [badge];
    //             return [...prv, badge];
    //         });
    //     }
    // }, []);

    useEffect(() => {
        const timer = setInterval(() => {
            if (currentIndex === (slides?.length ?? 0) - 1) {
                setCurrentIndex(0);
            } else if (currentIndex === (employee?.length ?? 0) - 1) {
                setCurrentIndex(0);
            } else {
                setCurrentIndex(currentIndex + 1);
            }
        }, interval);

        return () => {
            clearInterval(timer);
        };
    }, [currentIndex, slides, interval, employee?.length]);

    // useEffect(() => {
    //     if (employee) {
    //         employee.map((emp) => {
    //             void fetchBadge(emp);
    //         });
    //     }
    // }, [employee, fetchBadge]);

    return (
        <div className={styles.root}>
            <div className={styles.rootInner}>
                {slides?.map((slide, index) => (
                    <div
                        key={index}
                        className={cx(
                            styles.rootInnerSlide,
                            index === currentIndex ? styles.rootInnerSlideActive : '',
                        )}
                        style={{
                            backgroundImage: `url(${slide.image})`,
                            borderRadius: '10px',
                            objectFit: 'contain',
                        }}
                    >
                        <div className={styles.rootInnerSlideContent}>
                            <h2>{slide.text}</h2>
                        </div>
                    </div>
                ))}

                {employee?.map((emp, idx) => (
                    <>
                        <div
                            className={cx(
                                styles.rootInnerEmp,
                                idx === currentIndex ? styles.rootInnerEmpActive : '',
                            )}
                        >
                            <div className={styles.rootInnerEmpTop}>
                                <div className={styles.rootInnerEmpTopImage}>
                                    {emp?.profile_image ? (
                                        <Image
                                            src={emp?.profile_image ?? User}
                                            alt={emp?.name ?? ''}
                                            width={100}
                                            height={100}
                                        />
                                    ) : (
                                        <AvatarPalceholder
                                            // className={styles.rootInnerEmpTopImageAvatar}
                                            name={emp?.name ?? ''}
                                        />
                                    )}
                                </div>
                                <div className={styles.rootInnerEmpTopDetails}>
                                    <span>{emp?.name}</span>
                                    <span>
                                        <Image
                                            height={30}
                                            width={150}
                                            src={
                                                idx === 0
                                                    ? RankOne
                                                    : idx === 1
                                                      ? RankTwo
                                                      : RankThree
                                            }
                                            alt={'rank'}
                                        />
                                    </span>
                                    <span>{emp?.total_badges_received} Badges</span>
                                </div>
                            </div>
                            <div className={styles.rootInnerEmpBio}>
                                <p>
                                    {`${emp?.name} is an integral part of the wTVision India team. While we may not have a detailed bio available at the moment, we want to take this opportunity to acknowledge and appreciate ${emp?.name}'s valuable contributions. Their dedication and efforts play a crucial role in helping us deliver innovative and reliable broadcasting solutions. We thank ${emp?.name} for being a part of our journey and look forward to many more milestones together.`}
                                </p>
                            </div>
                            <div className={styles.rootInnerEmpAchivment}>
                                <span>Achievements</span>
                                <div className={styles.rootInnerEmpAchivmentBadges}>
                                    {emp?.badges?.map((badge) => (
                                        <>
                                            <Card>
                                                <UserName
                                                    isOpenProfile={false}
                                                    name={badge?.name}
                                                    id={badge?.name}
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
                    </>
                ))}
            </div>
            {!isDisableBtn && (
                <>
                    <div className={styles.rootDots}>
                        {slides?.map((_, index) => (
                            <div
                                key={index}
                                className={cx(
                                    styles.rootDotsDot,
                                    index === currentIndex ? styles.rootDotsActive : '',
                                )}
                                onClick={() => handleDotClick(index)}
                            />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

export default memo(Carousel);
