import React, { memo } from 'react';

import Card from '@components/Card/Card';
import { Avatar, AvatarGroup, Badge } from '@contentful/f36-components';
import styles from './ObjectiveCard.module.scss';
import ProgressSlider from '@components/ProgressSlider/ProgressSlider';
import { DoneIcon } from '@contentful/f36-icons';

interface ObjectiveCardProps {
    completed: boolean;
}

const ObjectiveCard: React.FC<ObjectiveCardProps> = ({ completed }) => {
    return (
        <div className={styles.root}>
            <header className={styles.rootHeader}>
                <span>TRACKING POINTS</span>
                <span>TEAM INITIATIVES</span>
            </header>
            <Card className={styles.rootBody}>
                <h3>80% of workforce showing qualities of sincerity</h3>
                <div className={styles.rootBodyTop}>
                    <div className={styles.rootBodyTags}>
                        <Badge variant={completed ? 'positive' : 'primary'}>ON TRACK</Badge>
                        <Badge variant="primary">Q3 24</Badge>
                    </div>
                    <AvatarGroup variant="stacked" className={styles.rootBodyAvatars}>
                        <Avatar
                            src="https://images.ctfassets.net/iq4lnigp6fgt/2EEEk92Kiz6KxREsjBLPAN/810d5a21650d91abad12e95da4cd3beb/2021-06_Everyone_is_Welcome_here_1_.png?fit=fill&f=top_left&w=100&h=100"
                            alt="Alex Taylor-Allister"
                        />
                        <Avatar
                            src="https://images.ctfassets.net/iq4lnigp6fgt/2EEEk92Kiz6KxREsjBLPAN/810d5a21650d91abad12e95da4cd3beb/2021-06_Everyone_is_Welcome_here_1_.png?fit=fill&f=top_left&w=100&h=100"
                            alt="Casey Lee"
                        />
                        <Avatar
                            src="https://images.ctfassets.net/iq4lnigp6fgt/2EEEk92Kiz6KxREsjBLPAN/810d5a21650d91abad12e95da4cd3beb/2021-06_Everyone_is_Welcome_here_1_.png?fit=fill&f=top_left&w=100&h=100"
                            alt="Tyler Brunnenberger"
                        />
                        <Avatar
                            src="https://images.ctfassets.net/iq4lnigp6fgt/2EEEk92Kiz6KxREsjBLPAN/810d5a21650d91abad12e95da4cd3beb/2021-06_Everyone_is_Welcome_here_1_.png?fit=fill&f=top_left&w=100&h=100"
                            alt="Yasemin Ahmed"
                        />
                        <Avatar
                            src="https://images.ctfassets.net/iq4lnigp6fgt/2EEEk92Kiz6KxREsjBLPAN/810d5a21650d91abad12e95da4cd3beb/2021-06_Everyone_is_Welcome_here_1_.png?fit=fill&f=top_left&w=100&h=100"
                            alt="Yasemin Ahmed"
                        />
                    </AvatarGroup>
                </div>
                {completed ? (
                    <div className={styles.rootBodyCompleted}>
                        <DoneIcon variant="positive" />
                        <span>Completed</span>
                    </div>
                ) : (
                    <>
                        <ProgressSlider progress={67} />
                        <span className={styles.rootBodyCompletion}>68% Complete</span>
                    </>
                )}
            </Card>
        </div>
    );
};

export default memo(ObjectiveCard);
