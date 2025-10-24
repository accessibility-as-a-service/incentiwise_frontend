import React, { memo, useEffect, useState } from 'react';
import ReactDOM from 'react-dom';
import { Familjen_Grotesk } from 'next/font/google';
import cx from 'classnames';
import styles from './Snackbar.module.scss';
import {
    CloseIcon,
    DoneIcon,
    ErrorCircleIcon,
    InfoCircleIcon,
    WarningIcon,
} from '@contentful/f36-icons';

interface SnackbarTypes {
    message?: string;
    type?: 'w' | 's' | 'e' | 'i';
    time?: number;
    className?: string;
    setError?: (msg: { message: string; type: 'w' | 's' | 'e' | 'i' } | null) => void;
}

const familjenGrotesk = Familjen_Grotesk({
    weight: ['400', '500'],
    subsets: ['latin'],
    style: ['normal', 'italic'],
    display: 'swap',
    preload: true,
    variable: '--font-family',
});

const Snackbar = ({ setError, className, time = 4000, message, type }: SnackbarTypes) => {
    const [show, setShow] = useState(false);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        if (message) {
            setShow(true);
            const timeout = setTimeout(() => {
                setShow(false);
                if (setError) setError(null);
            }, time);

            return () => {
                clearTimeout(timeout);
            };
        }
        setIsMounted(true);
    }, [message, setError, time]);

    const barStyle = cx(
        styles.root,
        {
            [styles.rootWarning]: type === 'w',
            [styles.rootSucess]: type === 's',
            [styles.rootError]: type === 'e',
        },
        { [styles.show]: show },
        className,
    );

    if (!message || !isMounted) return null;

    const portalsRoot = document.getElementById('portal');

    if (!portalsRoot) {
        return null;
    }

    return ReactDOM.createPortal(
        <div className={cx(barStyle, familjenGrotesk.className)}>
            {type === 's' ? (
                <DoneIcon variant="positive" />
            ) : type === 'w' ? (
                <WarningIcon variant="warning" />
            ) : type === 'e' ? (
                <ErrorCircleIcon variant="negative" />
            ) : (
                <InfoCircleIcon variant="muted" />
            )}
            <p>{message}</p>
            <span
                onClick={() => {
                    setShow(false);
                }}
            >
                <CloseIcon variant={'secondary'} />
            </span>
        </div>,
        portalsRoot,
    );
};

export default memo(Snackbar);
