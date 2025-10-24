import userStore from '@store/userStore';
import miscStore from '@store/miscStore';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { EndPoints, Permissions, UserRoles } from '@common/enum';
import {
    AppreciationPost,
    Badge,
    Employee,
    FeedResponse,
    OrgValue,
    ReactionRes,
} from '@common/types/apiDataTypes';
import { formatTime, getErrorMessage, hasPermission } from '@common/utils';
import { makeApiRequest } from '@hooks/makeApiRequest';
import Notification from '@components/Notification';
import styles from '../FeedCard.module.scss';
import { Modal, Spinner, Tooltip } from '@contentful/f36-components';
import cx from 'classnames';
import Pinned from '@assets/ic-pinned.svg';
import UserName from '@components/UserName/UserName';
import { ChevronLeftIcon, ChevronRightIcon } from '@contentful/f36-icons';
import Star from '@assets/ic-3d-star.svg';
import { AppreciationPayload } from '@common/types/apiPayloadTypes';
import Image from 'next/image';
import RightArrow from '@assets/ic-rightArrow.svg';
import CommentImagePopup from '@components/CommentImagePopup/CommentImagePopup';
import UserAvatar from '@components/UserAvatar/userAvatar';
import { Clock, Users } from 'lucide-react';

interface FeedCardProps {
    backgroundColor?: string;
    isEdit?: boolean;
    selectedEmployee?: Employee | null;
    setAppreciation?: React.Dispatch<React.SetStateAction<Partial<AppreciationPayload>>>;
    appreciation?: Partial<AppreciationPayload>;
    tags?: OrgValue[];
    post?: AppreciationPost;
    badges?: Badge[];
    badge?: Badge;
    pointsAvailable?: number;
    setFeed?: React.Dispatch<React.SetStateAction<FeedResponse | undefined>>;
    reactions: ReactionRes | undefined;
}

