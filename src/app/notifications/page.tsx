'use client';

import React from 'react';
import styles from './Notifications.module.scss';
import { ChevronLeftIcon } from '@contentful/f36-icons';
import PageTitle from '@components/PageTitle/PageTitle';
import Card from '@components/Card/Card';
import cx from 'classnames';
import { useRouter } from 'next/navigation';
import Notifications from './Notifications/Notifications';

const Page = () => {
    const router = useRouter();
    const [activeSection, setActiveSection] = React.useState('');
    const sections = [
        { name: 'All Notifications', id: '' },
        { name: 'High Priority only', id: 'high' },
    ];

    return (
        <div className={styles.root}>
            <div className={styles.rootHeader}>
                <button onClick={router.back} className={styles.rootHeaderLeft}>
                    <ChevronLeftIcon variant="muted" />
                    <span>Back</span>
                </button>
                <PageTitle
                    header={'Notifications'}
                    subHeader={
                        'View and manage all your important updates, alerts, and reminders here.'
                    }
                />
            </div>
            <div className={styles.rootBody}>
                <Card className={styles.rootItem}>
                    {sections.map((section) => (
                        <div
                            key={section.id}
                            className={cx(styles.rootNav, {
                                [styles.rootNavActive]: activeSection === section.id,
                            })}
                            onClick={() => setActiveSection(section.id)}
                        >
                            {section.name}
                        </div>
                    ))}
                </Card>
                <Notifications activeSection={activeSection} />
            </div>
        </div>
    );
};

export default Page;
