'use client';

import React, { useCallback } from 'react';
import { Button, FormControl, TextInput } from '@contentful/f36-components';
import { makeApiRequest } from '@hooks/makeApiRequest';
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';
import { EndPoints, Pages } from '@common/enum';
import styles from './Login.module.scss';
import userStore from '../../stores/userStore';
import { MeApiRes } from '@common/types/apiDataTypes';
import Notification from '@components/Notification';
import LoginComponent from '@components/LoginComponant/LoginComponant';
import Link from 'next/link';
import { getErrorMessage } from '@common/utils';
import InputUi from '@components/InputBox/InputUi';

const Login = () => {
    const router = useRouter();
    const [error, setError] = React.useState({ email: '', password: '' });
    const [form, setForm] = React.useState({ email: '', password: '' });
    const [loading, setLoading] = React.useState(false);

    const setUser = userStore((state) => state.setUser);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        setError((prev) => ({ ...prev, [name]: '' }));
    };

    const handleLogin = useCallback(async () => {
        setLoading(true);
        let isReturn = false;
        if (!form.email) {
            setError((prev) => ({ ...prev, email: 'This field is required' }));
            setLoading(false);
            isReturn = true;
        }
        if (!form.password) {
            setError((prev) => ({ ...prev, password: 'This field is required' }));
            setLoading(false);
            isReturn = true;
        }
        if (isReturn) return;
        const [userRes] = await makeApiRequest<{ access: string; refresh: string }>({
            url: 'auth/login',
            method: 'POST',
            requestConfig: { data: form },
        });
        if (userRes) {
            Cookies.set('access_token', userRes.access);
            Cookies.set('refresh_token', userRes.refresh);
            const [res, err] = await makeApiRequest<MeApiRes>({
                url: EndPoints.PEOPLE_EMPLOYEES_ME,
            });
            if (res) {
                setUser(res);
                router.push(Pages.FEED);
            } else {
                console.log(getErrorMessage(err) ?? 'Internal server error');
            }
        } else {
            if (userRes) {
                Notification.error('Internal server error try again after sometime');
            }
            Notification.error(getErrorMessage(error) as string);
        }
        setLoading(false);
    }, [form, router, setUser]);

    return (
        <LoginComponent>
            <>
                <h1>Welcome Back!</h1>
                <span className={styles.rootRightMsg}>
                    Access your Incentiwise dashboard to recognize and reward your team.
                </span>
                <FormControl className={styles.rootRightForm}>
                    {/* <FormControl.Label>Email</FormControl.Label>
                    <TextInput
                        placeholder={'Enter your registered email address'}
                        value={form.email}
                        onChange={handleChange}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                void handleLogin();
                            }
                        }}
                    /> */}
                    <InputUi
                        value={form.email}
                        onChange={handleChange}
                        type="email"
                        name="email"
                        label="Email"
                    />
                    {error.email && (
                        <FormControl.ValidationMessage>
                            This field is required
                        </FormControl.ValidationMessage>
                    )}
                    <div className={styles.rootRightDevider} />
                    <InputUi
                        value={form.password}
                        onChange={handleChange}
                        type="password"
                        name="password"
                        label="Password"
                    />
                    {error.password && (
                        <FormControl.ValidationMessage>
                            This field is required
                        </FormControl.ValidationMessage>
                    )}
                    <div className={styles.rootRightDevider} />
                    <Link href={Pages.FORGOT_PASSWORD}>
                        <span className={styles.rootRightMsg}>Forgot password?</span>
                    </Link>
                    <div className={styles.rootRightDevider} />
                    <Button
                        isFullWidth
                        variant={'primary'}
                        onClick={handleLogin}
                        isLoading={loading}
                    >
                        Login
                    </Button>
                </FormControl>
            </>
        </LoginComponent>
    );
};

export default Login;
