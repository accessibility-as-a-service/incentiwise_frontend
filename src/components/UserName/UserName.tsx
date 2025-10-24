import UserAvatar from '@components/UserAvatar/userAvatar';
import styles from './UserName.module.scss';
import React, { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import userStore from '@store/userStore';
import { UserRoles } from '@common/enum';
import cx from 'classnames';

interface Props {
    name: string | undefined;
    email?: string | undefined;
    image?: string | undefined;
    id: string | undefined;
    isImage?: boolean;
    isOpenProfile?: boolean;
    className?: string;
}

const UserName = ({
    image,
    name,
    email,
    id,
    isImage = false,
    isOpenProfile = true,
    className,
}: Props) => {
    const userRoles = userStore((state) => state.user_role);
    const router = useRouter();

    const handleOpenEmp = useCallback(() => {
        if (userRoles === UserRoles.ADMIN && isOpenProfile) {
            router.push(`/organisation/people/${id}/user-overview`);
        }
    }, [id, router, userRoles]);

    return (
        <div className={cx(styles.root, className)}>
            {isImage && (
                <div
                    // style={{ cursor: userRoles === UserRoles.ADMIN ? 'pointer' : 'text' }}
                    // onClick={handleOpenEmp}
                    className={styles.rootImage}
                >
                    <UserAvatar name={name} profile_image={image} />
                </div>
            )}
            <div className={styles.rootDetails}>
                <div
                    style={{ cursor: userRoles === UserRoles.ADMIN ? 'pointer' : '' }}
                    onClick={handleOpenEmp}
                    className={styles.rootDetailsName}
                >
                    <span>{name}</span>
                </div>
                {email && (
                    <div className={styles.rootDetailsEmail}>
                        <span>{email}</span>
                    </div>
                )}
            </div>
        </div>
    );
};
export default UserName;
