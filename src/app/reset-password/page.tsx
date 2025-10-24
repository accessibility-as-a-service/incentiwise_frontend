'use client';

import React, { useCallback } from 'react';
import { Button, FormControl, TextInput } from '@contentful/f36-components';
import { makeApiRequest } from '@hooks/makeApiRequest';
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';
import { Pages } from '@common/enum';
import styles from './ResetPassword.module.scss';
import Notification from '@components/Notification';
import LoginComponant from '@components/LoginComponant/LoginComponant';
import { getErrorMessage, isValidPassword } from '@common/utils';
import Link from 'next/link';

interface LoginFormData {
    current_password: string;
    new_password: string;
    confirm_password: string;
}

const ForgotPassword = () => {
    const router = useRouter();

    const [error, setError] = React.useState<Partial<LoginFormData>>({});
    const [form, setForm] = React.useState<Partial<LoginFormData>>({});
    const [loading, setLoading] = React.useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        setError((prev) => ({ ...prev, [name]: '' }));
    };

    const handleForgotPassword = useCallback(async () => {
        let isReturn = false;

        if (!form.current_password) {
            setError((prev) => ({ ...prev, current_password: 'This field is required' }));
            isReturn = true;
        }
        if (!form.new_password) {
            setError((prev) => ({ ...prev, new_password: 'This field is required' }));
            isReturn = true;
        } else if (!isValidPassword(form?.new_password)) {
            setError((prev) => ({
                ...prev,
                new_password:
                    'Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.',
            }));
            isReturn = true;
        }
        if (!form.confirm_password) {
            setError((prev) => ({ ...prev, confirm_password: 'This field is required' }));
            isReturn = true;
        } else {
            if (form.new_password !== form.confirm_password) {
                setError((prev) => ({ ...prev, confirm_password: 'password does not match' }));
                isReturn = true;
            }
        }
        if (isReturn) return;
        setError({});
        setLoading(true);
        const [userRes, err] = await makeApiRequest<{ access: string; refresh: string }>({
            url: 'auth/reset-password',
            method: 'POST',
            requestConfig: { data: form },
        });
        if (userRes) {
            Cookies.remove('access_token');
            Cookies.remove('refresh_token');
            router.push(Pages.LOGIN);
            Notification.success('New password created successfully');
        } else {
            const error = getErrorMessage(err);
            if (typeof error === 'string') {
                Notification.error(error);
            } else {
                setError(error as LoginFormData);
            }
        }
        setLoading(false);
    }, [form, router]);

    return (
        <LoginComponant>
            <>
                <h1>Reset Password!</h1>
                <span className={styles.rootRightMsg}>
                    Create your new password for your Incentiwise dashboard.
                </span>
                <FormControl className={styles.rootRightForm}>
                    <FormControl.Label>Current password</FormControl.Label>
                    <TextInput
                        placeholder={'Enter your current password'}
                        type={'password'}
                        value={form.current_password}
                        onChange={handleChange}
                        name={'current_password'}
                    />
                    {error.current_password && (
                        <FormControl.ValidationMessage>
                            {error.current_password}
                        </FormControl.ValidationMessage>
                    )}
                    <div className={styles.rootRightDevider} />
                    <FormControl.Label>New Password</FormControl.Label>
                    <TextInput
                        placeholder={'Enter your new password'}
                        value={form.new_password}
                        onChange={handleChange}
                        name={'new_password'}
                        type={'password'}
                    />
                    {error.new_password && (
                        <FormControl.ValidationMessage>
                            {error.new_password}
                        </FormControl.ValidationMessage>
                    )}
                    <div className={styles.rootRightDevider} />
                    <FormControl.Label>Confirm Password</FormControl.Label>
                    <TextInput
                        placeholder={'Confirm password'}
                        value={form.confirm_password}
                        name={'confirm_password'}
                        type={'password'}
                        onChange={handleChange}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                void handleForgotPassword();
                            }
                        }}
                    />
                    {error.confirm_password && (
                        <FormControl.ValidationMessage>
                            {error.confirm_password}
                        </FormControl.ValidationMessage>
                    )}
                    <div className={styles.rootRightDevider} />
                    <Link className={styles.rootRightMsg} href={Pages.LOGIN}>
                        Changed your mind? Go back to login.{' '}
                    </Link>
                    <div className={styles.rootRightDevider} />
                    <Button
                        isFullWidth={true}
                        variant={'primary'}
                        onClick={handleForgotPassword}
                        isLoading={loading}
                    >
                        Reset password
                    </Button>
                </FormControl>
            </>
        </LoginComponant>
    );
};

export default ForgotPassword;
