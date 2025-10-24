import React, { memo } from 'react';
import cx from 'classnames';
import styles from './ProgressSlider.module.scss';

interface ProgressSliderProps {
    className?: string;
    sliderClassName?: string;
    progress: number;
}

const ProgressSlider: React.FC<ProgressSliderProps> = ({
    className,
    sliderClassName,
    progress,
}) => {
    return (
        <div className={cx(styles.root, className)}>
            <div
                style={{ width: `${progress}%` }}
                className={cx(styles.rootSlider, sliderClassName)}
            />
        </div>
    );
};

export default memo(ProgressSlider);
