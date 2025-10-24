'use client';

import React from 'react';
import styles from '../forgotPassword.module.scss';
import LoginComponent from '@components/LoginComponant/LoginComponant';

const Page = () => {
    return (
        <LoginComponent>
            <>
                <h1>Forgot password confirmation!</h1>
                <span className={styles.rootRightMsg}>
                    A password reset link has been sent to your registered email address. Please
                    check your inbox and follow the instructions to reset your password.
                </span>
            </>
        </LoginComponent>
    );
};

export default Page;
