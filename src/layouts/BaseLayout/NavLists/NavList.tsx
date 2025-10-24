import React, { memo, useCallback, useMemo } from 'react';
import NavCard from '@layouts/BaseLayout/NavCard/NavCard';
import miscStore from '../../../stores/miscStore';
import { NavListPages, Pages } from '@common/enum';
import Ic_overview from '../../../../public/assets/ic-overview.svg';
import { hasPermission } from '@common/utils';
import userStore from '@store/userStore';
import styles from './NavList.module.scss';
import { House, Package, Settings, ShoppingCart, SquareKanban, Trophy, Users } from 'lucide-react';

interface Props {
    openMenu: boolean;
    setOpenMenu: (value: boolean) => void;
    isSidebarHovered: boolean;
}

const NavList = ({ openMenu, setOpenMenu, isSidebarHovered }: Props) => {
    const setPage = miscStore((state) => state.setPage);
    const user = userStore((state) => state);
    const userRole = user.user_role;

    const navList = useMemo(() => {
        return NavListPages.getList().map((el) => {
            let icon = <Ic_overview />;
            let href = '';
            switch (el.id) {
                case NavListPages.FEED:
                    href = Pages.FEED;
                    icon = <House strokeWidth={1.5} />;
                    break;
                case NavListPages.REWARDS:
                    icon = <SquareKanban strokeWidth={1.5} />;
                    href = Pages.REWARDS_OVERVIEW;
                    break;
                case NavListPages.ORGANISATION:
                    href = Pages.ORGANISATION_PEOPLE;
                    icon = <Users strokeWidth={1.5} />;
                    break;
                case NavListPages.CULTURE:
                    {
                        if (user?.organization?.budget_bound) {
                            href = Pages.CULTURE_OVERVIEW;
                        } else {
                            href = '';
                        }
                    }
                    break;
                case NavListPages.NEW_LEADERBOARDS:
                    href = Pages.NEW_LEADERBOARDS;
                    // href = Pages.NEW_LEADERBOARDS;

                    icon = <Trophy strokeWidth={1.5} />;
                    break;
                case NavListPages.SETTING:
                    href = Pages.SETTINGS;
                    icon = <Settings strokeWidth={1.5} />;
                    break;

                case NavListPages.CATALOG:
                    href = Pages.MARKET_PLACE;
                    icon = <Package strokeWidth={1.5} />;
                    break;

                // case NavListPages.CART:
                //     href = Pages.CART;
                //     icon = <ShoppingCart strokeWidth={1.5} />;
                //     break;
            }

            return {
                ...el,
                href,
                name: el.name.charAt(0).toUpperCase() + el.name.slice(1).toLowerCase(),
                icon,
            };
        });
    }, [user?.organization?.budget_bound]);

    const handleNavigationClick = useCallback(
        (e: React.MouseEvent<HTMLAnchorElement>) => {
            const page = Number(e.currentTarget.getAttribute('data-value'));
            setPage(page);
        },
        [setPage],
    );

    return (
        <div className={styles.root}>
            <div className={styles.rootTop}>
                {navList
                    .filter((nav) => hasPermission(nav.href, userRole))
                    .map((el) => (
                        <NavCard
                            isSidebarHovered={isSidebarHovered}
                            href={el.href}
                            key={el.id as number}
                            onclick={handleNavigationClick}
                            id={el.id as number}
                            icon={el.icon}
                            name={el.name}
                        />
                    ))}
            </div>
            {/*<NavCard onclick={handleNavigationClick} id={5} icon={<Ic_settings />} name={"Settings"} />*/}
        </div>
    );
};

export default memo(NavList);
