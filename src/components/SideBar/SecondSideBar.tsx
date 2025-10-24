import React from 'react';
import styles from './SecondSideBar.module.scss';
import { Accordion } from '@contentful/f36-components';
import Link from 'next/link';
import { Pages, UserRoles } from '@common/enum';
import { usePathname } from 'next/navigation';
import {
    GiftIcon,
    PersonIcon,
    PresentationIcon,
    SpreadsheetIcon,
    ToggleIcon,
    UsersIcon,
} from '@contentful/f36-icons';
import userStore from '@store/userStore';
import ResetPass from '@assets/ic-reset-password.svg';

const SecondSideBar = () => {
    const pathname = usePathname();
    const UserRole = userStore((state) => state.user_role);

    return (
        <div className={styles.root}>
            {UserRole !== UserRoles.EMPLOYEE && (
                <Accordion className={styles.rootAcc}>
                    <Accordion.Item title={'Rewards'}>
                        <div className={styles.rootAccItems}>
                            <div
                                style={{
                                    backgroundColor:
                                        pathname === Pages.REWARDS_OVERVIEW ? '#e8f5ff' : '',
                                }}
                            >
                                <Link href={Pages.REWARDS_OVERVIEW}>
                                    <PresentationIcon variant={'muted'} />
                                    Overview
                                </Link>
                            </div>
                            <div
                                style={{
                                    backgroundColor:
                                        pathname === Pages.REWARDS_CATALOG ? '#e8f5ff' : '',
                                }}
                            >
                                <Link href={Pages.REWARDS_CATALOG}>
                                    <PresentationIcon variant={'muted'} />
                                    Catalog
                                </Link>
                            </div>
                            <div
                                style={{
                                    backgroundColor:
                                        pathname === Pages.REWARDS_BADGES ? '#e8f5ff' : '',
                                }}
                            >
                                <Link href={Pages.REWARDS_BADGES}>
                                    <GiftIcon variant={'muted'} />
                                    Badges
                                </Link>
                            </div>
                            <div
                                style={{
                                    backgroundColor:
                                        pathname === Pages.REWARDS_TRANSACTIONS ? '#e8f5ff' : '',
                                }}
                            >
                                <Link href={Pages.REWARDS_TRANSACTIONS}>
                                    <ToggleIcon variant={'muted'} />
                                    Transaction
                                </Link>
                            </div>
                        </div>
                    </Accordion.Item>
                </Accordion>
            )}

            {UserRole === UserRoles.ADMIN && (
                <Accordion className={styles.rootAcc}>
                    <Accordion.Item title={'Organization'}>
                        <div className={styles.rootAccItems}>
                            <div
                                style={{
                                    backgroundColor:
                                        pathname === Pages.ORGANISATION_PEOPLE ? '#e8f5ff' : '',
                                }}
                            >
                                <Link href={Pages.ORGANISATION_PEOPLE}>
                                    <PersonIcon variant={'muted'} /> People
                                </Link>
                            </div>
                            <div
                                style={{
                                    backgroundColor:
                                        pathname === Pages.ORGANISATION_TEAMS ? '#e8f5ff' : '',
                                }}
                            >
                                <Link href={Pages.ORGANISATION_TEAMS}>
                                    {' '}
                                    <UsersIcon variant={'muted'} /> Team
                                </Link>
                            </div>
                            <div
                                style={{
                                    backgroundColor:
                                        pathname === Pages.ORGANISATION_DEPARTMENTS
                                            ? '#e8f5ff'
                                            : '',
                                }}
                            >
                                <Link href={Pages.ORGANISATION_DEPARTMENTS}>
                                    <UsersIcon variant={'muted'} /> Department
                                </Link>
                            </div>
                            <div
                                style={{
                                    backgroundColor:
                                        pathname === Pages.ORGANISATION_IMPORTS ? '#e8f5ff' : '',
                                }}
                            >
                                <Link href={Pages.ORGANISATION_IMPORTS}>
                                    <SpreadsheetIcon variant={'muted'} /> Import
                                </Link>
                            </div>
                        </div>
                    </Accordion.Item>
                </Accordion>
            )}
            <Accordion className={styles.rootAcc}>
                <Accordion.Item title={'Setting'}>
                    <div className={styles.rootAccItems}>
                        <div
                            style={{
                                backgroundColor: pathname === Pages.RESET_PASSWORD ? '#e8f5ff' : '',
                            }}
                        >
                            <Link href={Pages.RESET_PASSWORD}>
                                <ResetPass /> Reset Password
                            </Link>
                        </div>
                    </div>
                </Accordion.Item>
            </Accordion>
        </div>
    );
};

export default SecondSideBar;
