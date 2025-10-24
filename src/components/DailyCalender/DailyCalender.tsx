'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import styles from './DailyCalender.module.scss';
import Birthday from '@assets/ic-cake.svg';
import Poper from '@assets/ic-party-poper.svg';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import { ArrowForwardIcon, CalendarIcon, ClockIcon } from '@contentful/f36-icons';
import { Modal } from '@contentful/f36-components';
import { ApiResponse, EventUserProfile } from '@common/types/apiDataTypes';
import Image from 'next/image';
import User from '@assets/ic-user-placeholder.webp';
import Notification from '@components/Notification';
import { getErrorMessage } from '@common/utils';
import Loader from '@components/Loader/Loader';
import AvatarPalceholder from '@components/AvatarPlaceholder/AvatarPalceholder';
import GiftIcon from '@assets/ic-gift-blue.svg';
import cx from 'classnames';
import { Cake, ChevronRight, PartyPopper } from 'lucide-react';
import useStore from '@store/stores';
import useInfinityScrolling from '@hooks/infiniteScrolling';
import EmptyTransaction from '@components/EmptyTransaction/EmptyTransaction';
import People from '@assets/ic-no-peoples.webp';
interface Props {
    birthday_count: number;
    work_anniversaries_count: number;
}

const DailyCalender = ({ birthday_count, work_anniversaries_count }: Props) => {
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const fetchNext = useStore((state) => state.fetchNext);
    const setFetchNext = useStore((state) => state.setFetchNext);
    const [popup, setPopup] = useState<'birthdays' | 'work_anniversary' | ''>('');
    const [data, setData] = useState<{
        birthdays: ApiResponse<EventUserProfile> | undefined;
        work_anniversary: ApiResponse<EventUserProfile> | undefined;
    }>();
    const [loading, setLoading] = useState(false);

    useInfinityScrolling({ scrollContainerRef, fetchNext, setFetchNext });

    const date = new Date();
    const currMonth = date.toLocaleString('default', { month: 'short' });

    const fetchEvents = useCallback(
        async (value: string, nextPage = false) => {
            let params;
            let page = 1;
            if (data?.[value as keyof typeof data]?.next) {
                page = Number(data?.[value as keyof typeof data]?.next?.split('page=')[1]);
            }
            if (value === 'birthdays' && !nextPage) {
                if ((data?.birthdays?.results?.length ?? 0) > 0) return;
                params = { isBirthday: true };
            } else if (!nextPage) {
                if ((data?.work_anniversary?.results?.length ?? 0) > 0) return;
            }
            setLoading(true);
            const [res, err] = await makeApiRequest<ApiResponse<EventUserProfile>>({
                url: EndPoints.FEED_EVENTS,
                requestConfig: { params: { ...params, page: page } },
            });
            if (res) {
                if (value === 'birthdays') {
                    if (page > 1) {
                        setData((prv) => ({
                            work_anniversary: prv?.work_anniversary ?? undefined,
                            birthdays: {
                                ...res,
                                results: [...(prv?.birthdays?.results ?? []), ...res.results],
                            },
                        }));
                    } else {
                        setData((prv) => ({
                            work_anniversary: prv?.work_anniversary ?? undefined,
                            birthdays: res,
                        }));
                    }
                } else {
                    if (page > 1) {
                        setData((prv) => ({
                            birthdays: prv?.birthdays ?? undefined,
                            work_anniversary: {
                                ...res,
                                results: [
                                    ...(prv?.work_anniversary?.results ?? []),
                                    ...res.results,
                                ],
                            },
                        }));
                    } else {
                        setData((prv) => ({
                            birthdays: prv?.birthdays ?? undefined,
                            work_anniversary: res,
                        }));
                    }
                }
            } else {
                Notification.error((getErrorMessage(err) as string) ?? 'Internal server error');
            }
            setLoading(false);
            setFetchNext(false);
        },
        [data],
    );

    const handleOpenPopup = useCallback(
        (value: 'birthdays' | 'work_anniversary') => {
            setPopup(value);
            void fetchEvents(value);
        },
        [fetchEvents],
    );

    const upcomingEvents = useMemo(() => {
        if (!popup || !data?.[popup]?.results) return [];

        const today = new Date().getDate();
        const results = data[popup]?.results;
        return results ? results.filter((r) => Number(r.date) !== today) : [];
    }, [popup, data]);

    const todayEvents = useMemo(() => {
        if (!popup || !data?.[popup]?.results) return [];

        const today = new Date().getDate();
        const results = data[popup]?.results;
        return results ? results.filter((r) => Number(r.date) === today) : [];
    }, [popup, data]);

    const getYearsOfWork = (dateJoined: string) => {
        const joinDate = new Date(dateJoined);
        const today = new Date();
        return today.getFullYear() - joinDate.getFullYear();
    };

    useEffect(() => {
        if (fetchNext) {
            void fetchEvents(popup);
        }
    }, [fetchNext]);

    return (
        <div className={styles.root}>
            <header className={styles.rootHeader}>
                <div className={styles.rootHeaderContent}>
                    <div className={styles.rootHeaderContentTitleSection}>
                        <div className={styles.rootHeaderContentTitleSectionIcon}>
                            <CalendarIcon size="medium" />
                        </div>
                        <span className={styles.rootHeaderContentTitleSectionTitle}>
                            Events & Celebrations
                        </span>
                    </div>
                </div>
            </header>

            <div className={styles.rootBody}>
                <div className={styles.rootBodyEvent} onClick={() => handleOpenPopup('birthdays')}>
                    <div className={styles.rootBodyEventContent}>
                        <div className={styles.rootBodyEventIcon}>
                            <Birthday />
                        </div>
                        <div className={styles.rootBodyEventDetails}>
                            <div className={styles.rootBodyEventCount}>{birthday_count ?? 0}</div>
                            <span className={styles.rootBodyEventText}>
                                {(birthday_count ?? 0) > 1 ? 'Birthdays' : 'Birthday'} this month
                            </span>
                        </div>
                    </div>
                    <div className={styles.rootBodyEventArrow}>
                        <ChevronRight size={16} />
                    </div>
                </div>

                <div
                    className={styles.rootBodyEvent}
                    onClick={() => handleOpenPopup('work_anniversary')}
                >
                    <div className={styles.rootBodyEventContent}>
                        <div className={styles.rootBodyEventIcon}>
                            <Poper />
                        </div>
                        <div className={styles.rootBodyEventDetails}>
                            <div className={styles.rootBodyEventCount}>
                                {work_anniversaries_count ?? 0}
                            </div>
                            <span className={styles.rootBodyEventText}>
                                Work{' '}
                                {(work_anniversaries_count ?? 0) > 1
                                    ? 'Anniversaries'
                                    : 'Anniversary'}{' '}
                                this month
                            </span>
                        </div>
                    </div>
                    <div className={styles.rootBodyEventArrow}>
                        <ChevronRight size={16} />
                    </div>
                </div>
            </div>

            {/* Modal */}
            <Modal
                // title={
                //     popup === 'birthdays' ? (
                //         <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Cake /> Birthdays</span>
                //     ) : (
                //         <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><PartyPopper /> Work Anniversaries</span>
                //     )
                // }
                title={popup === 'birthdays' ? 'Birthdays' : 'Work Anniversaries'}
                size={800}
                isShown={!!popup}
                onClose={() => setPopup('')}
            >
                <div className={styles.rootModalContainer} ref={scrollContainerRef}>
                    {popup !== '' && (data?.[popup]?.results?.length ?? 0) <= 0 && !loading && (
                        <EmptyTransaction
                            img={People}
                            text1={'Looks quiet this month no event yet.'}
                            text2={'When there are, you’ll see them here to celebrate together.'}
                        />
                    )}

                    {todayEvents?.length > 0 && (
                        <>
                            <span className={cx(styles.rootHead, styles.rootHeadToday)}>
                                <span className={styles.rootHeadTodayBall}></span>

                                {popup === 'birthdays'
                                    ? todayEvents?.length > 1
                                        ? 'Birthdays'
                                        : 'Birthday'
                                    : todayEvents?.length > 1
                                      ? 'Work Anniversary'
                                      : 'Work Anniversaries'}
                                {' today'}
                                <span
                                    className={cx(styles.rootHeadCount, styles.rootHeadTodayCount)}
                                >
                                    {todayEvents?.length}
                                </span>
                            </span>
                            <div className={styles.rootModal}>
                                {popup &&
                                    todayEvents?.map((el) => (
                                        <div
                                            className={cx(styles.rootPopup, styles.rootPopupToday)}
                                            key={el?.id}
                                        >
                                            <div className={styles.rootPopupDesc}>
                                                <div className={styles.rootPopupLeft}>
                                                    {el?.profile_image ? (
                                                        <Image
                                                            src={el?.profile_image ?? User}
                                                            alt={el?.name}
                                                            width={50}
                                                            height={50}
                                                        />
                                                    ) : (
                                                        <AvatarPalceholder name={el?.name} />
                                                    )}
                                                </div>
                                                <div className={styles.rootPopupRight}>
                                                    <span className={styles.rootPopupRightName}>
                                                        {el?.name}
                                                    </span>
                                                    <span className={styles.rootPopupRightJob}>
                                                        {el?.job_title ?? 'Software developer'}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className={styles.rootPopupEnd}>
                                                <span className={styles.rootPopupRightDate}>
                                                    <span>
                                                        <CalendarIcon
                                                            size={'tiny'}
                                                            variant={'muted'}
                                                        />
                                                        {new Date(
                                                            `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(el.date).padStart(2, '0')}`,
                                                        ).toLocaleDateString('en-US', {
                                                            weekday: 'long',
                                                        })}
                                                        , {el?.date} {currMonth}{' '}
                                                        {popup != 'birthdays' &&
                                                            `(${getYearsOfWork(el?.date_joined)}
                                            ${
                                                getYearsOfWork(el?.date_joined) > 1
                                                    ? 'years'
                                                    : 'year'
                                            })  `}
                                                    </span>
                                                    <span className={styles.rootPopupRightDateSvg}>
                                                        <GiftIcon />
                                                    </span>
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                            </div>
                            <div className={styles.rootHr}></div>
                        </>
                    )}
                    {upcomingEvents?.length > 0 && (
                        <>
                            <span className={styles.rootHead}>
                                <ClockIcon variant={'muted'} />
                                Upcoming{' '}
                                {popup === 'birthdays'
                                    ? upcomingEvents?.length > 1
                                        ? 'Birthdays'
                                        : 'Birthday'
                                    : upcomingEvents?.length > 1
                                      ? 'Work Anniversaries'
                                      : 'Work Anniversary'}{' '}
                                this month
                                <span className={styles.rootHeadCount}>
                                    {upcomingEvents?.length}
                                </span>
                            </span>
                            <div className={cx(styles.rootModal, styles.rootModalUpcoming)}>
                                {popup &&
                                    upcomingEvents?.map((el) => (
                                        <div className={styles.rootPopup} key={el?.id}>
                                            <div className={styles.rootPopupDesc}>
                                                <div className={styles.rootPopupLeft}>
                                                    {el?.profile_image ? (
                                                        <Image
                                                            src={el?.profile_image ?? User}
                                                            alt={el?.name}
                                                            width={50}
                                                            height={50}
                                                        />
                                                    ) : (
                                                        <AvatarPalceholder name={el?.name} />
                                                    )}
                                                </div>
                                                <div className={styles.rootPopupRight}>
                                                    <span className={styles.rootPopupRightName}>
                                                        {el?.name}
                                                    </span>
                                                    <span className={styles.rootPopupRightJob}>
                                                        {el?.job_title ?? 'Software developer'}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className={styles.rootPopupEnd}>
                                                <span className={styles.rootPopupRightDate}>
                                                    <span>
                                                        <CalendarIcon
                                                            size={'tiny'}
                                                            variant={'muted'}
                                                        />
                                                        {new Date(
                                                            `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(el.date).padStart(2, '0')}`,
                                                        ).toLocaleDateString('en-US', {
                                                            weekday: 'long',
                                                        })}
                                                        , {el?.date} {currMonth}{' '}
                                                        {popup != 'birthdays' &&
                                                            `(${getYearsOfWork(el?.date_joined)}
                                            ${
                                                getYearsOfWork(el?.date_joined) > 1
                                                    ? 'years'
                                                    : 'year'
                                            })  `}
                                                    </span>
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        </>
                    )}
                    {loading && (
                        <div className={styles.rootLoading}>
                            <Loader />
                        </div>
                    )}
                </div>
            </Modal>
        </div>
    );
};

export default DailyCalender;
