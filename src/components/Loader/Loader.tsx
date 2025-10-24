import React from 'react';
import LoaderIcon from '../../../public/assets/ic-loader-circle.svg';
import styles from './Loader.module.scss';
import cx from 'classnames';
import { Spinner } from '@contentful/f36-components';

interface LoaderProps {
    size?: 'small' | 'medium' | 'large';
    height?: number;
}

const Loader: React.FC<LoaderProps> = ({ size = 'medium', height = 100 }) => {
    const style = cx(styles.root, {
        [styles.rootSmall]: size === 'small',
        [styles.rootMedium]: size === 'medium',
        [styles.rootLarge]: size === 'large',
    });

    return (
        <div style={{ height: `${height}px` }} className={style}>
            {/* <LoaderIcon /> */}
            <Spinner variant="primary" size={size} />
        </div>
    );
};

export default Loader;
