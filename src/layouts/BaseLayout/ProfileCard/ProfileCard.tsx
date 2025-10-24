import React, { memo } from 'react';
import { Card } from '@contentful/f36-components';
import styles from './ProfileCard.module.scss';
import Avatar from '@components/UserAvatar/userAvatar';

const ProfileCard = () => {
    return (
        <Card className={styles.root}>
            <div className={styles.rootBody}>
                <Avatar profile_image="https://images.ctfassets.net/iq4lnigp6fgt/2EEEk92Kiz6KxREsjBLPAN/810d5a21650d91abad12e95da4cd3beb/2021-06_Everyone_is_Welcome_here_1_.png?fit=fill&f=top_left&w=100&h=100" />
                <div className={styles.rootBodyName}>
                    <span className={styles.rootBodyNameTop}>Welcome,</span>
                    <span className={styles.rootBodyNameBottom}>Narenda Modi</span>
                </div>
            </div>
            <div className={styles.rootFooter}>4,889 Points Available</div>
        </Card>
    );
};

export default memo(ProfileCard);
