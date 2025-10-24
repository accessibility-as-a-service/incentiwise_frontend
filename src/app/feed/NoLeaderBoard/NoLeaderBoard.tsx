import React from 'react';

import styles from './NoLeaderBoard.module.scss';

const NoLeaderBoard = () => {
    return (
        <div className={styles.root}>
            <p>Leaderboard is empty.</p>
            <span>
                Start recognizing your team's <br /> efforts by awarding badges!
            </span>
        </div>
    );
};

export default NoLeaderBoard;
