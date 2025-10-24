import React, { useCallback, useState } from 'react';
import styles from '../../app/feed/FeedContainer/FeedCard/FeedCard.module.scss';
import { Paragraph, Popover, TextInput } from '@contentful/f36-components';
import Send from '@assets/ic-send.svg';
import UserName from '@components/UserName/UserName';
import { formatTime } from '@common/utils';
import { MoreHorizontalIcon } from '@contentful/f36-icons';
import userStore from '@store/userStore';
import { AppreciationPost, Comment } from '@common/types/apiDataTypes';
import miscStore from '@store/miscStore';

interface Props {
    comment: Comment;
    isEditComment: string;
    isReply?: boolean;
    setIsReply: (value: string) => void;
    editMessage: { message: string };
    post?: AppreciationPost;
    handlePostComment: (
        e:
            | React.MouseEvent<HTMLDivElement>
            | React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
        parentCmdId?: string,
    ) => void;
    handleEditComment: (id: string, message: string) => void;
    handleDeleteComment: (id: string, parentCmdId?: string) => void;
    handleLikedUnliked: (id: string, parentCmdId?: string) => void;
    setEditMessage: (arg: { message: string }) => void;
    setLikePopup: (value: string) => void;
    setOpenReply: (value: string) => void;
}

const CommentCard: React.FC<Props> = ({
    handlePostComment,
    post,
    comment,
    handleEditComment,
    handleDeleteComment,
    isEditComment,
    handleLikedUnliked,
    setIsReply,
    isReply = false,
    editMessage,
    setEditMessage,
    setLikePopup,
    setOpenReply,
}) => {
    const user = userStore((state) => state.user);
    const userImage = miscStore((state) => state.userImage);

    const [popOver, setPopOver] = useState('');
    const handlePopOverOpen = useCallback(
        (id: string) => {
            if (popOver) setPopOver('');
            else setPopOver(id);
        },
        [popOver],
    );

    // const openLikedPopup = useCallback(async () => {
    //     setLikePopup()
    // }, []);

    return (
        <div>
            <div key={comment?.id} className={styles.rootCommentsUsers}>
                <div className={styles.rootCommentsUsersName}>
                    <UserName
                        name={comment?.user_details?.name}
                        id={''}
                        isImage={true}
                        email={comment?.user_details?.email}
                        image={
                            user?.id === comment?.user_details?.id
                                ? (userImage ?? comment?.user_details?.profile_image)
                                : comment?.user_details?.profile_image
                        }
                    />
                    <div className={styles.rootCommentsUsersNameIcon}>
                        <span>{formatTime(comment?.created_at)}</span>
                        {comment?.user_details?.id === user?.id && (
                            <Popover
                                isOpen={popOver === comment?.id}
                                onClose={() => handlePopOverOpen(comment?.id)}
                            >
                                <Popover.Trigger>
                                    <span onClick={() => handlePopOverOpen(comment?.id)}>
                                        <MoreHorizontalIcon size={'medium'} variant={'muted'} />
                                    </span>
                                </Popover.Trigger>
                                <Popover.Content className={styles.rootCommentsUsersNameIconPopup}>
                                    <Paragraph
                                        onClick={() =>
                                            handleEditComment(comment?.id, comment?.message)
                                        }
                                    >
                                        Edit comment
                                    </Paragraph>
                                    <Paragraph
                                        onClick={() =>
                                            handleDeleteComment(
                                                comment?.id,
                                                comment?.parent_comment,
                                            )
                                        }
                                    >
                                        Delete Comment
                                    </Paragraph>
                                </Popover.Content>
                            </Popover>
                        )}
                    </div>
                </div>
                <div className={styles.rootCommentsUsersMessage}>
                    {isEditComment === comment?.id ? (
                        <>
                            <div className={styles.rootCommentsInput}>
                                <TextInput
                                    value={editMessage.message}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                        setEditMessage({
                                            message: e.target.value,
                                        });
                                    }}
                                    placeholder={'Add a comment.....'}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            void handlePostComment(e, comment?.parent_comment);
                                        }
                                    }}
                                    id={post?.id}
                                />
                                <div
                                    className={styles.rootCommentsInputSend}
                                    onClick={(e) => handlePostComment(e, comment?.parent_comment)}
                                    id={post?.id}
                                >
                                    {/*<Button>*/}
                                    <Send />
                                    {/*</Button>*/}
                                </div>
                            </div>
                        </>
                    ) : (
                        <span title={comment?.message}>{comment?.message}</span>
                    )}
                </div>
                <div className={styles.rootCommentsUsersButtons}>
                    <span>
                        <span
                            onClick={() => handleLikedUnliked(comment.id, comment?.parent_comment)}
                            style={{
                                color: comment?.is_liked ? 'red' : '',
                            }}
                        >
                            Like
                        </span>
                        {comment?.likes_count > 0 && (
                            <>
                                {' '}
                                ❤️{' '}
                                <span onClick={() => setLikePopup(comment?.id)}>
                                    {comment?.likes_count}
                                </span>
                            </>
                        )}
                    </span>
                    {isReply && <span onClick={() => setIsReply(comment?.id)}> Reply</span>}
                    {comment?.replies_count > 0 && (
                        <>
                            <span
                                onClick={() => setOpenReply(comment?.id)}
                                className={styles.rootCommentsUsersButtonsReply}
                            >
                                {comment?.replies_count} reply
                            </span>
                        </>
                    )}
                </div>
            </div>
            {/*))}*/}
            {/*</div>*/}
        </div>
    );
};

export default CommentCard;
