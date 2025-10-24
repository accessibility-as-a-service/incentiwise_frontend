'use client';

import React, { useEffect, useMemo, useState } from 'react';
import styles from './BaseLayout.module.scss';
import { Pages } from '@common/enum';
import cx from 'classnames';
import { useEffectOnce } from '@hooks/useEffectOnce';
import { usePathname, useRouter } from 'next/navigation';
import SideBar from '@components/SideBar/SideBar';
import Snackbar from '@components/Notification/Snackbar';
import miscStore from '@store/miscStore';
import { Spinner } from '@contentful/f36-components';
import { getMe } from '../../services/userServices';
import Cookies from 'js-cookie';
import { useWebSocket } from '@hooks/useWebsocket';
import NavigationBar from '@components/NavigationBar/NavigationBar';
import SecondSideBar from '@components/SideBar/SecondSideBar';

interface BaseLayoutProps {
    children: React.ReactNode;
    className?: string;
}

const BaseLayout = ({ children, className }: BaseLayoutProps) => {
    const pathname = usePathname();
    const router = useRouter();
    const token = Cookies.get('access_token');
    // useWebSocket(`ws://${process.env.NEXT_PUBLIC_DOMAIN}/ws/notifications/?token=${token}`);
    useWebSocket(`wss://api.wtvision.incentiwise.work/ws/notifications/?token=${token}`);

    const notification = miscStore((state) => state.notification);
    const setNotification = miscStore((state) => state.setNotification);
    const setIsFullscreen = miscStore((state) => state.setIsFullscreen);
    const isFullscreen = miscStore((state) => state.isFullscreen);
    const appLoading = miscStore((state) => state.appLoading);
    const [openMenu, setOpenMenu] = useState<boolean>(false);
    const [isSidebarHovered, setIsSidebarHovered] = useState(false);
    const isSideBarOpen = miscStore((state) => state.isSideBarOpen);
    const setIsSideBarOpen = miscStore((state) => state.setIsSideBarOpen);

    const isLayout = useMemo(
        () =>
            pathname !== Pages.LOGIN &&
            pathname !== Pages.SIGNUP &&
            pathname !== Pages.FORGOT_PASSWORD &&
            pathname !== Pages.RESET_PASSWORD &&
            !pathname.startsWith(`${Pages.FORGOT_PASSWORD}/`),
        [pathname],
    );

    useEffect(() => {
        const mediaQuery = window.matchMedia('(display-mode: fullscreen)');

        setIsFullscreen(mediaQuery.matches);

        const handleChange = (e: MediaQueryListEvent) => {
            setIsFullscreen(e.matches);
        };

        mediaQuery.addEventListener('change', handleChange);

        // Clean up the event listener when component unmounts
        return () => {
            mediaQuery.removeEventListener('change', handleChange);
        };
    }, [setIsFullscreen]);

    useEffectOnce(() => void getMe(pathname, router));

    if (appLoading) {
        return (
            <div className={styles.rootLoading}>
                <Spinner variant={'primary'} size="large" />
            </div>
        );
    }

    return isLayout ? (
        <div className={cx(styles.root, { [styles.rootFullscreen]: isFullscreen }, className)}>
            {!isFullscreen && (
                <>
                    <div
                        className={cx(styles.rootSidebar, {
                            [styles.rootSidebarExpanded]: isSideBarOpen,
                        })}
                        onMouseEnter={() => setIsSidebarHovered(true)}
                        onMouseLeave={() => setIsSidebarHovered(false)}
                    >
                        <SideBar
                            isSidebarHovered={isSidebarHovered}
                            openMenu={openMenu}
                            setOpenMenu={setOpenMenu}
                        />
                    </div>

                    {openMenu && (
                        <div
                            className={cx(styles.rootSecond, {
                                [styles.rootSecondExpanded]: isSidebarHovered,
                            })}
                        >
                            <SecondSideBar />
                        </div>
                    )}
                </>
            )}
            <div className={cx(styles.rootBody, { [styles.rootFullscreen]: isFullscreen })}>
                {/*{!isFullscreen && <SideBar />}*/}
                {!isFullscreen && (
                    <div className={styles.rootNavbar}>
                        <NavigationBar />
                    </div>
                )}
                <div className={styles.children}>{children}</div>
                <Snackbar setError={setNotification} {...notification} />
            </div>
        </div>
    ) : (
        <React.Fragment>
            {children}
            <Snackbar setError={setNotification} {...notification} />
        </React.Fragment>
    );
};

export default React.memo(BaseLayout);
