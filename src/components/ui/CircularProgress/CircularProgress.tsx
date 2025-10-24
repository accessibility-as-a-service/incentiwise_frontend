import React from 'react';
import styles from './CircularProgress.module.scss';
import cx from 'classnames';

interface CircularProgressProps {
    progress: number;
    radius?: number;
    className?: string;
}

const CircularProgress: React.FC<CircularProgressProps> = ({
    progress = 72,
    radius = 16,
    className,
}) => {
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (progress / 100) * circumference;

    return (
        <div className={cx(styles.root, className)}>
            <svg>
                <circle
                    className={styles.rootCircle}
                    strokeWidth="4"
                    r={radius}
                    cx="50%"
                    cy="50%"
                />
                <circle
                    className={styles.rootIndecator}
                    strokeWidth="4"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    r={radius}
                    cx="50%"
                    cy="50%"
                />
                <defs>
                    <linearGradient id="blue-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#E6F4FF" />
                        <stop offset="100%" stopColor="#2563EB" />
                    </linearGradient>
                </defs>
            </svg>
        </div>
    );
};

export default CircularProgress;
