import React from 'react';
import styles from './PageTitle.module.scss';
import cx from 'classnames';

interface PageTitleProps {
    header: string;
    subHeader: string;
    className?: string;
}

const PageTitle: React.FC<PageTitleProps> = ({ header, subHeader, className }) => {
    return (
        <div className={cx(styles.root, className)}>
            <h1>{header}</h1>
            <span>{subHeader}</span>
        </div>
    );
};

export default PageTitle;
