import React, { useState } from 'react';
import Card from '@components/Card/Card';
import styles from './UserAside.module.scss';
import Badge from '@components/ui/Badge/Badge';
import { Employee } from '@common/types/apiDataTypes';
import User from '@assets/ic-user-placeholder.webp';
import { Modal } from '@contentful/f36-components';

interface UserAsideProps {
    employee?: Employee;
}

const UserAside: React.FC<UserAsideProps> = ({ employee }) => {
    const [imagePopup, setImagePopup] = useState(false);

    return (
        <>
            <Card className={styles.root}>
                <div className={styles.rootProfile}>
                    <img
                        onClick={() => setImagePopup(true)}
                        className={styles.rootProfileImg}
                        src={employee?.profile_image ?? User?.src}
                        alt="Profile"
                    />
                </div>
                <h3 className={styles.rootName}>
                    {employee?.first_name} {employee?.last_name}
                </h3>
                <span className={styles.rootEmail}>{employee?.email}</span>
                <Badge>{employee?.job_titles_list?.[0]?.name}</Badge>
            </Card>
            <Modal
                className={styles.modal}
                size={550}
                isShown={imagePopup}
                onClose={() => setImagePopup(false)}
            >
                <img
                    alt={'profile'}
                    className={styles.image}
                    src={employee?.profile_image ?? User?.src}
                />
            </Modal>
        </>
    );
};

export default UserAside;
