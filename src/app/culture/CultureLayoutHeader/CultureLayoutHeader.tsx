import React, { useCallback, useMemo, useState } from 'react';
import { Button, Modal, Tabs } from '@contentful/f36-components';
import Link from 'next/link';
import { Pages, Permissions } from '@common/enum';
import cx from 'classnames';
import { ChevronLeftIcon } from '@contentful/f36-icons';
import { usePathname, useRouter } from 'next/navigation';
import styles from './CultureLayoutHeader.module.scss';
import RequestHeaderPopup from './RequestHeaderPopup/RequestHeaderPopup';
import userStore from '@store/userStore';
import { hasPermission } from '@common/utils';

const CultureLayoutHeader = () => {
    const user = userStore((state) => state);
    const role = user.user_role;

    const pathName = usePathname();
    const router = useRouter();

    const [popup, setPopup] = useState(false);
    const [budgetPopup, setBudgetPopup] = useState(false);

    const isMainHeader = useMemo(() => {
        return pathName.split('/').length < 4;
    }, [pathName]);

    const isCreateBadge = useMemo(() => {
        return pathName === Pages.REWARDS_BADGES;
    }, [pathName]);

    const isCreateReward = useMemo(() => {
        return pathName === Pages.REWARDS_CATALOG;
    }, [pathName]);

    const openPopup = useCallback(() => {
        setPopup(true);
    }, []);

    const closePopup = useCallback(() => {
        setBudgetPopup(false);
        setPopup(false);
    }, []);

    const secondaryHeaderTitle = useMemo(() => {
        switch (pathName) {
            case Pages.YOUR_REWARDS:
                return 'Your Rewards';
            case Pages.AVAILABLE_REWARDS:
                return 'Available Rewards';
            default:
                return '';
        }
    }, [pathName]);

    const isBadgeDetail = useMemo(() => {
        return pathName.split('/').length === 5 && pathName.includes('badges') ? true : false;
    }, [pathName]);

    const isRewardDetail = useMemo(() => {
        return pathName.split('/').length === 5 && pathName.includes('catalog') ? true : false;
    }, [pathName]);

    const handleDetailPageChange = useCallback(
        (e: React.MouseEvent<HTMLButtonElement>) => {
            const id = e.currentTarget.id;
            const path = pathName.split('/');
            path.pop();
            path.push(id);
            const newPath = path.join('/');
            router.push(newPath);
        },
        [pathName, router],
    );

    return (
        <>
            {isMainHeader ? (
                <header className={styles.root}>
                    {hasPermission(Permissions.VIEW_DEPARTMENT_LEAD_CULTURE, role) && (
                        <Tabs.List>
                            <Link href={Pages.CULTURE_RECEIVED_REQUEST}>
                                <Tabs.Tab panelId={Pages.CULTURE_RECEIVED_REQUEST}>
                                    Received request
                                </Tabs.Tab>
                            </Link>
                            <Link href={Pages.CULTURE_SUBMITTED_REQUEST}>
                                <Tabs.Tab panelId={Pages.CULTURE_SUBMITTED_REQUEST}>
                                    Submitted request
                                </Tabs.Tab>
                            </Link>
                        </Tabs.List>
                    )}
                    {hasPermission(Permissions.VIEW_ADMIN_CULTURE, role) && (
                        <Tabs.List>
                            <Link href={Pages.CULTURE_OVERVIEW}>
                                <Tabs.Tab panelId={Pages.CULTURE_OVERVIEW}>Overview</Tabs.Tab>
                            </Link>
                            <Link href={Pages.CULTURE_BUDGET}>
                                <Tabs.Tab panelId={Pages.CULTURE_BUDGET}>Budget</Tabs.Tab>
                            </Link>
                            <Link href={Pages.CULTURE_TRANSACTIONS}>
                                <Tabs.Tab panelId={Pages.CULTURE_TRANSACTIONS}>
                                    Transactions
                                </Tabs.Tab>
                            </Link>
                            {/*<Link href={Pages.CULTURE_VAULT}>*/}
                            {/*    <Tabs.Tab panelId={Pages.CULTURE_VAULT}>Vault</Tabs.Tab>*/}
                            {/*</Link>*/}
                        </Tabs.List>
                    )}

                    {(isCreateBadge || isCreateReward) && (
                        <Button onClick={openPopup} variant={'primary'}>
                            {isCreateReward ? 'Add reward' : 'Create Badge'}
                        </Button>
                    )}
                    {/*{role === UserRoles.TEAM_LEAD && (*/}
                    {/*    <div className={styles.rootSecondaryRight}>*/}
                    {/*        <Button onClick={() => setBudgetPopup(true)} variant={'primary'}>*/}
                    {/*            Request Budget*/}
                    {/*        </Button>*/}
                    {/*    </div>*/}
                    {/*)}*/}
                </header>
            ) : (
                <header className={cx(styles.root, { [styles.rootSecondary]: !isMainHeader })}>
                    <div className={styles.rootSecondaryLeft}>
                        <Button className={styles.rootBtn} onClick={router.back}>
                            <ChevronLeftIcon variant={'secondary'} />
                        </Button>
                        {isBadgeDetail || isRewardDetail ? (
                            <Tabs.List>
                                <button id={'overview'} onClick={handleDetailPageChange}>
                                    <Tabs.Tab panelId={'overview'}>Overview</Tabs.Tab>
                                </button>
                                <button id={'budget'} onClick={handleDetailPageChange}>
                                    <Tabs.Tab panelId={'budget'}>Budget</Tabs.Tab>
                                </button>
                                <button id={'appreciations'} onClick={handleDetailPageChange}>
                                    <Tabs.Tab panelId={'appreciations'}>Appreciations</Tabs.Tab>
                                </button>
                                <button id={'vault'} onClick={handleDetailPageChange}>
                                    <Tabs.Tab panelId={'vault'}>Vault</Tabs.Tab>
                                </button>
                            </Tabs.List>
                        ) : (
                            <span className={styles.rootSecondaryTitle}>
                                {secondaryHeaderTitle}
                            </span>
                        )}
                    </div>
                    <div className={styles.rootSecondaryRight}>
                        <Button onClick={openPopup}>
                            {isCreateReward ? 'Edit reward' : 'Edit Badge'}
                        </Button>
                        <Button onClick={openPopup}>
                            {isCreateReward ? 'Delete reward' : 'Delete Badge'}
                        </Button>
                    </div>
                </header>
            )}
            <Modal
                size={'636px'}
                className={styles.rootModal}
                isShown={budgetPopup}
                onClose={closePopup}
            >
                {() => (
                    <>
                        <Modal.Header title="Request Budget" onClose={closePopup} />
                        <Modal.Content>
                            <RequestHeaderPopup onClose={closePopup} />
                        </Modal.Content>
                    </>
                )}
            </Modal>
        </>
    );
};

export default CultureLayoutHeader;
