import React, { useCallback, useEffect, useState } from 'react';
import styles from './NavigationBar.module.scss';
import { EndPoints, Pages } from '@common/enum';
import { Popover } from '@contentful/f36-components';
import UserMenuPopup from '@components/UserMenuPopup/UserMenuPopup';
import userStore from '@store/userStore';
import miscStore from '@store/miscStore';
import { ApiResponse, NotificationCount, VoucherProduct } from '@common/types/apiDataTypes';
import { usePathname, useRouter } from 'next/navigation';
import NotificationPopup from '@components/NotificationPopup/NotificationPopup';
import Star from '@assets/ic-3d-star.svg';
import Bell from '@assets/ic-bell.svg';
import cx from 'classnames';
import NotificationAside from '@components/NotificationAside/NotificationAside';
import feedStore from '@store/feedStore';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { useDebounce } from '@hooks/useDebounce';
import UserName from '@components/UserName/UserName';
import { ChevronDown } from 'lucide-react';

interface searchDataType {
    name: string;
    id: string;
    image: string;
}

const NavigationBar = () => {
    const path = usePathname();
    const router = useRouter();
    const currUser = userStore((state) => state);
    const userImage = miscStore((state) => state.userImage);
    const notificationCountStore = miscStore((state) => state.notificationCount);
    const setSearchValue = feedStore((state) => state.setSearchValue);
    const setSearch = miscStore((state) => state.setSearchValue);
    const searchValue = miscStore((state) => state.searchValue);

    const [popOver, setPopOver] = React.useState<string>('');
    const [searchData, setSearchData] = useState<searchDataType[]>();
    const [loading, setLoading] = useState(false);
    const [isFocused, setIsFocused] = useState(false);

    const handlePopOverOpen = useCallback((pop?: string) => {
        setPopOver(pop ?? '');
    }, []);

    // const { sendMessage } = useWebSocket(`ws://127.0.0.1:8000/ws/notifications/?token=${token}`);

    // const [notificationCount] = useApi<NotificationCount>({
    //     url: EndPoints.NOTIFICATIONS,
    //     requestConfig: { params: { isUnreadCount: true } },
    //     update: true,
    // });

    const fetchData = useCallback(async () => {
        setLoading(true);
        const [res, err] = await makeApiRequest<ApiResponse<VoucherProduct>>({
            url: EndPoints.REWARDS_VOUCHERS,
            requestConfig: {
                params: { search: searchValue },
            },
        });
        if (res) {
            const data = res?.results?.map((item) => {
                return {
                    name: item?.name,
                    id: item?.id,
                    image: item?.image_url,
                };
            });
            setSearchData(data);
        }
        setLoading(false);
    }, [searchValue]);

    const debounceUse = useDebounce(fetchData, 500);

    const handleSearchKey = useCallback(
        (e: React.KeyboardEvent<HTMLInputElement>) => {
            const value = (e.target as HTMLInputElement).value;
            if (e.key === 'Enter') {
                setSearchValue(value);
            }
        },
        [setSearchValue],
    );

    useEffect(() => {
        if (
            searchValue &&
            (path === '/market-place' || path?.startsWith('/market-place/product'))
        ) {
            void debounceUse();
        } else {
            setSearchData([]);
        }
    }, [debounceUse, path, searchValue]);

    return (
        <div className={styles.root}>
            {/* <div className={styles.rootLogo}>
                {isSideBarOpen ? <PanelRightOpen size={20} color='#67728a' onClick={() => setIsSideBarOpen(!isSideBarOpen)} /> : <PanelLeftOpen size={20} color='#67728a' onClick={() => setIsSideBarOpen(!isSideBarOpen)} />}
            </div> */}
            <div
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                className={styles.rootSearch}
            >
                {/* {(path === Pages.FEED ||
                    path === '/market-place' ||
                    path?.startsWith('/market-place/product')) && (
                        <TextInput
                            // onKeyDown={handleSearchKey}
                            icon={<SearchIcon size='xlarge' />}
                            value={path === Pages.FEED ? feedSearchValue : searchValue}
                            onInput={handleChangeInput}
                            type="search"
                            placeholder={` ${path === Pages.FEED
                                ? 'Search appreciations...'
                                : 'Search for products, rewards, gift cards, vouchers and etc'
                                }`}
                        />
                    )} */}
                {isFocused && (
                    <>
                        {loading ? (
                            <div className={styles.rootSearchData}>Searching...</div>
                        ) : (
                            (searchData?.length ?? 0) > 0 && (
                                <div className={styles.rootSearchData}>
                                    {searchData?.map((str) => (
                                        <>
                                            <span
                                                onMouseDown={() => {
                                                    router.push(`/market-place/${str?.id}`);
                                                    setIsFocused(false);
                                                }}
                                            >
                                                {str?.name}
                                            </span>
                                        </>
                                    ))}
                                </div>
                            )
                        )}
                    </>
                )}
            </div>
            <div className={styles.rootRight}>
                <Popover>
                    <Popover.Trigger>
                        <button
                            onClick={() => {
                                if (path !== EndPoints.NOTIFICATIONS) {
                                    handlePopOverOpen(popOver === 'noti' ? '' : 'noti');
                                }
                            }}
                        >
                            <span className={styles.rootSvg}>
                                <Bell />
                            </span>
                            {typeof notificationCountStore?.unread_count === 'number' &&
                                notificationCountStore.unread_count > 0 && (
                                    <span className={styles.rootNotification}>
                                        {notificationCountStore.unread_count > 99
                                            ? '99+'
                                            : `${notificationCountStore?.unread_count}`}
                                    </span>
                                )}
                        </button>
                    </Popover.Trigger>
                    <Popover.Content className={styles.rootBodyItemElementPop}>
                        <NotificationPopup handlePopOverOpen={handlePopOverOpen} />
                    </Popover.Content>
                </Popover>
                <div
                    className={cx(styles.rootRightAside, {
                        [styles.rootRightAsideOpen]: popOver === 'noti',
                    })}
                >
                    <NotificationAside popOver={popOver} handlePopOverOpen={handlePopOverOpen} />
                </div>

                <div className={styles.rootRightPoints}>
                    <Star />
                    <span>{currUser?.points?.points}</span>
                </div>
                <Popover isOpen={popOver === 'menu'} onClose={() => handlePopOverOpen('')}>
                    <Popover.Trigger>
                        <button onClick={() => handlePopOverOpen(popOver === 'menu' ? '' : 'menu')}>
                            {/* <UserAvatar
                                name={`${currUser?.user?.first_name} ${currUser?.user?.last_name}`}
                                isPopup={false}
                                profile_image={userImage ?? currUser?.user?.profile_image}
                            /> */}
                            <UserName
                                name={`${currUser?.user?.first_name}`}
                                id={currUser?.user?.id}
                                image={userImage ?? currUser?.user?.profile_image}
                                isOpenProfile={false}
                                isImage={true}
                            />
                            <div
                                className={cx(styles.rootRightIcon, {
                                    [styles.rootRightIconOpen]: popOver === 'menu',
                                })}
                            >
                                <ChevronDown color="black" size={16} />
                            </div>
                        </button>
                    </Popover.Trigger>
                    <Popover.Content className={styles.rootBodyItemElementPop}>
                        <UserMenuPopup onClose={() => handlePopOverOpen('')} />
                    </Popover.Content>
                </Popover>
            </div>
        </div>
    );
};

export default NavigationBar;
