import React, { memo } from 'react';
import { Button } from '@contentful/f36-components';
import AppreciationCard from './AppreciationCard/AppreciationCard';
import Card from '@components/Card/Card';
import styles from './AppreciationsWidget.module.scss';

const AppreciationsWidget = () => {
    return (
        <Card className={styles.root}>
            <header className={styles.rootHeader}>
                <h3>Appreciations</h3>
                <Button>View All</Button>
            </header>
            <Card className={styles.rootBody}>
                {[...Array(8)].map((el, idx) => (
                    <AppreciationCard unseen={idx === 0} key={el} />
                ))}
            </Card>
        </Card>
    );
};

export default memo(AppreciationsWidget);
