import React, { useMemo } from 'react';
import Card from '@components/Card/Card';

import Megaphone from '@assets/ic-megaphone.svg';
import styles from './NoFeed.module.scss';
import { UserRoles } from '@common/enum';
import userStore from '@store/userStore';

const NoFeed = () => {
    const userRoles = userStore((state) => state?.user_role);
    const text = useMemo(() => {
        if (userRoles === UserRoles.EMPLOYEE) {
            return [
                'No appreciations received yet.',
                'Your encouragement goes a long way—start sharing the wins!',
            ];
        } else {
            return [
                'No appreciations recorded yet.',
                'Start recognizing your peers and help build a positive team culture!',
            ];
        }
    }, [userRoles]);

    return (
        <Card className={styles.root}>
            <div className={styles.rootTop}>
                <Megaphone />
            </div>
            <p>{text[0]}</p>
            <span>{text[1]}</span>
        </Card>
    );
};

export default NoFeed;
