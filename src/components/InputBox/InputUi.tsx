'use client';

import React, { InputHTMLAttributes, useEffect, useId, useRef, useState } from 'react';
import styles from './InputUi.module.scss';
import { PreviewIcon, PreviewOffIcon } from '@contentful/f36-icons';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'className'> & {
    label: string;
    name: string;
    type?: string;
    value?: string;
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

export default function InputUi({ label, name, id, type, value, onChange, ...rest }: Props) {
    const autoId = useId();
    const inputId = id ?? `${name}-${autoId}`;
    const [showPassword, setShowPassword] = useState(false);

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const isPasswordField = type === 'password';
    const inputType = isPasswordField && showPassword ? 'text' : type;

    return (
        <div className={`${styles.inputgroup} `}>
            <input
                id={inputId}
                name={name}
                type={inputType}
                placeholder=" "
                className={styles.inputgroupInput}
                value={value}
                onChange={onChange}
            />
            <label htmlFor={inputId} className={styles.inputgroupUserlabel}>
                {label}
            </label>
            {isPasswordField && (
                <button
                    type="button"
                    className={styles.passwordToggle}
                    onClick={togglePasswordVisibility}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                    {showPassword ? <PreviewOffIcon /> : <PreviewIcon />}
                </button>
            )}
        </div>
    );
}
