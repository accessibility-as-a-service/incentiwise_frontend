import React, { memo } from 'react';
import styles from './ComingSoon.module.scss';

interface ComingSoonProps {
    text1?: string;
    text2?: string;
}

const ComingSoon: React.FC<ComingSoonProps> = ({ text1, text2 }) => {
    return (
        <div className={styles.root}>
            <span>{text1 || '⏳ Good Things Take Time!'}</span>
            <span>
                {' '}
                {text2 || "We're putting the final touches on something awesome. Stay tuned!"}
            </span>
        </div>
    );
};

export default memo(ComingSoon);
