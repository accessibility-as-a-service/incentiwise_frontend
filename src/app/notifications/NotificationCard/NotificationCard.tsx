import React, { useCallback, useMemo } from 'react';
import Card from '@components/Card/Card';
import styles from './NotificationCard.module.scss';
import sucess from '@assets/Notifications/ic-noti-sucess.webp';
import denger from '@assets/Notifications/ic-noti-denger.webp';
import cup from '@assets/Notifications/ic-noti-cup.webp';
import watch from '@assets/Notifications/ic-noti-watch.webp';
import rwd from '@assets/Notifications/ic-noti-reward.webp';
import Image from 'next/image';
import { Caption, Paragraph, Popover, Spinner, Subheading } from '@contentful/f36-components';
import Badge from '@components/ui/Badge/Badge';
import { NotificationData, UserDetails } from '@common/types/apiDataTypes';
import { timeAgo } from '@common/utils';
import { MoreVerticalIcon } from '@contentful/f36-icons';
import cx from 'classnames';

interface NotificationCardProps {
    notifications: NotificationData;
    handleSingleData: (id: string, name: string, notificationId: string) => void;
    loading: { circle?: boolean; dot?: Record<string, boolean> };
    popup?: boolean;
}

const NotificationCard: React.FC<NotificationCardProps> = ({
    notifications,
    handleSingleData,
    loading,
    popup,
}) => {
    const [popOver, setPopOver] = React.useState(false);

    const handlePopOverOpen = useCallback(() => {
        setPopOver((prevState) => !prevState);
    }, []);

    const icon = useMemo(() => {
        switch (notifications?.notification?.type) {
            case 'success':
                return sucess;
            case 'warning':
                return denger;
            case 'info':
                return cup;
            case 'reminder':
                return watch;
            case 'reward':
                return rwd;
            default:
                return cup;
        }
    }, [notifications?.notification?.type]);

    const Name = useCallback((receiver: UserDetails[] | UserDetails) => {
        if (Array.isArray(receiver)) {
            if (receiver.length > 1) {
                return `${receiver[0]?.name} +${receiver?.length - 1}`;
            } else {
                return `${receiver[0]?.name}`;
            }
        } else {
            return `${receiver?.name}`;
        }
    }, []);

    return (
        <Card className={cx(styles.root, { [styles.rootUnread]: !notifications?.is_read })}>
            <Image src={icon} alt="notification icon" />
            <div className={styles.rootBody}>
                <header className={styles.rootBodyHeader}>
                    <div className={styles.rootBodyHeaderLeft}>
                        {notifications?.notification?.type === 'success' && (
                            <div className={styles.rootBodyHeaderLeftDot} />
                        )}
                        <Subheading
                            marginBottom="none"
                            as="h4"
                            className={styles.rootBodyHeaderLeftTitle}
                        >
                            {!notifications?.is_read && <div className={styles.rootGreen}></div>}
                            {notifications?.notification?.type === 'appreciation'
                                ? `${notifications?.notification?.content_object?.sender?.name} appreciated ${Name(notifications?.notification?.content_object?.recipients)}`
                                : 'Reward successfully send'}
                        </Subheading>
                        {notifications?.notification?.priority === 'high' && (
                            <Badge>{notifications?.notification?.priority}</Badge>
                        )}
                    </div>
                    <div>
                        {!popup && (
                            <Popover isOpen={popOver} onClose={handlePopOverOpen}>
                                <Popover.Trigger>
                                    <span style={{ cursor: 'pointer' }} onClick={handlePopOverOpen}>
                                        {!loading?.dot?.[notifications?.id] && (
                                            <MoreVerticalIcon variant={'secondary'} />
                                        )}
                                        {loading?.dot?.[notifications?.id] && <Spinner />}
                                        {/*</Button>*/}
                                    </span>
                                </Popover.Trigger>
                                <Popover.Content className={styles.rootPopup}>
                                    {!notifications?.is_read && (
                                        <Paragraph
                                            onClick={() => {
                                                handleSingleData(
                                                    notifications?.id,
                                                    'mark_as_read',
                                                    notifications?.notification?.id,
                                                );
                                                handlePopOverOpen();
                                            }}
                                        >
                                            Mark as read
                                        </Paragraph>
                                    )}
                                    <Paragraph
                                        onClick={() => {
                                            handleSingleData(
                                                notifications?.id,
                                                'clear',
                                                notifications?.notification?.id,
                                            );
                                            handlePopOverOpen();
                                        }}
                                    >
                                        clear notification
                                    </Paragraph>
                                </Popover.Content>
                            </Popover>
                        )}
                    </div>
                </header>
                <Paragraph marginBottom="none" className={styles.rootDescription}>
                    Great news! The Badge:{' '}
                    <span>
                        {' '}
                        {
                            notifications?.notification?.content_object?.appreciation_reward?.badge
                                ?.name
                        }
                    </span>{' '}
                    has been sent by
                    <span> {notifications?.notification?.content_object?.sender?.name} </span>
                    to{' '}
                    <span> {Name(notifications?.notification?.content_object?.recipients)}. </span>
                </Paragraph>
                <Caption className={styles.rootBodyTime}>
                    {timeAgo(notifications?.notification?.created_at)}
                </Caption>
                {/*{action.link && <Button className={styles.rootBtn}>{action.label}</Button>}*/}
            </div>
        </Card>
    );
};

export default NotificationCard;
