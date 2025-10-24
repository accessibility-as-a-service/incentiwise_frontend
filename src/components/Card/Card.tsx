import React, { memo } from 'react';
import styles from './Card.module.scss';
import cx from 'classnames';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    style?: React.CSSProperties;
    onClick?: () => void;
    id?: string;
}

const Card: React.FC<CardProps> = ({ id, children, className, style, onClick }) => {
    return (
        <div id={id} onClick={onClick} style={style} className={cx(styles.card, className)}>
            {children}
        </div>
    );
};

export default memo(Card);
