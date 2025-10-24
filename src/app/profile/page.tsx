'use client';

import React, { useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeftIcon } from '@contentful/f36-icons';
import PageTitle from '@components/PageTitle/PageTitle';
import EditImage from './EditImage/EditImage';
import PersonalInformation from './PersonalInformation/PersonalInformation';
import YourPoints from '@components/YourPoints/YourPoints';
import YourBadges from '@components/YourBadges/YourBadges';
import Card from '@components/Card/Card';
import FeedContainer from '../feed/FeedContainer/FeedContainer';
import styles from './profile.module.scss';
import useInfinityScrolling from '@hooks/infiniteScrolling';
import feedStore from '@store/feedStore';
import userStore from '@store/userStore';
import useApi from '@hooks/makeApiRequest';
import { FeedResponse, ReactionRes } from '@common/types/apiDataTypes';
import { EndPoints } from '@common/enum';

const Page = () => {
    const router = useRouter();
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const user = userStore((state) => state.user);
    const fetchNext = feedStore((state) => state.fetchNext);
    const setFetchNext = feedStore((state) => state.setFetchNext);
    useInfinityScrolling({ scrollContainerRef, fetchNext, setFetchNext });

    const [feed, l, feedError, setFeed, refetch] = useApi<FeedResponse>({
        url: EndPoints.FEED_APPRECIATIONS,
        requestConfig: {
            params: {
                user: user?.id,
            },
        },
    });
    const [reactions] = useApi<ReactionRes>({
        method: 'GET',
        url: EndPoints.NEW_FEED_APPRECIATIONS_REACT,
    });

    return (
        <div ref={scrollContainerRef} className={styles.root}>
            <div className={styles.rootHeader}>
                <div className={styles.rootHeaderLeft}>
                    <button onClick={router.back} className={styles.rootHeaderLeftBackButton}>
                        <ChevronLeftIcon variant="muted" />
                        <span>Back</span>
                    </button>
                </div>
                <PageTitle
                    className={styles.rootHeaderTitle}
                    header={'Profile'}
                    subHeader={
                        'View your profile details, rewards, and recognitions all in one place.'
                    }
                />
            </div>
            <div className={styles.rootBody}>
                <div className={styles.rootBodyLeft}>
                    <EditImage className={styles.rootBodyLeftImage} />
                </div>
                <div className={styles.rootBodyRight}>
                    <Card className={styles.rootBodyRightParentCard}>
                        <PersonalInformation />
                        <section className={styles.rootSection}>
                            <YourPoints />
                            <YourBadges />
                        </section>
                        <FeedContainer
                            feed={feed}
                            setFeed={setFeed}
                            refetch={refetch}
                            id={user?.id}
                            l={l}
                            reactions={reactions}
                        />
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default Page;
