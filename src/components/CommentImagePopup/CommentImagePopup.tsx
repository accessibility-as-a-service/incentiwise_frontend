import Image from 'next/image';
import React, { useCallback, useRef, useState } from 'react';
import styles from './CommentImagePopup.module.scss';
import { ApiResponse, AppreciationPost, Comment, ReactionRes } from '@common/types/apiDataTypes';
import UserName from '@components/UserName/UserName';
import { formatTime, getErrorMessage } from '@common/utils';
import CommentIcon from '@assets/ic-comment.svg';
import Send from '@assets/ic-send.svg';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import userStore from '@store/userStore';
import UserAvatar from '@components/UserAvatar/userAvatar';
import { Popover, Spinner, TextInput, Tooltip } from '@contentful/f36-components';
import Loader from '@components/Loader/Loader';
import Notification from '@components/Notification';
import LeftArrow from '@assets/ic-arrow-left.svg';
import RightArrow from '@assets/ic-arrow-right.svg';
import feedStore from '@store/feedStore';

interface Props {
    images: string[] | undefined;
    post: AppreciationPost | undefined;
}

const CommentImagePopup: React.FC<Props> = ({ images, post }) => {
    const scrollRef = useRef<HTMLDivElement | null>(null);
    const setNewAppreciation = feedStore((state) => state.setNewAppreciation);
    const setCommentData = feedStore((state) => state.setComment);

    const user = userStore((state) => state?.user);

    const [isEditComment, setIsEditComment] = useState('');
    const [message, setMessage] = useState({ message: '' });
    const [editMessage, setEditMessage] = useState({ message: '' });
    const [isReply, setIsReply] = useState('');
    const [commentCount, setCommentCount] = useState(post?.comments_count);
    const [reactionLoading, setReactionLoading] = useState(false);
    const [isOpen, setIsOpen] = React.useState(false);
    const [updatedPost, setUpdatedPost] = useState<AppreciationPost>();
    const [comments, loading, error, setComments] = useApi<ApiResponse<Comment>>({
        url: EndPoints.FEED_APPRECIATIONS + '/' + post?.id + '/comments',
    });

    const appPost = updatedPost ?? post;

    const [reactions] = useApi<ReactionRes>({
        method: 'GET',
        url: EndPoints.NEW_FEED_APPRECIATIONS_REACT,
    });

    const handleInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setMessage({ message: value });
    }, []);

    // const handleOpenComments = useCallback(
    //     async (id?: string) => {
    //         if (comments && !comments?.next) return;
    //         const page = (comments?.results?.[id ?? commentOpenId]?.length ?? 0) / 10 + 1;
    //         if (page !== Number(page)) return;
    //         setCommentsLoading(true);
    //         const [res, err] = await makeApiRequest<ApiResponse<Comment>>({
    //             url: EndPoints.FEED_APPRECIATIONS + '/' + post?.id + '/comments',
    //             requestConfig: {
    //                 params: {
    //                     page,
    //                 },
    //             },
    //         });
    //         if (res) {
    //             if (page > 1) {
    //                 setComments((prev) => {
    //                     if (!post?.id) return prev;
    //                     if (!prev)
    //                         return {
    //                             ...res,
    //                             results: {
    //                                 [post?.id]: res.results,
    //                             },
    //                         };
    //                     return {
    //                         ...res,
    //                         results: {
    //                             ...prev?.results,
    //                             [post?.id ?? '']: [...prev?.results?.[post?.id], ...res?.results],
    //                         },
    //                     };
    //                 });
    //             } else {
    //                 setComments((prev) => {
    //                     if (!post?.id) return prev;
    //                     if (!prev)
    //                         return {
    //                             ...res,
    //                             results: {
    //                                 [post?.id]: res.results,
    //                             },
    //                         };
    //                     return {
    //                         ...res,
    //                         results: {
    //                             ...prev?.results,
    //                             [post?.id ?? '']: res?.results,
    //                         },
    //                     };
    //                 });
    //             }
    //         } else {
    //             Notification.error(getErrorMessage(err) as string);
    //         }
    //         setCommentsLoading(false);
    //     },
    //     [commentOpenId, comments, post?.id],
    // );

    const handlePostComment = useCallback(
        async (
            e:
                | React.MouseEvent<HTMLDivElement>
                | React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
        ) => {
            const id = isEditComment.length > 0 ? isEditComment : e.currentTarget.id;
            let payload;
            let method: 'POST' | 'PATCH';
            let url;

            if (isEditComment) {
                method = 'PATCH';
                payload = { message: editMessage.message };
                url = EndPoints.FEED_APPRECIATIONS + `/${id}/comment-op`;
            } else {
                method = 'POST';
                payload = { message: message.message };
                url = EndPoints.FEED_APPRECIATIONS + `/${id}/comments`;
            }

            const [res, err] = await makeApiRequest<Comment>({
                url: url,
                method: method,
                requestConfig: {
                    data: payload,
                },
            });
            if (res) {
                if (!appPost?.id || !res) return;
                if (!isEditComment) {
                    setComments((prev) => {
                        if (!prev)
                            return {
                                count: 1,
                                next: '',
                                previous: '',
                                results: [res],
                            };
                        return {
                            ...prev,
                            count: prev?.count + 1,
                            results: [res, ...prev.results],
                        };
                    });
                    setCommentData(res);
                    setCommentCount((prv) => (prv ?? 0) + 1);
                    setMessage({ message: '' });
                } else {
                    setComments((prev) => {
                        if (!prev) return;
                        const response = prev?.results?.map((com) => {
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
                            results: [...response],
                        };
                    });
                    setIsEditComment('');
                    setEditMessage({ message: '' });
                }
            } else {
                console.log(err);
            }
        },
        [
            isEditComment,
            editMessage.message,
            message.message,
            appPost?.id,
            setComments,
            setCommentData,
        ],
    );

    const handleLikedUnliked = useCallback(
        async (id: string) => {
            const [res, err] = await makeApiRequest<{ message: '' }>({
                url: EndPoints.FEED_APPRECIATIONS + '/' + id + '/like-unlike',
                method: 'POST',
            });
            if (res) {
                const isLiked = !res?.message.includes('removed');
                setComments((prev) => {
                    if (!prev) return;
                    const response = prev?.results?.map((com) => {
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
                        results: [...response],
                    };
                });
            } else if (err) {
                Notification.error(getErrorMessage(err) as string);
            }
        },
        [setComments],
    );

    const handleReaction = useCallback(
        async (e: React.MouseEvent<HTMLSpanElement>) => {
            setIsOpen(false);
            setReactionLoading(true);
            const [reaction, id] = e.currentTarget.id.split('_');
            const reaction_type = appPost?.your_reaction?.reaction_type_id;
            const reactionPayload = reaction_type === reaction ? undefined : reaction;
            const [res] = await makeApiRequest<AppreciationPost>({
                url:
                    EndPoints.FEED_APPRECIATIONS +
                    `/${id}/${reactionPayload ? 'react' : 'un-react'}/`,
                method: 'POST',
                requestConfig: {
                    data: { reaction_type: reactionPayload },
                },
            });
            if (res && appPost) {
                setUpdatedPost(res);
                setNewAppreciation(res);
            } else {
                Notification.error(`Failed to ${reactionPayload ? 'react' : 'remove reaction'}`);
            }
            setIsOpen(false);
            setReactionLoading(false);
        },
        [appPost, setNewAppreciation],
    );

    const handleScrollImage = useCallback((name: string) => {
        if (scrollRef.current) {
            if (name === 'right') {
                scrollRef.current?.scrollTo({
                    left: scrollRef.current.scrollLeft + 700,
                    behavior: 'smooth',
                });
            } else {
                scrollRef.current?.scrollTo({
                    left: scrollRef.current.scrollLeft - 700,
                    behavior: 'smooth',
                });
            }
        }
    }, []);

    return (
        <div className={styles.root}>
            <div ref={scrollRef} className={styles.rootGrid}>
                {(images?.length ?? 0) > 2 && (
                    <span
                        onClick={() => handleScrollImage('left')}
                        className={styles.rootGridLeftarr}
                    >
                        <LeftArrow />
                    </span>
                )}
                {images &&
                    images?.map((img, idx) => (
                        <div key={idx} className={styles.rootGridImg}>
                            <Image src={img ?? ''} alt={'image'} width={500} height={500} />
                        </div>
                    ))}
                {(images?.length ?? 0) > 2 && (
                    <span
                        onClick={() => handleScrollImage('right')}
                        className={styles.rootGridRightarr}
                    >
                        <RightArrow />
                    </span>
                )}
            </div>
            <div className={styles.rootComments}>
                <div className={styles.rootCommentsSender}>
                    <UserName
                        name={appPost?.sender?.name}
                        id={appPost?.sender?.id}
                        isImage={true}
                        image={appPost?.sender?.profile_image}
                    />
                    <span className={styles.rootCommentsSenderText}>appreciates</span>
                    <UserName
                        name={appPost?.recipients?.[0]?.name}
                        id={appPost?.recipients?.[0]?.id}
                        isImage={true}
                        image={appPost?.recipients?.[0]?.profile_image}
                    />
                    {(appPost?.recipients?.length ?? 0) > 1 && (
                        <Tooltip
                            placement={'bottom'}
                            content={appPost?.recipients?.map((re) => re?.name).join(',')}
                        >
                            <span className={styles.rootTopHeaderLeftCenterMore}>2 more</span>
                        </Tooltip>
                    )}
                </div>
                <div className={styles.rootCommentsCreated}>
                    <span>{formatTime(appPost?.created_at ?? '')}</span>
                </div>
                <span className={styles.rootCommentsLine}> </span>
                <div className={styles.rootCommentsOp}>
                    <div>
                        {(appPost?.reactions_count ?? 0) <= 4 ? (
                            <>
                                <Popover
                                    placement={'top'}
                                    isOpen={isOpen}
                                    onClose={() => setIsOpen(false)}
                                >
                                    <Popover.Trigger>
                                        <span
                                            className={styles.rootCommentsOpReactions}
                                            onClick={() => setIsOpen(!isOpen)}
                                        >
                                            {reactionLoading ? (
                                                <>
                                                    <Spinner />
                                                </>
                                            ) : (
                                                <>{appPost?.your_reaction?.icon} </>
                                            )}
                                            {appPost?.reactions_count ?? 0}{' '}
                                            {appPost?.reactions_count &&
                                            appPost?.reactions_count > 1
                                                ? 'reactions'
                                                : 'reaction'}
                                        </span>
                                    </Popover.Trigger>
                                    <Popover.Content
                                        className={styles.rootCommentsOpReactionsIcons}
                                    >
                                        {reactions?.results?.map((reaction) => (
                                            <span
                                                id={`${reaction.id}_${appPost?.id}_${reaction.name}`}
                                                key={reaction.id}
                                                onClick={handleReaction}
                                                className={styles.rootCommentsOpReactionsIconsIc}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                {reaction.icon}
                                            </span>
                                        ))}
                                    </Popover.Content>
                                </Popover>
                                {/*{appPost?.your_reaction?.icon}*/}
                            </>
                        ) : (
                            <>
                                <span id={appPost?.id} style={{ cursor: 'pointer' }}>
                                    {Number(appPost?.reactions_count) - 4} others
                                </span>
                            </>
                        )}
                    </div>
                    <span className={styles.rootCommentsOpComments}>
                        <CommentIcon />
                        {(commentCount ?? 0) > 1
                            ? commentCount + ' comments'
                            : (commentCount ?? 0) + ' comment'}
                    </span>
                </div>
                {/*<div className={styles.rootReactionsItem}>*/}
                {/*    <Popover placement={'top'} isOpen={isOpen} onClose={() => setIsOpen(false)}>*/}
                {/*        <Popover.Trigger>{myReaction}</Popover.Trigger>*/}
                {/*        <Popover.Content className={styles.rootReactionsItemPop}>*/}
                {/*            {reactions?.results?.map((reaction) => (*/}
                {/*                <span*/}
                {/*                    id={`${reaction.id}_${appPost?.id}_${reaction.name}`}*/}
                {/*                    key={reaction.id}*/}
                {/*                    onClick={handleReaction}*/}
                {/*                    className={cx({ [styles.rootReactionsItemPopItem]: false })}*/}
                {/*                    style={{ cursor: 'pointer' }}*/}
                {/*                >*/}
                {/*                    {reaction.icon}*/}
                {/*                </span>*/}
                {/*            ))}*/}
                {/*        </Popover.Content>*/}
                {/*    </Popover>*/}
                {/*</div>*/}
                <span className={styles.rootCommentsLine}></span>
                <div className={styles.rootCommentsUser}>
                    {comments?.results.map((comment) => (
                        <>
                            <div key={comment?.id} className={styles.rootCommentsUserComment}>
                                <UserName
                                    name={comment?.user_details?.name}
                                    id={comment?.user_details?.id}
                                    image={comment?.user_details?.profile_image}
                                    isImage={true}
                                    email={comment?.user_details?.email}
                                />
                                <div className={styles.rootCommentsUserMessage}>
                                    <span>{comment?.message}</span>
                                    <span>
                                        <span
                                            onClick={() => handleLikedUnliked(comment.id)}
                                            style={{
                                                color: comment?.is_liked ? 'red' : '',
                                            }}
                                        >
                                            Like
                                        </span>
                                        {comment?.likes_count > 0 && (
                                            <>
                                                {' '}
                                                ❤️ <span>{comment?.likes_count}</span>
                                            </>
                                        )}
                                        {/*<span onClick={() => setIsReply(comment?.id)}>Reply</span>*/}
                                    </span>
                                    {/*{isReply !== comment?.id && (*/}
                                    {/*)}*/}
                                </div>
                            </div>
                        </>
                    ))}
                    {loading && (
                        <div className={styles.rootCommentsUserLoading}>
                            <Loader />
                        </div>
                    )}
                    {!comments?.results?.length && (
                        <div className={styles.rootCommentsUserLoading}>
                            <span>No comment for this post</span>
                        </div>
                    )}
                </div>
                <div className={styles.rootCommentsInput}>
                    <UserAvatar
                        name={`${user?.first_name} ${user?.last_name}`}
                        profile_image={user?.profile_image}
                    />
                    <TextInput
                        autoComplete={'off'}
                        value={message.message}
                        onInput={handleInput}
                        placeholder={'Add a comment.....'}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                void handlePostComment(e);
                            }
                        }}
                        id={appPost?.id}
                    />
                    <div
                        className={styles.rootCommentsInputSend}
                        onClick={(e) => {
                            void handlePostComment(e);
                        }}
                        id={appPost?.id}
                    >
                        {/*<Button>*/}
                        <Send />
                        {/*</Button>*/}
                    </div>
                </div>
            </div>
        </div>
    );
};
export default CommentImagePopup;
