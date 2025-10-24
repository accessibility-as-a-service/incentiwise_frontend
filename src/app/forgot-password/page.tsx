'use client';

import React, { useCallback } from 'react';
import { Button, FormControl, TextInput } from '@contentful/f36-components';
import { useRouter } from 'next/navigation';
import styles from './forgotPassword.module.scss';
import Notification from '@components/Notification';
import LoginComponent from '@components/LoginComponant/LoginComponant';
import { EndPoints, Pages } from '@common/enum';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { getErrorMessage } from '@common/utils';
import Link from 'next/link';
import InputUi from '@components/InputBox/InputUi';

const Page = () => {
    const router = useRouter();
    const [error, setError] = React.useState({ email: '' });
    const [form, setForm] = React.useState({ email: '' });
    const [loading, setLoading] = React.useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        setError((prev) => ({ ...prev, [name]: '' }));
    };

    const handleForgotPassword = useCallback(async () => {
        setLoading(true);
        let isReturn = false;
        if (!form.email) {
            setError({ email: 'This field is required' });
            setLoading(false);
            isReturn = true;
        }
        if (isReturn) return;
        const [userRes, err] = await makeApiRequest<{ access: string; refresh: string }>({
            url: EndPoints.FORGOT_PASSWORD,
            method: 'POST',
            requestConfig: { data: form },
        });
        if (userRes) {
            setForm({ email: '' });
            Notification.success('Password reset link has been sent to your registered email');
            router.push(Pages.FORGOT_PASSWORD_CONFIRMATION);
        } else {
            Notification.error((getErrorMessage(err) as string) ?? 'Something went wrong');
        }

        setLoading(false);
    }, [form, router]);

    return (
        <LoginComponent>
            <>
                <h1>Forgot Password!</h1>
                <span className={styles.rootRightMsg}>
                    Enter the email address linked to your Incentiwise account and we'll send you
                    instructions to reset your password.
                </span>
                <FormControl className={styles.rootRightForm}>
                    {/* <FormControl.Label>Email</FormControl.Label>
                    <TextInput
                        isInvalid={!!error.email}
                        placeholder={'Enter your email'}
                        type={'email'}
                        value={form.email}
                        onChange={handleChange}
                        name={'email'}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                void handleForgotPassword();
                            }
                        }}
                    /> */}
                    <InputUi
                        label="Email"
                        type={'email'}
                        value={form.email}
                        onChange={handleChange}
                        name={'email'}
                        // onKeyDown={(e) => {
                        //     if (e.key === 'Enter') {
                        //         void handleForgotPassword();
                        //     }
                        // }}
                    />
                    {error.email && (
                        <FormControl.ValidationMessage>
                            This field is required
                        </FormControl.ValidationMessage>
                    )}
                    <div className={styles.rootRightDevider} />

                    <div className={styles.rootRightDevider} />
                    <Link className={styles.rootRightMsgl} href={Pages.LOGIN}>
                        Already know your password? Login now.{' '}
                    </Link>
                    <div className={styles.rootRightDevider} />
                    <Button
                        isFullWidth={true}
                        variant={'primary'}
                        onClick={handleForgotPassword}
                        isLoading={loading}
                    >
                        Send email
                    </Button>
                </FormControl>
            </>
        </LoginComponent>
    );
};

export default Page;
