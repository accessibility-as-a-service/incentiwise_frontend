import React, { useState } from 'react';
import styles from './NotificationCard.module.scss';
import { NotificationData } from '@common/types/apiDataTypes';
import Image from 'next/image';
import User from '@assets/ic-user-placeholder.webp';
import { Modal } from '@contentful/f36-components';
import cx from 'classnames';
import AvatarPlaceholder from '@components/AvatarPlaceholder/AvatarPalceholder';

interface Props {
    item: NotificationData;
    index?: number;
}

const NotificationCard: React.FC<Props> = ({ item, index }) => {
    const [popup, setPopup] = useState<null | string>(null);

    return (
        <div className={cx(styles.root, { [styles.rootFirst]: index === 0 })}>
            <div
                onClick={() =>
                    setPopup(item.notification?.content_object?.sender?.profile_image ?? User)
                }
                className={styles.rootSender}
            >
                {item.notification?.content_object?.sender?.profile_image ? (
                    <Image
                        width={50}
                        height={50}
                        src={item.notification?.content_object?.sender?.profile_image ?? User}
                        alt={item.notification?.content_object?.sender?.name}
                    />
                ) : (
                    <AvatarPlaceholder
                        className={styles.rootSenderAvatar}
                        name={item.notification?.content_object?.sender?.name}
                    />
                )}
            </div>
            <div>
                <span>{item.notification?.content_object?.appreciation_reward?.badge?.name}</span>
            </div>
            <div
                onClick={() =>
                    setPopup(
                        Array.isArray(item.notification?.content_object?.recipients)
                            ? (item.notification?.content_object?.recipients?.[0]?.profile_image ??
                                  User)
                            : item.notification?.content_object?.recipients?.profile_image,
                    )
                }
                className={styles.rootReceiver}
            >
                {(
                    Array.isArray(item.notification?.content_object?.recipients)
                        ? item.notification?.content_object?.recipients?.[0]?.profile_image
                        : item.notification?.content_object?.recipients?.profile_image
                ) ? (
                    <Image
                        width={50}
                        height={50}
                        src={
                            Array.isArray(item.notification?.content_object?.recipients)
                                ? (item.notification?.content_object?.recipients?.[0]
                                      ?.profile_image ?? User)
                                : (item.notification?.content_object?.recipients?.profile_image ??
                                  User)
                        }
                        alt={
                            Array.isArray(item.notification?.content_object?.recipients)
                                ? item.notification?.content_object?.recipients?.[0]?.name
                                : item.notification?.content_object?.recipients?.name
                        }
                    />
                ) : (
                    <AvatarPlaceholder
                        className={styles.rootReceiverAvatar}
                        name={
                            Array.isArray(item.notification?.content_object?.recipients)
                                ? item.notification?.content_object?.recipients?.[0]?.name
                                : item.notification?.content_object?.recipients?.name
                        }
                    />
                )}
            </div>
            <Modal
                className={styles.modal}
                size={550}
                isShown={!!popup}
                onClose={() => setPopup(null)}
            >
                <Image
                    height={500}
                    width={500}
                    className={styles.image}
                    src={popup ?? User}
                    alt={'profile'}
                />
            </Modal>
        </div>
    );
};

export default NotificationCard;
