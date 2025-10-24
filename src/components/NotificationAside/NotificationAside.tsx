import React from 'react';
import styles from './NotificationAside.module.scss';
import { CloseIcon } from '@contentful/f36-icons';
import { Tabs } from '@contentful/f36-components';
import Notifications from '../../app/notifications/Notifications/Notifications';

interface Props {
    handlePopOverOpen: (pop: string) => void;
    popOver?: string;
}

const NotificationAside: React.FC<Props> = ({ handlePopOverOpen, popOver }) => {
    return (
        <div className={styles.root}>
            <div className={styles.rootTitle}>
                <span>Notification</span>
                <div className={styles.rootTitleClose} onClick={() => handlePopOverOpen('')}>
                    <CloseIcon variant={'secondary'} />
                </div>
            </div>

            <div className={styles.rootTabs}>
                <Tabs defaultTab={'all'}>
                    <Tabs.List className={styles.rootTabsHeading}>
                        <Tabs.Tab panelId={'all'}>All</Tabs.Tab>
                        <Tabs.Tab panelId={'high_priority'}>High priority</Tabs.Tab>
                    </Tabs.List>
                    <Tabs.Panel className={styles.rootTabsContent} id={'all'}>
                        {' '}
                        {popOver && <Notifications handlePopOverOpen={handlePopOverOpen} popup />}
                    </Tabs.Panel>
                    <Tabs.Panel className={styles.rootTabsContent} id={'high_priority'}>
                        <Notifications
                            handlePopOverOpen={handlePopOverOpen}
                            popup
                            activeSection={'high'}
                        />
                    </Tabs.Panel>
                </Tabs>
            </div>
        </div>
    );
};

export default NotificationAside;
