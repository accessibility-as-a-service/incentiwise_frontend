import { ApiResponse, ReactionUser } from '@common/types/apiDataTypes';
import styles from './UserReactionPopup.module.scss';
import IcUser from '/public/assets/ic-user-placeholder.webp';
import Image from 'next/image';
import miscStore from '@store/miscStore';
import useInfinityScrolling from '@hooks/infiniteScrolling';
import { useCallback, useEffect, useRef, useState } from 'react';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import { Spinner } from '@contentful/f36-components';
import Loader from '@components/Loader/Loader';
import AvatarPalceholder from '@components/AvatarPlaceholder/AvatarPalceholder';
import userStore from '@store/userStore';

interface Props {
    id?: string | undefined;
    comment?: boolean;
}

const UserReactionPopup = ({ id, comment = false }: Props) => {
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);

    const fetchNext = miscStore((state) => state.fetchNext);
    const setFetchNext = miscStore((state) => state.setFetchNext);
    const userImage = miscStore((state) => state.userImage);
    const user = userStore((state) => state.user);

    useInfinityScrolling({ scrollContainerRef, fetchNext, setFetchNext });

    const [userReaction, setUserReaction] = useState<ApiResponse<ReactionUser> | null>(null);
    const [loading, setLoading] = useState(false);
    const [reactLoading, setReactLoading] = useState(false);

    const fetchReactions = useCallback(async () => {
        let pageNo = 1;
        if (userReaction) {
            const pageParam = userReaction?.next?.split('page=')[1];
            const pp = pageParam?.split('&')[0];
            pageNo = Number(pp);
            if (!pageNo) return;
            setLoading(true);
        }
        const url = comment
            ? EndPoints.FEED_APPRECIATIONS + `/${id}/like-unlike`
            : EndPoints.FEED_APPRECIATIONS_REACTION_USERS;

        const [reactUser] = await makeApiRequest<ApiResponse<ReactionUser>>({
            url: url,
            requestConfig: { params: { id: id, page: pageNo } },
        });
        if (reactUser) {
            if (pageNo > 1) {
                setUserReaction((prv) => {
                    if (!prv) return prv;
                    return {
                        ...prv,
                        ...reactUser,
                        results: [...prv?.results, ...reactUser?.results],
                    };
                });
            } else {
                setUserReaction(reactUser);
            }
        }
        setLoading(false);
        setFetchNext(false);
        setReactLoading(false);
    }, [id, setFetchNext, userReaction]);

    useEffect(() => {
        if (fetchNext && userReaction) {
            void fetchReactions();
        }
    }, [fetchNext, userReaction]);

    useEffect(() => {
        setReactLoading(true);
        void fetchReactions();
    }, []);

    return (
        <div ref={scrollContainerRef} className={styles.root}>
            {reactLoading && <Loader />}
            {userReaction?.results?.map((reaction, idx) => (
                <div key={idx} className={styles.rootBody}>
                    <div className={styles.rootBodyImage}>
                        {reaction?.user_details?.profile_image || reaction?.user?.profile_image ? (
                            <Image
                                width={50}
                                height={50}
                                alt={'profile'}
                                src={
                                    user?.id === reaction?.user?.id
                                        ? (userImage ??
                                          reaction?.user_details?.profile_image ??
                                          reaction?.user?.profile_image ??
                                          IcUser.src)
                                        : (reaction?.user_details?.profile_image ??
                                          reaction?.user?.profile_image ??
                                          IcUser.src)
                                }
                            />
                        ) : (
                            <AvatarPalceholder
                                name={reaction?.user_details?.name ?? reaction?.user?.name}
                            />
                        )}
                        <span
                            style={{ position: 'absolute', bottom: '5px', right: '-5px' }}
                            className={styles.rootBodyIcon}
                        >
                            {reaction?.reaction_icon ?? '❤'}
                        </span>
                    </div>
                    <div className={styles.rootBodyDetails}>
                        <span className={styles.rootBodyDetailsName}>
                            {reaction?.user_details?.name ?? reaction?.user?.name}
                        </span>
                        <span className={styles.rootBodyDetailsJob}>
                            {reaction?.user_details?.name ?? reaction?.user?.name}
                        </span>
                    </div>
                </div>
            ))}

            {loading && (
                <div className={styles.rootLoading}>
                    <Spinner variant={'primary'} size={'large'} />
                </div>
            )}
        </div>
    );
};
export default UserReactionPopup;
