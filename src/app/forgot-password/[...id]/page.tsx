'use client';

import React, { useCallback } from 'react';
import { Button, FormControl, TextInput } from '@contentful/f36-components';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { useParams, useRouter } from 'next/navigation';
import { EndPoints, Pages } from '@common/enum';
import styles from '../forgotPassword.module.scss';
import Notification from '@components/Notification';
import { isValidPassword } from '@common/utils';
import LoginComponant from '@components/LoginComponant/LoginComponant';
import Link from 'next/link';
import InputUi from '@components/InputBox/InputUi';

const ForgotPassword = () => {
    const router = useRouter();
    const [error, setError] = React.useState({ new_password: '', confirm_password: '' });
    const [form, setForm] = React.useState({ new_password: '', confirm_password: '' });
    const [loading, setLoading] = React.useState(false);

    const params = useParams();
    const userId = params?.id?.[0];
    const token = params?.id?.[1];

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        // isValidPassword(value);
        setError((prev) => ({ ...prev, [name]: '' }));
    };

    const handleForgotPassword = useCallback(async () => {
        setLoading(true);
        let isReturn = false;
        if (!form.new_password) {
            setError((prev) => ({ ...prev, new_password: 'This field is required' }));
            setLoading(false);
            isReturn = true;
        } else if (!isValidPassword(form?.new_password)) {
            setError((prev) => ({
                ...prev,
                new_password:
                    'Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.',
            }));
            setLoading(false);
            isReturn = true;
        }
        if (!form.confirm_password) {
            setError((prev) => ({ ...prev, confirm_password: 'This field is required' }));
            setLoading(false);
            isReturn = true;
        } else if (form.new_password !== form.confirm_password) {
            setError((prev) => ({ ...prev, confirm_password: 'password does not match' }));
            setLoading(false);
            isReturn = true;
        }
        if (isReturn) return;
        const url = `${EndPoints.FORGOT_PASSWORD}/${userId}/${token}`;
        const [userRes] = await makeApiRequest<{ access: string; refresh: string }>({
            url: url,
            method: 'POST',
            requestConfig: { data: form },
        });
        if (userRes) {
            Notification.success('Password has been reset successfully');
            router.push(Pages.LOGIN);
        } else {
            Notification.error('Invalid credentials');
        }
        setLoading(false);
    }, [form, router, token, userId]);

    return (
        <LoginComponant>
            <>
                <h1>Reset Password!</h1>
                <span className={styles.rootRightMsg}>
                    Create a strong password for your Incentivwise account.
                </span>
                <FormControl className={styles.rootRightForm}>
                    {/* <FormControl.Label>Password</FormControl.Label>
                    <TextInput
                        isInvalid={!!error.new_password}
                        placeholder={'Enter your new password'}
                        type={'password'}
                        value={form.new_password}
                        onChange={handleChange}
                        name={'new_password'}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                void handleForgotPassword();
                            }
                        }}
                    /> */}
                    <InputUi
                        label={'Password'}
                        type={'password'}
                        value={form.new_password}
                        onChange={handleChange}
                        name={'new_password'}
                    />
                    {error.new_password && (
                        <FormControl.ValidationMessage>
                            {error.new_password}
                        </FormControl.ValidationMessage>
                    )}
                    <div className={styles.rootRightDevider} />
                    <FormControl.Label>Confirm Password</FormControl.Label>
                    <TextInput
                        isInvalid={!!error.confirm_password}
                        placeholder={'Enter your confirm password'}
                        value={form.confirm_password}
                        name={'confirm_password'}
                        type={'password'}
                        onChange={handleChange}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                void handleForgotPassword();
                            }
                        }}
                    />{' '}
                    <InputUi
                        label={'Confirm password'}
                        value={form.confirm_password}
                        name={'confirm_password'}
                        type={'password'}
                        onChange={handleChange}
                    />
                    {error.confirm_password && (
                        <FormControl.ValidationMessage>
                            {error.confirm_password}
                        </FormControl.ValidationMessage>
                    )}
                    <div className={styles.rootRightDevider} />
                    <span className={styles.rootRightMsg}>
                        <Link href={Pages.LOGIN}>Already know your password? Login now. </Link>
                    </span>
                    <div className={styles.rootRightDevider} />
                    <Button
                        isFullWidth={true}
                        variant={'primary'}
                        onClick={handleForgotPassword}
                        isLoading={loading}
                    >
                        Create password
                    </Button>
                </FormControl>
            </>
        </LoginComponant>
    );
};

export default ForgotPassword;
