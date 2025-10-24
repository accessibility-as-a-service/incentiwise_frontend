import React from 'react';
import { Badge as Bdg } from '@contentful/f36-components';
import styles from './Badge.module.scss';
import { BadgeChipTypes } from '@common/types';

interface BadgeProps {
    children: React.ReactNode;
    variant?: BadgeChipTypes;
    size?: 'default' | 'small';
}

const Badge: React.FC<BadgeProps> = ({ children, variant, size }) => {
    return (
        <Bdg className={styles.root} variant={variant} size={size}>
            {children}
        </Bdg>
    );
};

export default Badge;
