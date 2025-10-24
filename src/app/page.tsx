'use client';

import AppreciationsWidget from '../widgets/AppreciationsWidget/AppreciationsWidget';
import { Button, Tabs } from '@contentful/f36-components';
import styles from '../styles/RootPage.module.scss';
import cx from 'classnames';
import { PlusIcon } from '@contentful/f36-icons';
import Objectives from '@components/Objectives/Objectives';

export default function Home() {
    return (
        <Tabs defaultTab={'overview_analytics'} className={styles.root}>
            <header className={styles.rootHeader}>
                <div className={styles.rootHeaderTabs}>
                    <Tabs.List variant="vertical-divider">
                        <Tabs.Tab panelId="overview_analytics">Analytics</Tabs.Tab>
                        <Tabs.Tab panelId="overview_reports">Reports</Tabs.Tab>
                    </Tabs.List>
                </div>
                <Tabs.Panel id="overview_analytics" className={styles.rootHeaderRight}>
                    <Button variant={'primary'}>Download .CSV</Button>
                </Tabs.Panel>
                <Tabs.Panel id="overview_reports" className={styles.rootHeaderRight}>
                    <Button startIcon={<PlusIcon />} variant={'primary'}>
                        Add Objective
                    </Button>
                </Tabs.Panel>
            </header>
            <Tabs.Panel
                id="overview_analytics"
                className={cx(styles.rootBody, styles.rootAnalytics)}
            >
                <AppreciationsWidget />
            </Tabs.Panel>
            <Tabs.Panel id="overview_reports" className={cx(styles.rootBody, styles.rootReports)}>
                <Objectives />
            </Tabs.Panel>
        </Tabs>
    );
    // }
}
