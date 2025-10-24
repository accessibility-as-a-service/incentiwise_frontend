import { Avatar, Modal } from '@contentful/f36-components';
import React, { useCallback, useState } from 'react';
import User from '@assets/ic-user-placeholder.webp';
import styles from './UserAvatar.module.scss';
import AvatarPalceholder from '@components/AvatarPlaceholder/AvatarPalceholder';

interface Props {
    profile_image: string | undefined;
    isPopup?: boolean;
    name?: string;
    size?: 'small' | 'medium' | 'large';
}

const UserAvatar = ({ profile_image, isPopup = true, name, size = 'medium' }: Props) => {
    const [popup, setPopup] = useState(false);
    const handlePopup = useCallback(() => {
        if (isPopup) {
            setPopup(true);
        }
    }, [isPopup]);

    return (
        <>
            <div onClick={handlePopup}>
                {profile_image ? (
                    <Avatar
                        className={styles.root}
                        variant="user"
                        src={profile_image}
                        size={size}
                    />
                ) : (
                    <AvatarPalceholder name={name ?? ''} />
                )}
            </div>
            <Modal
                className={styles.modal}
                size={550}
                isShown={popup}
                onClose={() => setPopup(false)}
            >
                <img alt={'profile'} className={styles.image} src={profile_image ?? User.src} />
            </Modal>
        </>
    );
};
export default UserAvatar;
