import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Card from '@components/Card/Card';
import { Button, Modal, TextInput } from '@contentful/f36-components';
import { EndPoints, Reactions } from '@common/enum';
import cx from 'classnames';
import {
    ApiResponse,
    AppreciationPost,
    Badge,
    Comment,
    Employee,
    FeedResponse,
    OrgValue,
    ReactionRes,
} from '@common/types/apiDataTypes';
import { AppreciationPayload } from '@common/types/apiPayloadTypes';
import HeartBordered from '@assets/ic-heart-bordered.svg';
import styles from './FeedCard.module.scss';
import { formatTime, getErrorMessage } from '@common/utils';
import { makeApiRequest } from '@hooks/makeApiRequest';
import userStore from '@store/userStore';
import Notification from '@components/Notification';
import UserAvatar from '@components/UserAvatar/userAvatar';
import UserReactionPopup from '@components/UserReaction/UserReactionPopup';
import { FeedCardDetail } from './FeedCardDetails/FeedCardDetails';
import CommentCard from '@components/CommentCard/CommentCard';
import CommentImg from '@assets/ic-comment.svg';
import Loader from '@components/Loader/Loader';
import feedStore from '@store/feedStore';
import miscStore from '@store/miscStore';
import { Send } from 'lucide-react';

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

interface CommentResponse {
    count: number;
    next: string | null;
    previous: string | null;
    results: Record<string, Comment[]>;
}

