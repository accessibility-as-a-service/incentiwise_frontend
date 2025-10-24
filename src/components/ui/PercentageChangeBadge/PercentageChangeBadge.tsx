import React from 'react';
import cx from 'classnames';
import styles from './PercentageChangeBadge.module.scss';
import { Badge } from '@contentful/f36-components';

interface PercentageChangeProps {
    value: number;
    up: boolean;
}

const PercentageChangeBadge: React.FC<PercentageChangeProps> = ({ value, up }) => {
    return (
        <Badge
            variant={up ? 'positive' : 'negative'}
            className={cx(styles.root, { [styles.rootRed]: !up })}
        >
            {up ? '+' : ''}
            {value}%
        </Badge>
    );
};

export default PercentageChangeBadge;