export const FeedCardDetail = ({ isEdit, post, setFeed }: FeedCardProps) => {
    const scrollRef = useRef<HTMLDivElement | null>(null);

    const user = userStore((state) => state?.user);
    const userImage = miscStore((state) => state.userImage);
    const userRole = userStore((state) => state?.user_role);

    const [pinLoading, setPinLoading] = useState(false);
    const [modal, setModal] = useState('');

    const handlePinAppreciation = useCallback(async () => {
        if (userRole === UserRoles.EMPLOYEE) return;
        setPinLoading(true);
        const [res, error] = await makeApiRequest({
            url: post?.pinned ? EndPoints.UNPIN : EndPoints.PIN,
            method: 'POST',
            requestConfig: {
                data: { id: post?.id },
            },
        });
        if (res) {
            if (setFeed) {
                setFeed((prev) => {
                    if (!prev) return prev;
                    return {
                        ...prev,
                        results: prev?.results?.map((el) => {
                            if (el.id === post?.id) {
                                return { ...el, pinned: !post?.pinned };
                            }
                            return el;
                        }),
                    };
                });
            }
            Notification.success(
                `Appreciation ${post?.pinned ? 'unpinned' : 'pinned'} successfully`,
            );
        } else {
            Notification.error(
                (getErrorMessage(error) as string) ?? 'Failed to pin/unpin appreciation',
            );
        }
        setPinLoading(false);
    }, [post?.id, post?.pinned, setFeed, userRole]);

    const pinComponent = useMemo(() => {
        let tooltipMessage = 'Pinned';

        const isAdmin = hasPermission(Permissions.PIN_UNPIN_APPRECIATION, userRole);

        if (isAdmin) {
            if (post?.pinned) {
                tooltipMessage = 'Unpin this appreciation';
            } else {
                tooltipMessage = 'Pin this appreciation';
            }
        }

        if (!isAdmin && !post?.pinned) {
            return <span />;
        }

        if (pinLoading) {
            return (
                <span className={styles.rootTopHeaderIc}>
                    <Spinner variant={'primary'} size="small" />
                </span>
            );
        }

        return (
            <Tooltip content={tooltipMessage}>
                <span
                    onClick={handlePinAppreciation}
                    className={cx(styles.rootTopHeaderIc, {
                        [styles.rootTopHeaderIcPinned]: post?.pinned,
                    })}
                >
                    <Pinned />
                </span>
            </Tooltip>
        );
    }, [handlePinAppreciation, pinLoading, post?.pinned, userRole]);

    const handleScrollImage = useCallback((name: string) => {
        if (scrollRef.current) {
            if (name === 'right') {
                scrollRef.current?.scrollTo({
                    left: scrollRef.current.scrollLeft + 325,
                    behavior: 'smooth',
                });
            } else {
                scrollRef.current?.scrollTo({
                    left: scrollRef.current.scrollLeft - 325,
                    behavior: 'smooth',
                });
            }
        }
    }, []);

    return (
        <div className={styles.rootTop}>
            <div className={styles.rootTopHead}></div>
            <header className={styles.rootTopHeader}>
                <div className={styles.rootTopHeaderLeft}>
                    {post?.appreciation_reward?.badge && (
                        <div>
                            <Image
                                src={post?.appreciation_reward?.badge?.badge_photo ?? ''}
                                alt={post?.appreciation_reward?.badge?.name ?? 'badge_image'}
                                width={50}
                                height={50}
                            />
                        </div>
                    )}
                    <div className={styles.rootTopHeaderLeftC}>
                        {post?.appreciation_reward?.badge && (
                            <div className={styles.rootTopHeaderLeftCBadge}>
                                <span className={styles.rootTopHeaderLeftCBadgeHead}>
                                    {post?.appreciation_reward?.badge?.name}
                                </span>
                                <span className={styles.rootTopHeaderLeftCBadgePoint}>
                                    <Star /> {post?.appreciation_reward?.points}
                                </span>
                            </div>
                        )}
                        <div className={styles.rootTopHeaderLeftCenter}>
                            <UserName
                                className={styles.rootTopHeaderLeftCenterSender}
                                name={post?.sender?.name}
                                id={post?.sender?.id}
                                image={
                                    user?.id === post?.sender?.id
                                        ? (userImage ?? post?.sender?.profile_image)
                                        : post?.sender?.profile_image
                                }
                                isImage={!post?.appreciation_reward}
                            />
                            {(post?.recipients?.length ?? 0) > 0 && (
                                <>
                                    <span className={styles.rootTopHeaderLeftCenterSpan}>
                                        <RightArrow />
                                    </span>

                                    {/* <UserName
                                        className={styles.rootTopHeaderLeftCenterReceiver}
                                        name={post?.recipients?.[0]?.name}
                                        id={post?.recipients?.[0]?.id}
                                        image={
                                            user?.id === post?.recipients?.[0]?.id
                                                ? (userImage ??
                                                  post?.recipients?.[0]?.profile_image)
                                                : post?.recipients?.[0]?.profile_image
                                        }
                                        isImage={!post?.appreciation_reward}
                                    /> */}
                                    <div className={styles.rootTopHeaderLeftCenterReceiver}>
                                        {post?.recipients?.slice(0, 4)?.map((recipient, index) => (
                                            <UserAvatar
                                                key={index}
                                                name={recipient?.name}
                                                profile_image={recipient?.profile_image}
                                            />
                                        ))}
                                    </div>
                                    {(post?.recipients?.length ?? 0) > 4 && (
                                        <Tooltip
                                            placement={'bottom'}
                                            content={post?.recipients
                                                ?.slice(4)
                                                ?.map((re) => re?.name)
                                                .join(',')}
                                        >
                                            <span className={styles.rootTopHeaderLeftCenterMore}>
                                                <Users size={16} /> +
                                                {(post?.recipients?.length ?? 0) - 4} more
                                            </span>
                                        </Tooltip>
                                    )}
                                </>
                            )}
                            {/* <span className={styles.rootTopHeaderLeftCreated}>
                                <span></span>
                                {formatTime(post?.created_at ?? '')}
                            </span> */}
                        </div>
                    </div>
                </div>
                <div className={styles.rootTopHeaderRight}>
                    <span className={styles.rootTopHeaderLeftCreated}>
                        <Clock size={14} color={'#67728a'} />
                        {formatTime(post?.created_at ?? '')}
                    </span>
                    {isEdit ? <p className={styles.rootTopHeaderRightTo}>To</p> : pinComponent}
                </div>
            </header>

            {/*<div className={styles.rootContent}>*/}
            {/*    /!*<CurveLine color={theme.extraLite} className={styles.rootContentCurve} />*!/*/}
            {/*    <div className={styles.rootContentDiv}>*/}
            {/*        <div className={styles.rootContentCard}>*/}
            {/*            {rewardType === Appreciations.POINTS ? (*/}
            {/*                <div className={styles.rootContentPoints}>*/}
            {/*                    <span className={styles.rootContentCardPoints}>*/}
            {/*                        <Star />*/}
            {/*                        <p>{post?.appreciation_reward?.points}</p>*/}
            {/*                    </span>*/}
            {/*                    /!*)}*!/*/}
            {/*                </div>*/}
            {/*            ) : rewardType === Appreciations.REWARDS ? (*/}
            {/*                <>*/}
            {/*                    <RewardCard />*/}
            {/*                </>*/}
            {/*            ) : (*/}
            {/*                <>*/}
            {/*                    {post?.appreciation_reward?.badge ? (*/}
            {/*                        // <RewardCard*/}
            {/*                        //     theme={theme}*/}
            {/*                        //     badge={post?.appreciation_reward?.badge}*/}
            {/*                        //     points={post?.appreciation_reward?.points}*/}
            {/*                        // />*/}
            {/*                        <>*/}
            {/*                            <div className={styles.rootContentCardBadge}>*/}
            {/*                                <span className={styles.rootContentCardBadgeName}>*/}
            {/*                                    <BadgeIcon />*/}
            {/*                                    {post?.appreciation_reward?.badge?.name}*/}
            {/*                                </span>*/}
            {/*                            </div>*/}
            {/*                        </>*/}
            {/*                    ) : null}*/}
            {/*                </>*/}
            {/*            )}*/}
            {/*        </div>*/}
            {/*    </div>*/}
            {/*</div>*/}
            {!!post?.text && (
                <div className={styles.rootDetails}>
                    <div className={styles.rootDetailsText}>
                        <span>{post?.text} </span>
                    </div>
                    <div className={styles.rootDetailsTags}>
                        {!!post?.values?.length &&
                            post?.values?.map((tag, idx) => {
                                return <span key={tag.id}>#{tag.name}</span>;
                            })}
                    </div>
                    {/*</div>*/}
                </div>
            )}
            {(post?.media?.length ?? 0) > 0 && (
                <div className={styles.rootWrapper}>
                    {(post?.media?.length ?? 0) > 2 && (
                        <span
                            onClick={() => handleScrollImage('left')}
                            className={styles.rootWrapperLeftarr}
                        >
                            <ChevronLeftIcon />
                        </span>
                    )}
                    <div
                        ref={scrollRef}
                        className={cx(
                            (post?.media?.length ?? 0) > 1
                                ? styles.rootWrapperGrid
                                : styles.rootWrapperImage,
                        )}
                    >
                        {post?.media &&
                            post?.media?.map((img, idx) => (
                                <div
                                    key={idx}
                                    className={cx(
                                        (post?.media?.length ?? 0) > 1
                                            ? styles.rootWrapperGridImg
                                            : styles.rootWrapperImageImg,
                                    )}
                                >
                                    <Image
                                        onClick={() => setModal(img?.file)}
                                        src={img?.file ?? ''}
                                        alt={'image'}
                                        width={500}
                                        height={500}
                                    />
                                </div>
                            ))}
                    </div>
                    {(post?.media?.length ?? 0) > 2 && (
                        <span
                            onClick={() => handleScrollImage('right')}
                            className={styles.rootWrapperRightarr}
                        >
                            <ChevronRightIcon />
                        </span>
                    )}
                </div>
            )}
            <Modal
                className={styles.rootTopModal}
                size={'100%'}
                isShown={!!modal}
                onClose={() => setModal('')}
            >
                <CommentImagePopup post={post} images={post?.media?.map((img) => img?.file)} />
            </Modal>
        </div>
    );
};
