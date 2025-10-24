import React, { useCallback, useEffect, useRef, useState } from 'react';
import Card from '@components/Card/Card';
import styles from './SelectWithSearch.module.scss';
import { SkeletonRow } from '@contentful/f36-components';
import { ApiResponse, Employee } from '@common/types/apiDataTypes';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { debounce } from '@common/utils';
import cx from 'classnames';
import miscStore from '@store/miscStore';
import useInfinityScrolling from '@hooks/infiniteScrolling';
import Avatar from '@components/UserAvatar/userAvatar';
import { AppreciationPayload } from '@common/types/apiPayloadTypes';
import userStore from '@store/userStore';
import Notification from '@components/Notification';
import { EndPoints } from '@common/enum';

const SelectWithSearch = ({
    url,
    setSelectedEmployee,
    className,
    isInvalid,
    setAppreciation,
    setReceiver,
    setPopup,
}: {
    setSelectedEmployee?: (emp: Employee) => void;
    className?: string;
    url: string;
    isInvalid?: boolean;
    setAppreciation?: React.Dispatch<React.SetStateAction<Partial<AppreciationPayload>>>;
    setReceiver?: React.Dispatch<React.SetStateAction<Employee | undefined>>;
    setPopup?: (value: string) => void;
}) => {
    const currUser = userStore((state) => state.user);
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const fetchNext = miscStore((state) => state.fetchNext);
    const setFetchNext = miscStore((state) => state.setFetchNext);

    useInfinityScrolling({ scrollContainerRef, fetchNext, setFetchNext });

    const [employee, setEmployee] = useState<ApiResponse<Employee>>();
    const [searchValue, setSearchValue] = useState('');
    const [loading, setLoading] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(0);

    const handleSearchUser = useCallback(
        async (e?: React.ChangeEvent<HTMLInputElement>) => {
            setLoading(true);
            const searchVal = e?.target.value ?? searchValue;
            let pageNo = 1;
            if (employee?.next && searchValue === searchValue) {
                const pageParam = employee?.next?.split('page=')[1];
                const pp = pageParam?.split('&')[0];
                pageNo = Number(pp);
                if (!pageNo) return;
            }
            if (searchVal && searchVal.length > 2) {
                const [employees] = await makeApiRequest<ApiResponse<Employee>>({
                    url: url,
                    method: 'GET',
                    requestConfig: { params: { search: searchVal, page: pageNo } },
                });
                setEmployee(employees);
            } else {
                setEmployee(undefined);
            }
            setLoading(false);
        },
        [employee?.next, searchValue, url],
    );

    const handleSelectEmployee = useCallback(
        (e: React.MouseEvent<HTMLButtonElement>) => {
            const userId = e.currentTarget.id;
            if (url === EndPoints.PEOPLE_EMPLOYEES && userId === currUser?.id) {
                return Notification.warning("You're not allowed to appreciate yourself.");
            }
            const user = employee?.results.find((user) => user.id === userId) ?? null;
            if (user) {
                const name = user.name ? user.name : user.first_name + ' ' + user.last_name;
                if (setSelectedEmployee) {
                    setSelectedEmployee(user);
                    setAppreciation?.((prv) => ({
                        ...prv,
                        recipient: user?.id,
                    }));
                    if (setReceiver) setReceiver(user);
                }
                setSearchValue(name);
                setEmployee(undefined);
                if (setPopup) setPopup('');
            }
        },
        [
            currUser?.id,
            employee?.results,
            setAppreciation,
            setPopup,
            setReceiver,
            setSelectedEmployee,
            url,
        ],
    );

    const debouncedHandleInputChange = useCallback(
        debounce((e: React.ChangeEvent<HTMLInputElement>) => {
            void handleSearchUser(e);
        }, 300),
        [],
    );

    const handleOnChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            setSearchValue(e.target.value);
            debouncedHandleInputChange(e);
        },
        [debouncedHandleInputChange],
    );

    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent<HTMLInputElement>) => {
            if (employee?.results.length === 0) return;

            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setHighlightedIndex((prev) => {
                    const newValue = Math.min(prev + 1, (employee?.results?.length ?? 0) - 1);
                    if (newValue > 4) {
                        scrollContainerRef.current?.scrollBy({ top: 65, behavior: 'smooth' });
                    }

                    return newValue;
                });
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setHighlightedIndex((prev) => {
                    const newValue = Math.max(prev - 1, 0);
                    if (newValue < (employee?.results?.length ?? 0) - 4)
                        scrollContainerRef.current?.scrollBy({ top: -65, behavior: 'smooth' });
                    return newValue;
                });
            } else if (e.key === 'Enter') {
                e.preventDefault();
                const user = employee?.results[highlightedIndex];
                if (user) {
                    setSelectedEmployee?.(user);
                    setAppreciation?.((prv) => ({
                        ...prv,
                        recipient: user?.id,
                    }));
                    setSearchValue(user.name || `${user.first_name} ${user.last_name}`);
                    setEmployee(undefined);
                }
            }
        },
        [employee?.results, highlightedIndex, setAppreciation, setSelectedEmployee],
    );

    useEffect(() => {
        if (fetchNext) {
            void handleSearchUser();
        }
    }, [fetchNext]);

    return (
        <div className={styles.root}>
            <input
                autoFocus={true}
                defaultValue={0}
                value={searchValue ?? ''}
                onChange={handleOnChange}
                placeholder={'Type someone’s name...'}
                className={className}
                enterKeyHint={'done'}
                onKeyDown={handleKeyDown}
            />
            {loading && employee?.results.length === 0 && (
                <Card className={styles.rootBodyOptions} style={{ width: '258px' }}>
                    <SkeletonRow columnCount={1} rowCount={3} />
                </Card>
            )}
            {(employee?.results.length ?? 0) > 0 && (
                <div ref={scrollContainerRef} className={styles.rootBodyOptions}>
                    {employee?.results.map((user, idx) => (
                        <button
                            id={user.id}
                            onClick={handleSelectEmployee}
                            className={cx(styles.rootBodyOption, {
                                [styles.rootBodyOptionSelected]: idx === highlightedIndex,
                            })}
                            key={user.id}
                        >
                            {url === '/people/employees' && (
                                <Avatar profile_image={user?.profile_image} />
                            )}
                            <div className={styles.rootBodyOptionRight}>
                                <span className={styles.rootBodyOptionRightName}>
                                    {user.first_name} {user.last_name} {user.name}
                                </span>
                                <span className={styles.rootBodyOptionRightEmail}>
                                    {user.email}
                                </span>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default SelectWithSearch;
