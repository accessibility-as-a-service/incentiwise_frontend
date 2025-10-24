import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import styles from './NavCard.module.scss';
import cx from 'classnames';
import Link from 'next/link';
import { NavListPages, Pages, UserRoles } from '@common/enum';
import { usePathname, useRouter } from 'next/navigation';
import { Tooltip } from '@contentful/f36-components';
import userStore from '@store/userStore';
import {
    Award,
    Badge,
    ChartColumn,
    ChevronDown,
    ChevronRight,
    FileUp,
    ListChecks,
    UserRound,
    Users,
    UsersRound,
} from 'lucide-react';
import miscStore from '@store/miscStore';

interface NavCardProps {
    icon: React.ReactNode;
    name: string;
    onclick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
    id: number;
    href?: string;
    isSidebarHovered: boolean;
}

const NavCard: React.FC<NavCardProps> = ({ href, id, icon, name, onclick, isSidebarHovered }) => {
    const [isChild, setIsChild] = useState(false);
    const pathName = usePathname();
    const userRole = userStore((state) => state.user_role);
    const isActive = pathName.split('/')[1] === href?.split('/')[1] && href;
    const router = useRouter();
    const isSideBarOpen = miscStore((state) => state.isSideBarOpen);
    const handleOpenChild = useCallback(
        (route: string, e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
            if (
                (userRole !== UserRoles.EMPLOYEE && name === 'Rewards') ||
                name === 'Organisation'
            ) {
                e.stopPropagation();
                setIsChild(!isChild);
            } else {
                router.push(route);
            }
        },
        [isChild, name, router, userRole],
    );

    const button = useMemo(() => {
        if (name === 'Organisation') {
            return true;
        }
        if (name === 'Rewards') {
            return userRole !== UserRoles.EMPLOYEE;
        }
        return false;
    }, [name, userRole]);

    useEffect(() => {
        if (!isSidebarHovered) {
            setIsChild(false);
        }
    }, [isSidebarHovered]);

    return (
        <Tooltip>
            <div
                onClick={(e) => handleOpenChild(href ?? NavListPages.getKey(id), e)}
                className={cx(styles.body, { [styles.bodyActive]: isActive })}
                data-value={id}
            >
                <Link
                    className={cx(styles.root, { [styles.rootActive]: isActive })}
                    data-value={id}
                    href={href ?? NavListPages.getKey(id)}
                >
                    <span
                        className={cx(styles.rootIcon, { [styles.rootIconActive]: isActive })}
                        style={{ color: isActive ? '#0059c8' : '#67728a' }}
                    >
                        {icon}
                    </span>
                </Link>
                {/* {
                    isSideBarOpen && ( */}
                <span className={styles.bodyLast}>
                    {name === 'Reset_password'
                        ? 'Password '
                        : name === 'New_leaderboards'
                          ? 'Leaderboard'
                          : name === 'Catalog'
                            ? 'Marketplace'
                            : name === 'Setting'
                              ? 'Settings'
                              : name}
                </span>
                {/* )
                } */}
                {button && (
                    <span className={styles.bodyIcon}>
                        {isChild ? (
                            <ChevronDown strokeWidth={1.5} size={20} />
                        ) : (
                            <ChevronRight strokeWidth={1.5} size={20} />
                        )}
                    </span>
                )}
            </div>
            {userRole !== UserRoles.EMPLOYEE && name === 'Rewards' && (
                <div className={cx(styles.bodyC, { [styles.bodyChild]: isChild })}>
                    <div className={styles.bodyChildLi}>
                        <span
                            style={{
                                backgroundColor:
                                    pathName === Pages.REWARDS_OVERVIEW ? '#e8f5ff' : '',
                            }}
                        >
                            <Link
                                href={Pages.REWARDS_OVERVIEW}
                                style={{
                                    color: pathName === Pages.REWARDS_OVERVIEW ? '#0059c8' : '',
                                }}
                            >
                                <ChartColumn strokeWidth={1.5} size={20} /> Overview
                            </Link>
                        </span>
                        {/*<span*/}
                        {/*    style={{*/}
                        {/*        backgroundColor:*/}
                        {/*            pathName === Pages.REWARDS_CATALOG ? '#e8f5ff' : '',*/}
                        {/*    }}*/}
                        {/*>*/}
                        {/*    <Link href={Pages.REWARDS_CATALOG}>Catalog</Link>*/}
                        {/*</span>*/}
                        <span
                            style={{
                                backgroundColor: pathName === Pages.REWARDS_BADGES ? '#e8f5ff' : '',
                            }}
                        >
                            <Link
                                href={Pages.REWARDS_BADGES}
                                style={{
                                    color: pathName === Pages.REWARDS_BADGES ? '#0059c8' : '',
                                }}
                            >
                                <Award strokeWidth={1.5} size={20} /> Badge
                            </Link>
                        </span>
                        <span
                            style={{
                                backgroundColor:
                                    pathName === Pages.REWARDS_TRANSACTIONS ? '#e8f5ff' : '',
                            }}
                        >
                            <Link
                                href={Pages.REWARDS_TRANSACTIONS}
                                style={{
                                    color: pathName === Pages.REWARDS_TRANSACTIONS ? '#0059c8' : '',
                                }}
                            >
                                <ListChecks strokeWidth={1.5} size={20} /> Transaction
                            </Link>
                        </span>
                    </div>
                </div>
            )}
            {userRole === UserRoles.ADMIN && name === 'Organisation' && (
                <div className={cx(styles.bodyC, { [styles.bodyChild]: isChild })}>
                    <div className={styles.bodyChildLi}>
                        <span
                            style={{
                                backgroundColor:
                                    pathName === Pages.ORGANISATION_PEOPLE ? '#e8f5ff' : '',
                            }}
                        >
                            <Link
                                href={Pages.ORGANISATION_PEOPLE}
                                style={{
                                    color: pathName === Pages.ORGANISATION_PEOPLE ? '#0059c8' : '',
                                }}
                            >
                                <UserRound strokeWidth={1.5} size={20} /> People
                            </Link>
                        </span>
                        <span
                            style={{
                                backgroundColor:
                                    pathName === Pages.ORGANISATION_TEAMS ? '#e8f5ff' : '',
                            }}
                        >
                            <Link
                                href={Pages.ORGANISATION_TEAMS}
                                style={{
                                    color: pathName === Pages.ORGANISATION_TEAMS ? '#0059c8' : '',
                                }}
                            >
                                <UsersRound strokeWidth={1.5} size={20} /> Team
                            </Link>
                        </span>
                        <span
                            style={{
                                backgroundColor:
                                    pathName === Pages.ORGANISATION_DEPARTMENTS ? '#e8f5ff' : '',
                            }}
                        >
                            <Link
                                href={Pages.ORGANISATION_DEPARTMENTS}
                                style={{
                                    color:
                                        pathName === Pages.ORGANISATION_DEPARTMENTS
                                            ? '#0059c8'
                                            : '',
                                }}
                            >
                                <UsersRound strokeWidth={1.5} size={20} /> Department
                            </Link>
                        </span>
                        <span
                            style={{
                                backgroundColor:
                                    pathName === Pages.ORGANISATION_IMPORTS ? '#e8f5ff' : '',
                            }}
                        >
                            <Link
                                href={Pages.ORGANISATION_IMPORTS}
                                style={{
                                    color: pathName === Pages.ORGANISATION_IMPORTS ? '#0059c8' : '',
                                }}
                            >
                                <FileUp strokeWidth={1.5} size={20} /> Import
                            </Link>
                        </span>
                    </div>
                </div>
            )}
        </Tooltip>
    );
};

export default memo(NavCard);
