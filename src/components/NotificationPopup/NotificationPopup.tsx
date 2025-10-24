import React from 'react';
import { Button, Caption } from '@contentful/f36-components';
import Notifications from '../../app/notifications/Notifications/Notifications';
import { Pages } from '@common/enum';
import Link from 'next/link';
import styles from './NotificationPopup.module.scss';

interface Props {
    handlePopOverOpen: (popup: string) => void;
}

const NotificationPopup = ({ handlePopOverOpen }: Props) => {
    return (
        <div className={styles.root}>
            <header className={styles.rootHeader}>
                <Caption marginBottom="none">notifications</Caption>
                <Link href={Pages.NOTIFICATIONS}>
                    <Button onClick={() => handlePopOverOpen('')}>Expand</Button>
                </Link>
            </header>
            <Notifications popup />
        </div>
    );
};

export default NotificationPopup;
