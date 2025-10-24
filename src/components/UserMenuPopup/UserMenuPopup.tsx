'use client';

import React, { useCallback, useState } from 'react';
import { Button, Caption, Paragraph } from '@contentful/f36-components';
import { LogoutIcon, SettingsIcon } from '@contentful/f36-icons';
import { Pages } from '@common/enum';
import userStore from '@store/userStore';
import Star from '@assets/ic-3d-star.svg';
import icResetPass from '@assets/ic-reset-password.webp';
import Card from '@components/Card/Card';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';

import styles from './UserMenuPopup.module.scss';
import miscStore from '@store/miscStore';
import UserAvatar from '@components/UserAvatar/userAvatar';
import Link from 'next/link';
import Image from 'next/image';

interface UserMenuPopupProps {
    onClose?: () => void;
}

const UserMenuPopup: React.FC<UserMenuPopupProps> = ({ onClose }) => {
    const router = useRouter();
    const userStates = userStore((state) => state);
    const userImage = miscStore((state) => state.userImage);

    const [theme, setTheme] = useState('system');

    const handleNavigateToProfile = () => {
        router.push(Pages.PROFILE);
    };

    const handleLogout = useCallback(() => {
        localStorage.clear();
        sessionStorage.clear();
        Cookies.remove('refresh_token');
        Cookies.remove('access_token');
        userStates.setUser({});
        router.push(Pages.LOGIN);
    }, [router, userStates]);

    return (
        <div className={styles.root}>
            <Card className={styles.rootUser}>
                <div className={styles.rootUserTop} onClick={handleNavigateToProfile}>
                    <UserAvatar
                        name={`${userStates?.user?.first_name} ${userStates?.user?.last_name}`}
                        profile_image={userImage ?? userStates.user?.profile_image}
                    />
                    {/*<UserName*/}
                    {/*    name={`${userStates.user?.first_name} ${userStates.user?.last_name}`}*/}
                    {/*    id={userStates?.user?.id}*/}
                    {/*    image={userImage ?? userStates.user?.profile_image}*/}
                    {/*    email={userStates?.user?.email}*/}
                    {/*    isImage={true}*/}
                    {/*/>*/}
                    <div className={styles.rootUserTopDetails}>
                        {/* <div ></div> */}
                        <Paragraph marginBottom="none" className={styles.rootUserTopDetailsName}>
                            {`${userStates.user?.first_name} ${userStates.user?.last_name}`}
                        </Paragraph>
                        <Paragraph marginBottom="none" className={styles.rootUserTopDetailsEmail}>
                            {userStates.user?.email}
                        </Paragraph>
                    </div>
                </div>
                <div className={styles.rootUserBottom}>
                    {userStates?.points?.points ? (
                        <>
                            <Star />
                            <Caption className={styles.rootUserBottomPoints}>
                                {userStates?.points?.points} Points Available
                            </Caption>
                        </>
                    ) : (
                        <Caption className={styles.rootUserBottomPoints}>
                            Your growth is starting. No Points Available
                        </Caption>
                    )}
                </div>
            </Card>
            <div className={styles.rootTheme}>
                {/*<div*/}
                {/*    className={styles.rootThemeButton}*/}
                {/*    onClick={() => setTheme('system')}*/}
                {/*    style={{ border: `1px solid ${theme == 'system' ? '#0059C8' : '#CFD9E0'} ` }}*/}
                {/*>*/}
                {/*    <Paragraph marginBottom="none">*/}
                {/*        <CheckCircleIcon variant={`${theme == 'system' ? 'primary' : 'muted'}`} />{' '}*/}
                {/*        <br />{' '}*/}
                {/*        <span style={{ color: `${theme == 'system' ? '#0059C8' : 'black'}` }}>*/}
                {/*            System Default*/}
                {/*        </span>*/}
                {/*    </Paragraph>*/}
                {/*</div>*/}
                {/*<div*/}
                {/*    className={styles.rootThemeButton}*/}
                {/*    onClick={() => setTheme('light')}*/}
                {/*    style={{ border: `1px solid ${theme == 'light' ? '#0059C8' : '#CFD9E0'} ` }}*/}
                {/*>*/}
                {/*    <Paragraph marginBottom="none">*/}
                {/*        <CheckCircleIcon variant={`${theme == 'light' ? 'primary' : 'muted'}`} />{' '}*/}
                {/*        <br />{' '}*/}
                {/*        <span style={{ color: `${theme == 'light' ? '#0059C8' : 'black'}` }}>*/}
                {/*            Light Mode*/}
                {/*        </span>*/}
                {/*    </Paragraph>*/}
                {/*</div>*/}
                {/*<div*/}
                {/*    className={styles.rootThemeButton}*/}
                {/*    onClick={() => setTheme('dark')}*/}
                {/*    style={{ border: `1px solid ${theme == 'dark' ? '#0059C8' : '#CFD9E0'} ` }}*/}
                {/*>*/}
                {/*    <Paragraph marginBottom="none">*/}
                {/*        <CheckCircleIcon variant={`${theme == 'dark' ? 'primary' : 'muted'}`} />{' '}*/}
                {/*        <br />{' '}*/}
                {/*        <span style={{ color: `${theme == 'dark' ? '#0059C8' : 'black'}` }}>*/}
                {/*            Dark Mode*/}
                {/*        </span>*/}
                {/*    </Paragraph>*/}
                {/*</div>*/}
            </div>
            <div className={styles.rootMenu}>
                <Button onClick={onClose} variant={'transparent'}>
                    <Link href={Pages.YOUR_ORDER} className={styles.rootMenuItem}>
                        <SettingsIcon variant="secondary" />
                        <Paragraph marginBottom="none">
                            <span>Orders</span>
                        </Paragraph>
                    </Link>
                </Button>
                <Button onClick={onClose} variant={'transparent'}>
                    <Link href={Pages.RESET_PASSWORD} className={styles.rootMenuItem}>
                        <Image width={16} height={16} src={icResetPass} alt={'icResetPass'} />
                        <Paragraph marginBottom="none">
                            <span>Reset Password</span>
                        </Paragraph>
                    </Link>
                </Button>
                <Button
                    title={'Logout'}
                    startIcon={<LogoutIcon variant="secondary" />}
                    variant={'transparent'}
                    className={styles.rootMenuItem}
                    onClick={handleLogout}
                >
                    <Paragraph marginBottom="none">
                        <span>Logout</span>
                    </Paragraph>
                </Button>
            </div>
        </div>
    );
};

export default UserMenuPopup;
