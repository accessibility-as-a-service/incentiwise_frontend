import React, { memo } from 'react';
import styles from './AppreciationCard.module.scss';
import cx from 'classnames';

interface AppreciationCardProps {
    unseen: boolean;
}

const AppreciationCard: React.FC<AppreciationCardProps> = ({ unseen }) => {
    return (
        <div className={cx(styles.root, { [styles.rootUnseen]: unseen })}>
            <header className={styles.rootHeader}>
                <span>Kudos</span>
                <span>10 minutes ago</span>
            </header>
            <p>
                Let’s appreciate Me. Kamal Nadan for performing exceptionally in Q3 2024!, Let’s
                appreciate Me. Kamal Nadan for performing exceptionally in Q3 2024!,
            </p>
        </div>
    );
};

export default memo(AppreciationCard);