const FeedCard: React.FC<FeedCardProps> = (prop) => {
    const user = userStore((state) => state.user);
    const fetchNext = userStore((state) => state.fetchNext);
    const commentData = feedStore((state) => state.comment);
    const userImage = miscStore((state) => state.userImage);

    const [isOpen, setIsOpen] = React.useState(false);
    const [openShare, setOpenShare] = React.useState(false);
    const [updatedPost, setUpdatedPost] = React.useState<AppreciationPost | null>(null);
    const [reactionLoading, setReactionLoading] = useState(false);
    const [popup, setPopup] = useState(false);
    const [isCommentOpen, setIsCommentOpen] = useState(false);
    const [message, setMessage] = useState({ message: '' });
    const [reply, setReply] = useState({ message: '' });
    const [comments, setComments] = useState<CommentResponse>();
    const [commentsLoading, setCommentsLoading] = useState(false);
    const [popOver, setPopOver] = useState('');
    const [isEditComment, setIsEditComment] = useState('');
    const [editMessage, setEditMessage] = useState({ message: '' });
    const [commentOpenId, setCommentOpenId] = useState('');
    const [isReply, setIsReply] = useState('');
    const [openReply, setOpenReply] = useState('');
    const [likePopup, setLikePopup] = useState('');
    const [replyComments, setReplyComments] = useState<CommentResponse>();
    const post = updatedPost ?? prop.post;

    const [commentCount, setCommentCount] = useState(post?.comments_count);

    const handleReaction = useCallback(
        async (e: React.MouseEvent<HTMLSpanElement>) => {
            setReactionLoading(true);
            const [reaction, id] = e.currentTarget.id.split('_');
            const reaction_type = post?.your_reaction?.reaction_type_id;
            const reactionPayload = reaction_type === reaction ? undefined : reaction;
            const [res] = await makeApiRequest<AppreciationPost>({
                url: `${EndPoints.FEED_APPRECIATIONS}/${id}/${reactionPayload ? 'react' : 'un-react'}/`,
                method: 'POST',
                requestConfig: {
                    data: { reaction_type: reactionPayload },
                },
            });
            if (res && prop.post) {
                setUpdatedPost(res);
            } else {
                Notification.error(`Failed to ${reactionPayload ? 'react' : 'remove reaction'}`);
            }
            setIsOpen(false);
            setReactionLoading(false);
        },
        [post?.your_reaction?.reaction_type_id, prop.post],
    );

    const myReaction = useMemo(() => {
        const reaction_type = post?.your_reaction;
        if (reaction_type?.reaction_type === Reactions.HAPPY) {
            return (
                <span className={styles.rootReactionsItemHappy}>
                    <span> {reaction_type?.icon}</span>{' '}
                    {/*{reaction_type?.reaction_type.toUpperCase()}{' '}*/}
                </span>
            );
        } else if (reaction_type?.reaction_type === Reactions.LOVE) {
            return (
                <span className={styles.rootReactionsItemHeart}>
                    <span> {reaction_type?.icon}</span>
                </span>
            );
        } else if (reaction_type?.reaction_type === Reactions.CHEER) {
            return (
                <span className={styles.rootReactionsItemCheer}>
                    {' '}
                    <span>{reaction_type?.icon}</span>
                </span>
            );
        } else if (reaction_type?.reaction_type === Reactions.CLAP) {
            return (
                <span className={styles.rootReactionsItemClap}>
                    <span> {reaction_type?.icon}</span>
                </span>
            );
        } else {
            return (
                <span className={styles.rootReactionsItemBtnText}>
                    {' '}
                    <HeartBordered />
                </span>
            );
        }
    }, [post?.your_reaction]);

    const handlePostComment = useCallback(
        async (
            e:
                | React.MouseEvent<HTMLDivElement>
                | React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
            parentCmdId?: string,
        ) => {
            const id = isEditComment.length > 0 ? isEditComment : e.currentTarget.id;
            let payload;
            let method: 'POST' | 'PATCH';
            let url;

            if (isEditComment) {
                method = 'PATCH';
                if (reply?.message) {
                    payload = { message: reply.message, parent_comment: parentCmdId };
                } else {
                    payload = { message: editMessage.message };
                }
                url = `${EndPoints.FEED_APPRECIATIONS}/${id}/comment-op`;
            } else {
                method = 'POST';
                if (reply?.message) {
                    payload = { message: reply.message, parent_comment: parentCmdId };
                } else {
                    payload = { message: message.message };
                }
                url = `${EndPoints.FEED_APPRECIATIONS}/${id}/comments`;
            }
            const [res, err] = await makeApiRequest<Comment>({
                url: url,
                method: method,
                requestConfig: {
                    data: payload,
                },
            });
            if (res) {
                if (!post?.id) return;
                if (!isEditComment) {
                    if (parentCmdId) {
                        setReplyComments((prev) => {
                            // if (!openReply) return prev;
                            if (!prev)
                                return {
                                    count: 1,
                                    next: '',
                                    previous: '',
                                    results: {
                                        [parentCmdId]: [res],
                                    },
                                };
                            return {
                                ...prev,
                                count: prev?.count + 1,
                                results: {
                                    ...prev?.results,
                                    [parentCmdId]: [res, ...(prev.results?.[parentCmdId] || [])],
                                },
                            };
                        });
                        setComments((prev) => {
                            if (!prev) return;
                            const response = prev?.results?.[post?.id]?.map((com) => {
                                if (com.id === parentCmdId) {
                                    return {
                                        ...com,
                                        replies_count: com?.replies_count + 1,
                                    };
                                } else {
                                    return com;
                                }
                            });
                            return {
                                ...prev,
                                results: {
                                    ...(prev?.results ?? []),
                                    [post?.id ?? '']: response || [],
                                },
                            };
                        });
                        setIsReply('');
                    } else {
                        setComments((prev) => {
                            if (!prev)
                                return {
                                    count: 1,
                                    next: '',
                                    previous: '',
                                    results: { [post?.id]: [{ ...res }] },
                                };
                            return {
                                ...prev,
                                count: prev?.count + 1,
                                results: {
                                    ...prev.results,
                                    [post.id]: [res, ...(prev.results?.[post?.id] || [])],
                                },
                            };
                        });
                        setCommentCount((prv) => (prv ?? 0) + 1);
                    }
                    setMessage({ message: '' });
                } else {
                    if (parentCmdId) {
                        setReplyComments((prev) => {
                            if (!prev) return prev;

                            const response = prev?.results?.[parentCmdId]?.map((com) => {
                                if (com.id === id) {
                                    return {
                                        ...com,
                                        message: res?.message,
                                    };
                                } else {
                                    return com;
                                }
                            });

                            return {
                                ...prev,
                                results: {
                                    ...prev?.results,
                                    [parentCmdId]: response,
                                },
                            };
                        });
                    } else {
                        setComments((prev) => {
                            if (!prev) return;
                            const response = prev?.results?.[post?.id]?.map((com) => {
                                if (com.id === id) {
                                    return {
                                        ...com,
                                        message: res?.message,
                                    };
                                } else {
                                    return com;
                                }
                            });
                            return {
                                ...prev,
                                results: {
                                    ...(prev?.results ?? []),
                                    [post?.id ?? '']: response || [],
                                },
                            };
                        });
                    }
                    setIsEditComment('');
                    setEditMessage({ message: '' });
                }
                setReply({ message: '' });
                setIsCommentOpen(true);
            } else {
                console.log(err);
            }
        },
        [editMessage.message, isEditComment, message.message, post?.id, reply.message],
    );

    const handleOpenComments = useCallback(
        async (id?: string) => {
            if (comments && !comments?.next) return;
            const page = (comments?.results?.[id ?? commentOpenId]?.length ?? 0) / 10 + 1;
            if (page !== Number(page)) return;
            setCommentsLoading(true);
            const [res, err] = await makeApiRequest<ApiResponse<Comment>>({
                url: `${EndPoints.FEED_APPRECIATIONS}/${post?.id}/comments`,
                requestConfig: {
                    params: {
                        page,
                    },
                },
            });
            if (res) {
                if (page > 1) {
                    setComments((prev) => {
                        if (!post?.id) return prev;
                        if (!prev)
                            return {
                                ...res,
                                results: {
                                    [post?.id]: res.results,
                                },
                            };
                        return {
                            ...res,
                            results: {
                                ...prev?.results,
                                [post?.id ?? '']: [...prev?.results?.[post?.id], ...res?.results],
                            },
                        };
                    });
                } else {
                    setComments((prev) => {
                        if (!post?.id) return prev;
                        if (!prev)
                            return {
                                ...res,
                                results: {
                                    [post?.id]: res.results,
                                },
                            };
                        return {
                            ...res,
                            results: {
                                ...prev?.results,
                                [post?.id ?? '']: res?.results,
                            },
                        };
                    });
                }
            } else {
                Notification.error(getErrorMessage(err) as string);
            }
            setCommentsLoading(false);
        },
        [commentOpenId, comments, post?.id],
    );

    const handleLikedUnliked = useCallback(
        async (id: string, parentCmdId?: string) => {
            const [res, err] = await makeApiRequest<{ message: '' }>({
                url: `${EndPoints.FEED_APPRECIATIONS}/${id}/like-unlike`,
                method: 'POST',
            });
            if (!err) {
                const isLiked = !res?.message.includes('removed');
                if (parentCmdId) {
                    setReplyComments((prev) => {
                        if (!prev) return;
                        const response = prev?.results?.[parentCmdId]?.map((com) => {
                            if (com.id === id) {
                                return {
                                    ...com,
                                    is_liked: isLiked,
                                    likes_count: com.likes_count + (isLiked ? 1 : -1),
                                };
                            } else {
                                return com;
                            }
                        });
                        return {
                            ...prev,
                            results: {
                                ...prev?.results,
                                [parentCmdId]: response || [],
                            },
                        };
                    });
                } else {
                    setComments((prev) => {
                        if (!prev) return;
                        const response = prev?.results?.[post?.id ?? '']?.map((com) => {
                            if (com.id === id) {
                                return {
                                    ...com,
                                    is_liked: isLiked,
                                    likes_count: com.likes_count + (isLiked ? 1 : -1),
                                };
                            } else {
                                return com;
                            }
                        });
                        return {
                            ...prev,
                            results: {
                                ...prev?.results,
                                [post?.id ?? '']: response || [],
                            },
                        };
                    });
                }
            } else if (err) {
                Notification.error(getErrorMessage(err) as string);
            }
        },
        [post?.id],
    );

    const handleEditComment = useCallback(async (id: string, message: string) => {
        setIsEditComment(id);
        setEditMessage({ message: message });
    }, []);

    const handleDeleteComment = useCallback(
        async (id: string, parentCmdId?: string) => {
            const [res, err] = await makeApiRequest({
                url: `${EndPoints.FEED_APPRECIATIONS}/${id}/comment-op`,
                method: 'DELETE',
            });
            if (!err) {
                Notification.success('Delete Successfully');
                if (parentCmdId) {
                    setReplyComments((prev) => {
                        if (!prev) return prev;

                        const response = prev?.results?.[parentCmdId]?.filter(
                            (com) => com?.id !== id,
                        );
                        return {
                            ...prev,
                            count: prev?.count - 1,
                            results: {
                                ...prev?.results,
                                [parentCmdId]: response,
                            },
                        };
                    });
                } else {
                    setComments((prev) => {
                        if (!prev) return;
                        const response = prev?.results?.[post?.id ?? '']?.filter((com) => {
                            if (com.id !== id) {
                                return com;
                            }
                        });
                        return {
                            ...prev,
                            next: response?.length <= 10 ? '' : prev.next,
                            results: {
                                ...prev?.results,
                                [post?.id ?? '']: response || [],
                            },
                        };
                    });
                    setCommentCount((prv) => (prv ?? 0) - 1);
                }
            }
        },
        [post?.id],
    );

    const handlePopOverOpen = useCallback(
        (id: string) => {
            if (popOver) setPopOver('');
            else setPopOver(id);
        },
        [popOver],
    );

    const handleInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setMessage({ message: value });
    }, []);

    const handleClosePopup = useCallback(() => {
        setOpenShare(false);
    }, []);

    const handleReactedUser = useCallback(() => {
        setPopup(true);
    }, []);

    const fetchReplies = useCallback(async () => {
        const [res] = await makeApiRequest<ApiResponse<Comment>>({
            url: `${EndPoints.FEED_APPRECIATIONS}/${openReply}/comments`,
            requestConfig: {
                params: {
                    reply: true,
                },
            },
        });
        if (res) {
            // if (page > 1) {
            setReplyComments((prev) => {
                if (!openReply) return prev;
                if (!prev)
                    return {
                        ...res,
                        results: {
                            [openReply]: res.results,
                        },
                    };
                return {
                    ...res,
                    results: {
                        ...prev?.results,
                        [openReply ?? '']: res?.results,
                    },
                };
            });
            // } else {
            //     setReplyComments((prev) => {
            //         if (!post?.id) return prev;
            //         if (!prev)
            //             return {
            //                 ...res,
            //                 results: {
            //                     [post?.id]: res.results,
            //                 },
            //             };
            //         return {
            //             ...res,
            //             results: {
            //                 ...prev?.results,
            //                 [post?.id ?? '']: res?.results,
            //             },
            //         };
            //     });
            // }
        }
    }, [openReply]);

    useEffect(() => {
        if (fetchNext) {
            void handleOpenComments(post?.id);
        }
    }, [fetchNext, handleOpenComments, post?.id]);

    useEffect(() => {
        if (openReply) {
            void fetchReplies();
        }
    }, [openReply]);

    useEffect(() => {
        // if (newAppreciation) {
        //     setUpdatedPost(newAppreciation as AppreciationPost);
        //     setNewAppreciation(null);
        // }
        if (commentData && post?.id) {
            setComments((prev) => {
                if (!prev)
                    return {
                        count: 1,
                        next: '',
                        previous: '',
                        results: { [post?.id]: [{ ...commentData }] },
                    };
                return {
                    ...prev,
                    count: prev?.count + 1,
                    results: {
                        ...prev.results,
                        [post?.id]: [commentData, ...(prev.results?.[post?.id] || [])],
                    },
                };
            });
            setCommentCount((prv) => (prv ?? 0) + 1);
            setUpdatedPost((prv) => {
                if (!prv) return { ...post, comments_count: 1 };
                return {
                    ...prv,
                    comments_count: prv?.comments_count + 1,
                };
            });
        }
    }, [commentData, post]);

    if (prop.isEdit) {
        return <FeedCardDetail {...prop} />;
    }

    return (
        <>
            <Card
                className={cx(styles.root, { [styles.rootExpand]: isCommentOpen })}
                style={{ backgroundColor: prop?.backgroundColor }}
            >
                <FeedCardDetail {...prop} post={post} />
                {/*<div styles.root></div>*/}
                <div className={styles.rootReactions}>
                    <div className={cx(styles.rootReactionsItem, styles.rootReactionsCounts)}>
                        <div id={post?.id} className={styles.rootReactionsItemLeft}>
                            {/*<div*/}
                            {/*    className={cx(*/}
                            {/*        styles.rootReactionsItemPop,*/}
                            {/*        styles.rootReactionsItemBottom,*/}
                            {/*    )}*/}
                            {/*>*/}
                            {/*    {post?.reacted_users?.map((reaction) => (*/}
                            {/*        <span*/}
                            {/*            key={reaction?.id}*/}
                            {/*            className={styles.rootReactionsItemPopItem}*/}
                            {/*        >*/}
                            {/*            /!*{reaction.profile_image}*!/*/}
                            {/*            /!*<Image src={reaction?.profile_image} alt={'profile'} />*!/*/}
                            {/*            <UserAvatar*/}
                            {/*                name={reaction?.name}*/}
                            {/*                profile_image={*/}
                            {/*                    user?.id === reaction?.id*/}
                            {/*                        ? (userImage ?? reaction?.profile_image)*/}
                            {/*                        : reaction?.profile_image*/}
                            {/*                }*/}
                            {/*            />*/}
                            {/*        </span>*/}
                            {/*    ))}*/}
                            {/*</div>*/}

                            {/*<p onClick={handleReactedUser}>*/}
                            {/*    {(post?.reactions_count ?? 0) <= 4 ? (*/}
                            {/*        <>*/}
                            {/*            {post?.reactions_count ?? 0}{' '}*/}
                            {/*            {post?.reactions_count && post?.reactions_count > 1*/}
                            {/*                ? 'Reactions'*/}
                            {/*                : 'Reaction'}*/}
                            {/*        </>*/}
                            {/*    ) : (*/}
                            {/*        <>*/}
                            {/*            <span id={post?.id} style={{ cursor: 'pointer' }}>*/}
                            {/*                {Number(post?.reactions_count) - 4} others*/}
                            {/*            </span>*/}
                            {/*        </>*/}
                            {/*    )}*/}
                            {/*</p>*/}
                        </div>
                        {/*<span className={styles.rootReactionsItemComments}>*/}
                        {/*    {(commentCount ?? 0) > 1*/}
                        {/*        ? commentCount + ' comments'*/}
                        {/*        : (commentCount ?? 0) + ' comment'}*/}
                        {/*</span>*/}
                    </div>
                    <div className={styles.rootReactionsItem}>
                        {/*<Popover placement={'top'} isOpen={isOpen} onClose={() => setIsOpen(false)}>*/}
                        {/*    <Popover.Trigger>{myReaction}</Popover.Trigger>*/}
                        {/*    <Popover.Content className={styles.rootReactionsItemPop}>*/}
                        {/*        {prop?.reactions?.results?.map((reaction) => (*/}
                        {/*            <span*/}
                        {/*                id={`${reaction.id}_${prop.post?.id}_${reaction.name}`}*/}
                        {/*                key={reaction.id}*/}
                        {/*                onClick={handleReaction}*/}
                        {/*                className={cx({ [styles.rootReactionsItemPopItem]: false })}*/}
                        {/*                style={{ cursor: 'pointer' }}*/}
                        {/*            >*/}
                        {/*                {reaction.icon}*/}
                        {/*            </span>*/}
                        {/*        ))}*/}
                        {/*    </Popover.Content>*/}
                        {/*</Popover>*/}
                        <div className={styles.rootReactionsItemReact}>
                            <div className={styles.rootReactionsItemReaction}>
                                <span>{myReaction} </span>
                                <div className={styles.rootReactionsItemReactionHover}>
                                    {prop?.reactions?.results?.map((reaction) => (
                                        <span
                                            onClick={handleReaction}
                                            key={reaction?.id}
                                            id={`${reaction.id}_${prop.post?.id}_${reaction.name}`}
                                            className={cx({
                                                [styles.rootReactionsItemPopItem]: false,
                                            })}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            {reaction?.icon}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <span
                                className={styles.rootReactionsItemReactionCount}
                                onClick={handleReactedUser}
                                style={{ color: post?.your_reaction ? 'red' : 'black' }}
                            >
                                {(post?.reactions_count ?? 0) > 1
                                    ? post?.reactions_count + ' reactions'
                                    : (post?.reactions_count ?? 0) + ' reaction'}
                            </span>{' '}
                        </div>
                        <div className={styles.rootReactionsItemButtons}>
                            <span
                                onClick={() => {
                                    setIsCommentOpen((prv) => !prv);
                                    if (!isCommentOpen) {
                                        setIsReply('');
                                        setIsEditComment('');
                                    }
                                    if (!comments?.results?.[post?.id ?? commentOpenId])
                                        void handleOpenComments(post?.id ?? '');
                                }}
                                className={styles.rootReactionsItemButtonsComment}
                            >
                                <CommentImg />{' '}
                                <span className={styles.rootReactionsItemComments}>
                                    {(commentCount ?? 0) > 1
                                        ? commentCount + ' comments'
                                        : (commentCount ?? 0) + ' comment'}
                                </span>
                            </span>
                            {/* <Popover placement={'top-start'} isOpen={openShare}>
                                <Popover.Trigger>
                                    <span
                                        className={styles.rootReactionsItemButtonsShare}
                                        onClick={() => setOpenShare(!openShare)}
                                    >
                                        <Share />
                                    </span>
                                </Popover.Trigger>
                                <Popover.Content>
                                    <ShareComponent
                                        id={prop?.post?.id ?? ''}
                                        closePopup={handleClosePopup}
                                    />
                                </Popover.Content>
                            </Popover> */}
                        </div>
                    </div>
                </div>

                <div className={styles.rootComments}>
                    <div className={styles.rootCommentsInput}>
                        <UserAvatar
                            name={`${user?.first_name} ${user?.last_name}`}
                            profile_image={userImage ?? user?.profile_image}
                        />
                        <div className={styles.rootCommentsInputDiv}>
                            <TextInput
                                value={message.message}
                                onInput={handleInput}
                                placeholder={'Add a comment.....'}
                                onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                                    if (e.key === 'Enter') {
                                        void handlePostComment(e);
                                    }
                                }}
                                id={post?.id}
                            />
                            <div
                                className={styles.rootCommentsInputDivSend}
                                onClick={(e) => {
                                    setIsCommentOpen(true);
                                    void handlePostComment(e);
                                }}
                                id={post?.id}
                            >
                                <Send size={20} color="#67728a" />
                            </div>
                        </div>
                    </div>
                    {isCommentOpen && (
                        <>
                            {post?.id &&
                                comments?.results?.[post?.id]?.map((comment) => (
                                    <>
                                        <CommentCard
                                            key={comment.id}
                                            comment={comment}
                                            isEditComment={isEditComment}
                                            handleEditComment={handleEditComment}
                                            handleDeleteComment={handleDeleteComment}
                                            handleLikedUnliked={handleLikedUnliked}
                                            handlePostComment={handlePostComment}
                                            post={post}
                                            setIsReply={setIsReply}
                                            isReply={true}
                                            editMessage={editMessage}
                                            setEditMessage={setEditMessage}
                                            setLikePopup={setLikePopup}
                                            setOpenReply={setOpenReply}
                                        />
                                        {isReply === comment?.id && (
                                            <div className={styles.rootCommentsUsersReply}>
                                                <div className={styles.rootCommentsInput}>
                                                    <UserAvatar
                                                        name={user?.name}
                                                        profile_image={
                                                            userImage ?? user?.profile_image
                                                        }
                                                    />
                                                    <TextInput
                                                        value={reply.message}
                                                        onChange={(
                                                            e: React.ChangeEvent<HTMLInputElement>,
                                                        ) =>
                                                            setReply({
                                                                message: e.target.value,
                                                            })
                                                        }
                                                        placeholder="Add a reply....."
                                                        onKeyDown={(
                                                            e: React.KeyboardEvent<HTMLInputElement>,
                                                        ) => {
                                                            if (e.key === 'Enter') {
                                                                void handlePostComment(
                                                                    e,
                                                                    comment?.id,
                                                                );
                                                            }
                                                        }}
                                                        id={post?.id}
                                                    />
                                                    <div
                                                        className={styles.rootCommentsInputSend}
                                                        onClick={(e) =>
                                                            handlePostComment(e, comment?.id)
                                                        }
                                                        id={post?.id}
                                                    >
                                                        <Send />
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                        {replyComments?.results?.[comment?.id]?.map((reply) => (
                                            <div
                                                key={reply?.id}
                                                className={styles.rootCommentsUsersReply}
                                            >
                                                <CommentCard
                                                    key={reply.id}
                                                    comment={reply}
                                                    isEditComment={isEditComment}
                                                    handleEditComment={handleEditComment}
                                                    handleDeleteComment={handleDeleteComment}
                                                    handleLikedUnliked={handleLikedUnliked}
                                                    handlePostComment={handlePostComment}
                                                    post={post}
                                                    setIsReply={setIsReply}
                                                    setOpenReply={setOpenReply}
                                                    editMessage={editMessage}
                                                    setEditMessage={setEditMessage}
                                                    setLikePopup={setLikePopup}
                                                />
                                            </div>
                                        ))}
                                    </>
                                ))}

                            {comments?.next && (
                                <div>
                                    <Button
                                        isLoading={commentsLoading}
                                        onClick={() => handleOpenComments(post?.id)}
                                    >
                                        Load more...
                                    </Button>
                                </div>
                            )}

                            {commentsLoading && (
                                <div className={styles.rootCommentsLoading}>
                                    <Loader />
                                </div>
                            )}
                            {!commentsLoading &&
                                post?.id &&
                                !comments?.results?.[post?.id]?.length && (
                                    <div className={styles.rootCommentsLoading}>
                                        <p>No comments yet. Be the first to comment!</p>
                                    </div>
                                )}
                        </>
                    )}
                </div>
            </Card>
            <Modal
                className={styles.modal}
                size={'450px'}
                title={'Reactions'}
                position={'top'}
                isShown={popup}
                onClose={() => setPopup(false)}
            >
                <UserReactionPopup id={post?.id} />
            </Modal>

            <Modal
                size={'450px'}
                title={'Likes'}
                position={'top'}
                isShown={Boolean(likePopup)}
                onClose={() => setLikePopup('')}
            >
                <UserReactionPopup comment={true} id={likePopup} />
            </Modal>
        </>
    );
};

export default FeedCard;
