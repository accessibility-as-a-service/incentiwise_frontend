import React, { useCallback, useMemo } from 'react';
import Card from '@components/Card/Card';
import Image from 'next/image';
import { MoreVerticalIcon } from '@contentful/f36-icons';
import Star from '@assets/ic-3d-star.svg';
import styles from './BadgeCard.module.scss';
import PercentageChange from '@components/PercentageChange/PercentageChange';
import { useRouter } from 'next/navigation';
import { EndPoints, Pages } from '@common/enum';
import { Badge as BadgeTypes } from '@common/types/apiDataTypes';
import Badge from '@components/ui/Badge/Badge';
import { BadgeChipTypes } from '@common/types';
import { Button, Modal, Popover } from '@contentful/f36-components';
import CreateBadgePopup from '@components/CreatePopups/CreateBadgePopup/CreateBadgePopup';
import badgeDetailStore from '@store/badgeDetailStore';
import { makeApiRequest } from '@hooks/makeApiRequest';
import Notification from '@components/Notification';
import { getErrorMessage } from '@common/utils';
import rewardStore from '@store/rewardStore';

// import { Badge } from "@contentful/f36-components";

type BadgeCardProps = BadgeTypes;

const BadgeCard: React.FC<BadgeCardProps> = (props) => {
    const router = useRouter();

    const setBadgeDetail = badgeDetailStore((state) => state.setBadgeDetail);
    const setDeleteBadge = rewardStore((state) => state.setDeleteBadge);

    const [popOver, setPopOver] = React.useState(' ');
    const [isEditEmp, setIsEditEmp] = React.useState(false);

    const handleBadgeClick = useCallback(() => {
        router.push(Pages.REWARDS_BADGES + Pages.ROOT + props?.id + '/overview');
    }, [props?.id, router]);

    const closePopup = useCallback(() => {
        setBadgeDetail(null);
        setIsEditEmp(false);
    }, [setBadgeDetail]);

    const badgeVariant: BadgeChipTypes = useMemo(() => {
        if (props?.badge_type === 'rare') {
            return 'featured';
        } else if (props?.badge_type === 'common') {
            return 'primary';
        } else if (props?.badge_type === 'epic') {
            return 'warning';
        } else if (props?.badge_type === 'legendary') {
            return 'positive';
        } else {
            return 'secondary';
        }
    }, [props?.badge_type]);

    const accessTo = useCallback(
        (list: any) => {
            if (props?.send_access_all) {
                return 'Access to all';
            } else if ((list?.departments?.length ?? 0) === 0 && (list?.teams?.length ?? 0) === 0) {
                return null;
            } else if ((list?.departments?.length ?? 0) === 0 && (list?.teams?.length ?? 0) > 0) {
                return `${list?.teams?.length ?? 0} Teams`;
            } else if ((list?.departments?.length ?? 0) > 0 && (list?.teams?.length ?? 0) === 0) {
                return `${list?.departments?.length ?? 0} Departments`;
            } else {
                return `${list?.departments?.length ?? 0} Departments, ${list?.teams?.length ?? 0} Teams`;
            }
        },
        [props?.send_access_all],
    );

    const handleEditeBadge = useCallback(() => {
        setIsEditEmp(true);
        setBadgeDetail(props);
    }, [props, setBadgeDetail]);

    const handleDeleteBadge = useCallback(
        async (e: React.MouseEvent<HTMLParagraphElement, MouseEvent>) => {
            const id = e.currentTarget.getAttribute('data-id');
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
                setDeleteBadge(props);
                Notification.success('Badge deleted successfully');
            } else {
                Notification.error(
                    (getErrorMessage(err) as string) ?? 'Badge deleted successfully',
                );
            }
        },
        [props, setDeleteBadge],
    );

    const handlePopOverOpen = useCallback((index?: string) => {
        setPopOver(index ?? '');
    }, []);

    return (
        <>
            <Card className={styles.root}>
                <div onClick={handleBadgeClick} className={styles.rootTop}>
                    <div className={styles.rootHeading}>
                        <div className={styles.rootHeadingLeft}>
                            <Image
                                src={props?.badge_photo}
                                width={56}
                                height={56}
                                alt={'medal_silver'}
                            />
                            {/*<Avatar src={props?.badge_photo} />*/}
                            <div>
                                <span>{props?.name}</span>
                                <Badge variant={badgeVariant}>{props?.badge_type}</Badge>
                            </div>
                        </div>
                        {/*<MoreVerticalIcon variant={'secondary'} />*/}
                        <div className={styles.rootHeadingElement}>
                            <Popover isOpen={popOver === props?.id} onClose={handlePopOverOpen}>
                                <Popover.Trigger>
                                    <Button
                                        variant={'transparent'}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (popOver === props?.id) handlePopOverOpen();
                                            else handlePopOverOpen(props?.id);
                                        }}
                                    >
                                        <MoreVerticalIcon variant={'secondary'} />
                                    </Button>
                                </Popover.Trigger>
                                <Popover.Content className={styles.rootHeadingElementPop}>
                                    <p
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleEditeBadge();
                                            // setIsEditEmp(true);
                                            // setFormData(emp);
                                        }}
                                        data-id={props.id}
                                    >
                                        Edit Badge
                                    </p>
                                    <p
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteBadge(e);
                                            // setIsEditEmp(true);
                                            // setFormData(emp);
                                        }}
                                        data-id={props.id}
                                    >
                                        Delete Badge
                                    </p>
                                </Popover.Content>
                            </Popover>
                        </div>
                    </div>
                    <div className={styles.rootMiddle}>
                        <div className={styles.rootMiddleItem}>
                            <div>
                                <Star />
                                <span>{props?.points}</span>
                            </div>
                            <span>Points</span>
                        </div>
                        <div className={styles.rootMiddleItem}>
                            <div>
                                <span>{props?.total_owners}</span>
                                <PercentageChange
                                    value={props?.owners_percent_change}
                                    up={props?.owners_percent_change > -1}
                                />
                            </div>
                            <span>Owners</span>
                        </div>
                        <div className={styles.rootMiddleItem}>
                            <div>
                                <span>{props?.total_awarded}</span>
                                <PercentageChange
                                    value={props?.percent_change}
                                    up={props?.percent_change > -1}
                                />
                            </div>
                            <span>Awarded</span>
                        </div>
                    </div>
                </div>
                <div className={styles.rootBottom}>
                    <div>
                        {props?.org_values?.map((val) => (
                            <Badge key={val.id}>#{val.name}</Badge>
                        ))}
                    </div>
                    <span>{accessTo(props?.sender_access_list)}</span>
                </div>
            </Card>
            <Modal title={'Edit Badge'} size={'1000px'} isShown={isEditEmp} onClose={closePopup}>
                <CreateBadgePopup closePopup={closePopup} />
            </Modal>
        </>
    );
};

export default BadgeCard;
