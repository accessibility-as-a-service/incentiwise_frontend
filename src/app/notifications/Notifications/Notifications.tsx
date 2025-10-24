import React, { useCallback, useEffect, useRef, useState } from 'react';
import styles from './Notifications.module.scss';
import { Button, Select, Spinner, Subheading } from '@contentful/f36-components';
import NotificationCard from '../NotificationCard/NotificationCard';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints, NOTIFICATION_TYPE } from '@common/enum';
import { ApiResponse, NotificationData } from '@common/types/apiDataTypes';
import Loader from '@components/Loader/Loader';
import Notification from '@components/Notification';
import EmptyTransaction from '@components/EmptyTransaction/EmptyTransaction';
import useInfinityScrolling from '@hooks/infiniteScrolling';
import miscStore from '@store/miscStore';
import { CheckCircleIcon, ExternalLinkIcon } from '@contentful/f36-icons';
import { useRouter } from 'next/navigation';

interface NotificationsProps {
    popup?: boolean;
    activeSection?: string;
    handlePopOverOpen?: (pop: string) => void;
}

const Notifications: React.FC<NotificationsProps> = ({
    popup,
    activeSection,
    handlePopOverOpen,
}) => {
    const router = useRouter();

    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const fetchNext = miscStore((state) => state.fetchNext);
    const setFetchNext = miscStore((state) => state.setFetchNext);
    const userNotification = miscStore((state) => state.userNotification);
    useInfinityScrolling({ scrollContainerRef, fetchNext, setFetchNext });

    const [clearAll, setClearAll] = useState(false);
    const [priority, setPriority] = useState('');
    const [nextLoading, setNextLoading] = React.useState(false);

    const [loading, setLoading] = useState<{ circle?: boolean; dot?: Record<string, boolean> }>({
        circle: false,
        dot: {},
    });

    const [read_unread, setRead_unread] = useState('');
    const [notificationType, setNotificationType] = useState('');
    const [empty, setEmpty] = useState(false);

    const notificationTypeKeys = Object.keys(
        NOTIFICATION_TYPE,
    ) as (keyof typeof NOTIFICATION_TYPE)[];

    const [notifications, notiLoading, error, setNotifications, reFetch] = useApi<
        ApiResponse<NotificationData>
    >({
        url: EndPoints.NOTIFICATIONS,
        requestConfig: {
            params: {
                is_read: popup && false,
                priority: activeSection,
            },
        },
    });

    const apiCallFunction = useCallback(
        async (
            method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | undefined,
            options?: {
                priority?: string;
                value?: string;
                id?: string;
                is_read?: string;
                name?: string;
                type?: string;
                allMarkAsRead?: string;
                clearAll?: string;
                page?: number;
                notificationId?: string;
            },
        ) => {
            const params: Record<string, unknown> = {};
            params.is_read = options?.is_read ?? read_unread;
            params.type = options?.type ?? notificationType;
            params.priority = options?.priority ?? priority;
            if (options?.id) params.id = options?.id;
            // if (options?.name) params.name = options?.name;
            if (options?.allMarkAsRead) params.allMarkAsRead = options?.allMarkAsRead;
            if (options?.clearAll) params.clearAll = options?.clearAll;
            let pageNo;
            if (method === 'GET') {
                pageNo = options?.page;
                if (!options?.page) {
                    // if (!searchValue && !filterValue) {
                    const pageParam = notifications?.next?.split('page=')[1];
                    const pp = pageParam?.split('&')[0];
                    pageNo = Number(pp);
                    if (!pageNo) return;
                    setNextLoading(true);
                }
            }
            // if (loading || !notifications?.next || !Number.isInteger(page)) return;
            // }
            params.page = pageNo;
            // if (options?.notificationId) {
            //     params.id = options?.notificationId;
            // }
            const [res, err] = await makeApiRequest<ApiResponse<NotificationData>>({
                url: EndPoints.NOTIFICATIONS,
                method: method,
                requestConfig: {
                    params: {
                        ...params,
                        notificationId: !params?.id ? options?.notificationId : '',
                    },
                },
            });

            if (res) {
                if (!pageNo || pageNo === 1) {
                    if (options?.priority) {
                        setNotifications(res);
                    } else if (options?.allMarkAsRead) {
                        reFetch();
                        Notification.success('All notifications marked as read');
                    } else if (options?.clearAll) {
                        setEmpty(true);
                        setNotifications((prv) => ({
                            count: 0,
                            next: '',
                            previous: '',
                            results: [],
                        }));
                        Notification.success('All notifications are cleared');
                    } else if (options?.id || options?.notificationId) {
                        setNotifications((prv) => {
                            if (!prv) return prv;

                            let newNotification;
                            if (options?.name === 'mark_as_read' || options?.name === 'clear') {
                                if (read_unread || options?.name === 'clear') {
                                    newNotification =
                                        prv?.results.filter((noti) => noti.id !== options.id) ?? [];
                                } else {
                                    newNotification = prv?.results.map((noti) =>
                                        noti.id === options.id
                                            ? {
                                                  ...noti,
                                                  is_read: true,
                                              }
                                            : noti,
                                    );
                                }
                                return {
                                    ...prv,
                                    results: newNotification,
                                };
                            }
                        });
                    } else {
                        setNotifications(res);
                    }
                } else {
                    setNotifications((prv) => {
                        if (!prv) return prv;
                        return {
                            ...prv,
                            ...res,
                            results: [...prv?.results, ...res?.results],
                        };
                    });
                }
            } else if (!err) {
                if (options?.id || options?.notificationId) {
                    setNotifications((prv) => {
                        if (!prv) return prv;
                        const newNotification =
                            prv?.results.filter((noti) => noti.id !== options.id) ?? [];
                        return {
                            ...prv,
                            results: newNotification,
                        };
                    });
                } else {
                    reFetch();
                    Notification.success('All notifications are cleared');
                }
            } else {
                Notification.error('internal sever error ');
            }

            setLoading({ circle: false, dot: params?.id ? { [params?.id as string]: false } : {} });
            setFetchNext(false);
            setClearAll(false);
            setNextLoading(false);
        },
        [
            notificationType,
            notifications?.next,
            priority,
            reFetch,
            read_unread,
            setFetchNext,
            setNotifications,
        ],
    );

    const handleSelectPriority = useCallback(
        async (events: React.ChangeEvent<HTMLSelectElement>) => {
            setLoading({ circle: true });
            const value = events?.target?.value;
            const name = events?.target?.name;

            if (!value) {
                if (name === 'type') setRead_unread(value);
                reFetch();
                return;
            }
            if (name === 'priority') {
                setPriority(value);
                void apiCallFunction('GET', { priority: value, page: 1 });
            } else if (name === 'type') {
                setRead_unread(value);
                void apiCallFunction('GET', { is_read: value, page: 1 });
            } else {
                setNotificationType(value);
                void apiCallFunction('GET', { type: value, page: 1 });
            }
        },
        [apiCallFunction, reFetch],
    );

    const handleClearAll = useCallback(() => {
        setClearAll(true);
        void apiCallFunction('DELETE', { value: 'true', clearAll: 'clearAll' });
    }, [apiCallFunction]);

    const handleAllMarkAsRead = useCallback(() => {
        void apiCallFunction('POST', { value: 'true', allMarkAsRead: 'allMarkAsRead' });
    }, [apiCallFunction]);

    const handleExpand = useCallback(() => {
        if (handlePopOverOpen) handlePopOverOpen('');
        router.push(EndPoints.NOTIFICATIONS);
    }, [handlePopOverOpen, router]);

    const handleSingleData = useCallback(
        (id: string, name: string, notificationId = '') => {
            setLoading({ dot: { [id]: true } });
            const method = name === 'mark_as_read' ? 'POST' : 'DELETE';
            void apiCallFunction(method, { id: id, name: name, notificationId });
        },
        [apiCallFunction],
    );

    useEffect(() => {
        if (popup) {
            setRead_unread('false');
        }
        setLoading({ circle: notiLoading });
        if (fetchNext) {
            void apiCallFunction('GET');
        }
    }, [notiLoading, fetchNext]);

    // useEffect(() => {
    //     if (activeSection) {
    //         console.log('api call priority mode ');
    //         setLoading({ circle: true });
    //         void apiCallFunction('GET', { priority: activeSection, page: 1 });
    //     } else {
    //         console.log('api call priority mode refetch');
    //         setRead_unread('');
    //         reFetch();
    //     }
    // }, [activeSection]);

    useEffect(() => {
        if (userNotification) {
            setEmpty(false);
            setNotifications((prv) => {
                if (!prv)
                    return {
                        count: 1,
                        next: '',
                        previous: '',
                        results: [
                            {
                                created_at: userNotification.created_at,
                                id: '',
                                is_read: false,
                                notification: userNotification,
                            },
                        ],
                    };
                return {
                    ...prv,
                    count: prv?.count + 1,
                    results: [
                        {
                            created_at: userNotification.created_at,
                            id: '',
                            is_read: false,
                            notification: userNotification,
                        },
                        ...prv?.results,
                    ],
                };

                // return {
                //     ...prv,
                //     count: prv?.count + 1,
                //     results: [userNotification, ...(prv?.results ?? [])],
                // };
            });
        }
    }, [setNotifications, userNotification]);

    return (
        <div ref={scrollContainerRef} className={styles.root}>
            {popup && (
                <div className={styles.rootButton}>
                    <div onClick={handleAllMarkAsRead}>
                        <CheckCircleIcon /> <span>Mark all as read</span>
                    </div>
                    <div onClick={handleExpand}>
                        <ExternalLinkIcon /> Expand
                    </div>
                </div>
            )}
            {!popup && (
                <header className={styles.rootHeader}>
                    <Subheading marginBottom="none" as="h2" className={styles.rootHeaderTitle}>
                        All Notifications
                    </Subheading>
                    <div className={styles.rootHeaderFilters}>
                        {!popup && (
                            <div>
                                <Button
                                    name={'markAllRead'}
                                    onClick={handleAllMarkAsRead}
                                    variant={'secondary'}
                                >
                                    Mark all as read
                                </Button>
                            </div>
                        )}

                        <div>
                            <Button name={'clear'} onClick={handleClearAll} variant={'secondary'}>
                                Clear All
                            </Button>
                        </div>
                        {/*{popup ? (*/}
                        {/*    <Select name={'priority'} onChange={handleSelectPriority}>*/}
                        {/*        <Select.Option id={''} value="">*/}
                        {/*            All Notifications*/}
                        {/*        </Select.Option>*/}
                        {/*        <Select.Option id={'high'} value="high">*/}
                        {/*            High Priority*/}
                        {/*        </Select.Option>*/}
                        {/*    </Select>*/}
                        {/*) : (*/}
                        {/*    <>*/}
                        <Select
                            value={read_unread}
                            name={'type'}
                            id={'is_read'}
                            onChange={handleSelectPriority}
                        >
                            <Select.Option id={''} value="">
                                Select Type
                            </Select.Option>
                            <Select.Option id={'is_read'} value="true">
                                Read
                            </Select.Option>
                            <Select.Option id={'is_un_read'} value="false">
                                Un-Read
                            </Select.Option>
                        </Select>
                        <Select name="notification_type" onChange={handleSelectPriority}>
                            {notificationTypeKeys.map((noti, idx) => {
                                return (
                                    <Select.Option value={NOTIFICATION_TYPE[noti]} key={idx}>
                                        {noti}
                                    </Select.Option>
                                );
                            })}
                        </Select>
                        {/*    </>*/}
                        {/*)}*/}
                    </div>
                </header>
            )}

            <div className={styles.rootBody}>
                {loading?.circle && (
                    <div className={styles.rootLoading}>
                        <Loader />
                    </div>
                )}
                {((!loading?.circle && notifications?.results?.length === 0) || empty) && (
                    <div className={styles.rootEmpty}>
                        <EmptyTransaction
                            text1="You have no notifications at the moment."
                            text2=" "
                        />
                    </div>
                )}
                {!loading?.circle &&
                    notifications?.results?.map((notification, index) => (
                        <NotificationCard
                            handleSingleData={handleSingleData}
                            key={index}
                            notifications={notification}
                            loading={loading}
                            popup={popup}
                        />
                    ))}
                {nextLoading && (
                    <div className={styles.rootBodyLoading}>
                        <Spinner variant="primary" size={'large'} />
                    </div>
                )}
            </div>
        </div>
    );
};

export default Notifications;
