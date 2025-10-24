import React, { useCallback, useMemo } from 'react';
import styles from '../layout.module.scss';
import { Button, Modal, Tabs } from '@contentful/f36-components';
import Link from 'next/link';
import { EndPoints, Pages, Popups } from '@common/enum';
import cx from 'classnames';
import { ChevronLeftIcon } from '@contentful/f36-icons';
import { usePathname, useRouter } from 'next/navigation';
import CreateBadgePopup from '@components/CreatePopups/CreateBadgePopup/CreateBadgePopup';
import CreateRewardsPopup from '@components/CreatePopups/CreateRewardsPopup/CreateRewardsPopup';
import popupStore from '@store/popupStore';
import { MiscKeys } from '@common/keys';
import Notification from '@components/Notification';
import { getErrorMessage } from '@common/utils';
import { makeApiRequest } from '@hooks/makeApiRequest';
import badgeDetailStore from '@store/badgeDetailStore';

const RewardsLayoutHeader = () => {
    const pathName = usePathname();
    const router = useRouter();

    const popup = popupStore((state) => state[MiscKeys.POPUP]);
    const setPopup = popupStore((state) => state.setPopup);
    const badgeDetail = badgeDetailStore((state) => state.badgeDetail);

    const isMainHeader = useMemo(() => {
        return pathName.split('/').length < 4;
    }, [pathName]);

    const isCreateBadge = useMemo(() => {
        return pathName.includes(Pages.REWARDS_BADGES);
    }, [pathName]);

    const isCreateReward = useMemo(() => {
        return pathName === Pages.REWARDS_CATALOG;
    }, [pathName]);

    const openPopup = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
        setPopup({ [MiscKeys.POPUP]: e.currentTarget.id });
    }, []);

    const closePopup = useCallback(() => {
        setPopup({ [MiscKeys.POPUP]: null });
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
        [pathName],
    );

    const goBack = useCallback(() => {
        router.back();
    }, []);

    const isShown = useMemo(() => {
        return (
            popup === Popups.CREATE_REWARD ||
            popup === Popups.EDIT_REWARD ||
            popup === Popups.CREATE_BADGE ||
            popup === Popups.EDIT_BADGE
        );
    }, [popup]);

    const handleDeleteBadge = useCallback(async (e: React.MouseEvent<HTMLButtonElement>) => {
        const id = e.currentTarget.id;
        const url = `${EndPoints.BADGES}`;
        const [res, err] = await makeApiRequest({
            url: url,
            method: 'DELETE',
            requestConfig: {
                params: {
                    id: id,
                },
            },
        });
        if (!err) {
            // setDeleteBadge(props);
            Notification.success('Badge deleted successfully');
            router.push(EndPoints.BADGES);
        } else {
            Notification.error((getErrorMessage(err) as string) ?? 'Badge deleted successfully');
        }
    }, []);

    return (
        <>
            {isMainHeader ? (
                <header className={styles.rootHeader}>
                    <Tabs.List>
                        <Link href={Pages.REWARDS_OVERVIEW}>
                            <Tabs.Tab panelId={Pages.REWARDS_OVERVIEW}>Overview</Tabs.Tab>
                        </Link>
                        <Link href={Pages.REWARDS_CATALOG}>
                            <Tabs.Tab panelId={Pages.REWARDS_CATALOG}>Catalog</Tabs.Tab>
                        </Link>
                        <Link href={Pages.REWARDS_BADGES}>
                            <Tabs.Tab panelId={Pages.REWARDS_BADGES}>Badges</Tabs.Tab>
                        </Link>
                        <Link href={Pages.REWARDS_TRANSACTIONS}>
                            <Tabs.Tab panelId={Pages.REWARDS_TRANSACTIONS}>Transaction</Tabs.Tab>
                        </Link>
                    </Tabs.List>
                    {(isCreateBadge || isCreateReward) && (
                        <Button
                            id={isCreateReward ? Popups.CREATE_REWARD : Popups.CREATE_BADGE}
                            onClick={openPopup}
                            variant={'primary'}
                        >
                            {isCreateReward ? 'Add reward' : 'Create Badge'}
                        </Button>
                    )}
                </header>
            ) : (
                <header
                    className={cx(styles.rootHeader, {
                        [styles.rootHeaderSecondary]: !isMainHeader,
                    })}
                >
                    <div className={styles.rootHeaderSecondaryLeft}>
                        <Button className={styles.rootHeaderBtn} onClick={goBack}>
                            <ChevronLeftIcon variant={'secondary'} />
                        </Button>
                        {isBadgeDetail || isRewardDetail ? (
                            <Tabs.List>
                                <button id={'overview'} onClick={handleDetailPageChange}>
                                    <Tabs.Tab panelId={'overview'}>Overview</Tabs.Tab>
                                </button>
                                <button id={'transactions'} onClick={handleDetailPageChange}>
                                    <Tabs.Tab panelId={'transactions'}>Transaction</Tabs.Tab>
                                </button>
                            </Tabs.List>
                        ) : (
                            <span className={styles.rootHeaderSecondaryTitle}>
                                {secondaryHeaderTitle}
                            </span>
                        )}
                    </div>
                    <div className={styles.rootHeaderSecondaryRight}>
                        <Button id={Popups.EDIT_BADGE} onClick={openPopup}>
                            {isCreateReward ? 'Edit reward' : 'Edit Badge'}
                        </Button>
                        <Button id={badgeDetail?.id} onClick={handleDeleteBadge}>
                            {isCreateReward ? 'Delete reward' : 'Delete Badge'}
                        </Button>
                    </div>
                </header>
            )}
            <Modal
                size={'1000px'}
                className={styles.rootModal}
                isShown={isShown}
                onClose={closePopup}
            >
                {() => (
                    <>
                        <Modal.Header
                            title={
                                popup === Popups.EDIT_BADGE
                                    ? 'Edit Badge'
                                    : isCreateBadge
                                      ? 'Create Badge'
                                      : 'Add Reward'
                            }
                            onClose={closePopup}
                        />
                        <Modal.Content>
                            {popup === Popups.CREATE_BADGE || popup === Popups.EDIT_BADGE ? (
                                <CreateBadgePopup closePopup={closePopup} />
                            ) : popup === Popups.CREATE_REWARD || popup === Popups.EDIT_REWARD ? (
                                <CreateRewardsPopup closePopup={closePopup} />
                            ) : null}
                        </Modal.Content>
                    </>
                )}
            </Modal>
        </>
    );
};

export default RewardsLayoutHeader;
