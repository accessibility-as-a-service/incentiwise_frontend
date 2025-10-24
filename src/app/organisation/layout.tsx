'use client';

import '@styles/core.scss';
import React, { useRef } from 'react';
import { Tabs } from '@contentful/f36-components';
import { Pages } from '@common/enum';
import Link from 'next/link';
import styles from './layout.module.scss';
import Card from '@components/Card/Card';
import PeopleHeader from './PeopleHeader/PeopleHeader';
import { usePathname } from 'next/navigation';
import PageTitle from '@components/PageTitle/PageTitle';
import cx from 'classnames';
import organisationStore from '@store/organisationStore';
import useInfinityScrolling from '@hooks/infiniteScrolling';

export default function RootLayout({ children }: { children: React.ReactNode }) {
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const pathName = usePathname();
    const resetValue = organisationStore((state) => state.setResetFilterValue);
    const fetchNext = organisationStore((state) => state.fetchNext);
    const setFetchNext = organisationStore((state) => state.setFetchNext);
    useInfinityScrolling({ scrollContainerRef, fetchNext, setFetchNext });

    const isHeader = pathName.split('/').length < 4;

    return (
        <Tabs
            ref={scrollContainerRef}
            defaultTab={Pages.ORGANISATION_PEOPLE}
            currentTab={pathName}
            className={styles.root}
        >
            {isHeader && (
                <PageTitle
                    header={'Organisation'}
                    subHeader={"Manage and view your organization's activity."}
                />
            )}
            {isHeader && (
                <header className={styles.rootHeader}>
                    <Tabs.List>
                        <Link onClick={resetValue} href={Pages.ORGANISATION_PEOPLE}>
                            <Tabs.Tab panelId={Pages.ORGANISATION_PEOPLE}>People</Tabs.Tab>
                        </Link>
                        <Link onClick={resetValue} href={Pages.ORGANISATION_TEAMS}>
                            <Tabs.Tab panelId={Pages.ORGANISATION_TEAMS}>Teams</Tabs.Tab>
                        </Link>
                        <Link onClick={resetValue} href={Pages.ORGANISATION_DEPARTMENTS}>
                            <Tabs.Tab panelId={Pages.ORGANISATION_DEPARTMENTS}>
                                Departments
                            </Tabs.Tab>
                        </Link>
                        {/*<Link onClick={resetValue} href={Pages.ORGANISATION_ADMINS}>*/}
                        {/*    <Tabs.Tab panelId={Pages.ORGANISATION_ADMINS}>Admin</Tabs.Tab>*/}
                        {/*</Link>*/}
                        <Link onClick={resetValue} href={Pages.ORGANISATION_IMPORTS}>
                            <Tabs.Tab panelId={Pages.ORGANISATION_IMPORTS}>Import</Tabs.Tab>
                        </Link>
                    </Tabs.List>
                </header>
            )}
            <div className={cx(styles.rootBody, { [styles.rootBodyLarge]: !isHeader })}>
                {isHeader ? (
                    <Card className={styles.rootCard}>
                        <PeopleHeader />
                        {children}
                    </Card>
                ) : (
                    children
                )}
            </div>
        </Tabs>
    );
}
