'use client';

import React from 'react';
import styles from './LoginComponant.module.scss';
import Logo from '@images/ic-logo.webp';
import LogoIcon from '@images/ic-logo-icon.webp';
import LoginBg from '@images/ic-login-bg.webp';
import LoginBanner from '@images/LoginBanner.webp';
import Image from 'next/image';
import { useActiveStyles } from '@blocknote/react';
import useApi from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';

interface Props {
    children: React.ReactNode;
}

const Login: React.FC<Props> = ({ children }) => {
    const [loginBanner] = useApi({
        url: EndPoints.LOGIN_BANNER,
    });

    return (
        <div className={styles.root}>
            <div className={styles.rootLeft}>
                {/*<Image className={styles.rootLeftLogo} src={LoginBanner} alt={'Logo'} />*/}
                {/*<p>*/}
                {/*    Recognize achievements, reward excellence, and <br /> inspire teams with a*/}
                {/*    platform designed to elevate <br /> workplace culture.*/}
                {/*</p>*/}
                <Image className={styles.rootLeftBg} src={LoginBanner} alt={'LoginBg'} />
            </div>
            <div className={styles.rootForm}>
                <div className={styles.rootRight}>
                    <Image className={styles.rootRightLogo} src={LogoIcon} alt={'LogoIcon'} />
                    {children}

                    {/*<div className={styles.rootRightOr}>*/}
                    {/*    <div />*/}
                    {/*    <span>or</span>*/}
                    {/*    <div />*/}
                    {/*</div>*/}
                    {/*<Button*/}
                    {/*    startIcon={<Image src={ic_google} alt={'ic'} />}*/}
                    {/*    isFullWidth={true}*/}
                    {/*    className={styles.rootRightBtn}*/}
                    {/*    variant={'secondary'}*/}
                    {/*>*/}
                    {/*    Login with Google Workspace*/}
                    {/*</Button>*/}
                    {/*<Button*/}
                    {/*    startIcon={<Image src={ic_microsoft} alt={'ic'} />}*/}
                    {/*    isFullWidth={true}*/}
                    {/*    variant={'secondary'}*/}
                    {/*>*/}
                    {/*    Login with Microsoft Teams*/}
                    {/*</Button>*/}
                </div>
            </div>
        </div>
    );
};

export default Login;
