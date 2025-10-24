import React, { useCallback } from 'react';
import NavList from '@layouts/BaseLayout/NavLists/NavList';
import styles from './SideBar.module.scss';
import cx from 'classnames';
import { Pages } from '@common/enum';
import { usePathname, useRouter } from 'next/navigation';
import Icon from '@images/ic-logo-icon.webp';
import Image from 'next/image';
import Link from 'next/link';
import { PanelRightOpen } from 'lucide-react';
import miscStore from '@store/miscStore';

interface NavigationProps {
    className?: string;
    contentClassName?: string;
    openMenu: boolean;
    setOpenMenu: (value: boolean) => void;
    isSidebarHovered: boolean;
}

const SideBar: React.FC<NavigationProps> = ({
    contentClassName,
    className,
    openMenu,
    setOpenMenu,
    isSidebarHovered,
}) => {
    const path = usePathname();
    const router = useRouter();
    const isSideBarOpen = miscStore((state) => state.isSideBarOpen);

    const handleLogoClick = useCallback(() => {
        if (path === Pages.FEED) {
            router.push(Pages.FEED + '/#');
        } else {
            router.push(Pages.FEED);
        }
    }, [path, router]);

    return (
        <header className={cx(styles.rootHeader, className)}>
            <div className={styles.rootHeaderLogo}>
                <Link href={Pages.FEED}>
                    <Image width={30} height={30} src={Icon} alt={'Icon'} />
                    {/* {isSideBarOpen && */}
                    <span>Incentiwise</span>
                    {/* } */}
                </Link>
            </div>
            <div className={cx(styles.rootHeaderContent, contentClassName)}>
                <NavList
                    isSidebarHovered={isSidebarHovered}
                    openMenu={openMenu}
                    setOpenMenu={setOpenMenu}
                />
            </div>
        </header>
    );
};

export default SideBar;
