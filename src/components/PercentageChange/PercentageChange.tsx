import React from 'react';
import GreenTriangle from '@assets/ic-triangle-green.svg';
import RedTriangle from '@assets/ic-trianle-red.svg';
import styles from './PercentageChange.module.scss';
import cx from 'classnames';

interface PercentageChangeProps {
    value: number;
    up: boolean;
    percentageIcon?: boolean;
}

const PercentageChange: React.FC<PercentageChangeProps> = ({
    value,
    up,
    percentageIcon = true,
}) => {
    return (
        <div className={cx(styles.root, { [styles.rootRed]: !up })}>
            {/*{value === 0 ? null : (*/}
            <>
                {up ? <GreenTriangle /> : <RedTriangle />}
                <span className={cx(styles.rootText, { [styles.rootTextRed]: !up })}>
                    {value}
                    {percentageIcon ? '%' : ''}
                </span>
            </>
            {/*)}*/}
        </div>
    );
};

export default PercentageChange;
