import React, { useCallback, useEffect, useState } from 'react';
import { Box, FormControl, List, ListItem, Popover, TextInput } from '@contentful/f36-components';
import { ChevronDownIcon } from '@contentful/f36-icons';
import styles from './SearchWithSelect.module.scss';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { ApiResponse } from '@common/types/apiDataTypes';
import Loader from '@components/Loader/Loader';
import { useDebounce } from '@hooks/useDebounce';

interface Props<T> {
    value?: string;
    onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
    url: string;
    selectName: string;
}

function CustomSearchableSelect<T extends { id: string; name: string }>({
    value,
    onChange,
    url,
    selectName,
}: Props<T>) {
    const [search, setSearch] = useState('');
    const [selectText, setSelectText] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [selectionItems, setSelectionItems] = useState<T[]>();
    const [filterItems, setFilterItems] = useState<T[]>();
    const [loading, setLoading] = useState(false);
    const selectedItem = selectionItems?.find((item) => item.id === value);

    const fetchData = useCallback(async () => {
        setLoading(true);
        const [res, err] = await makeApiRequest<ApiResponse<T>>({
            url: url,
            requestConfig: {
                params: {
                    search: search,
                },
            },
        });
        if (res) {
            if (search) {
                setFilterItems(res?.results);
            } else {
                setSelectionItems(res?.results);
            }
        }
        setLoading(false);
    }, [search, url]);

    const debouncedFunc = useDebounce(fetchData, 500);

    const filterItemsFunc = useCallback(
        (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            const value = e.target.value;
            setSearch(value);
            if (value) {
                void debouncedFunc();
            }
        },
        [debouncedFunc],
    );

    const handleSelect = (e: React.MouseEvent<HTMLLIElement>, id: string, name: string) => {
        setSearch('');
        setSelectText(name);
        setIsOpen(false);

        if (onChange) {
            const fakeEvent = {
                target: { value: id },
            } as unknown as React.ChangeEvent<HTMLSelectElement>; // ✅ cast to fix typing

            onChange(fakeEvent); // ✅ pass full event
        }
    };

    useEffect(() => {
        void fetchData();
    }, [url]);

    return (
        <FormControl className={styles.root} style={{ marginBottom: 0 }}>
            <Popover isOpen={isOpen} onClose={() => setIsOpen(false)} placement="bottom-start">
                <Popover.Trigger>
                    <TextInput
                        placeholder={`Select ${selectName}s`}
                        value={selectText}
                        isReadOnly={true}
                        icon={<ChevronDownIcon />}
                        onClick={() =>
                            setIsOpen((prv) => {
                                if (prv) {
                                    setFilterItems(undefined);
                                    setSearch('');
                                }
                                return !prv;
                            })
                        }
                    />
                </Popover.Trigger>

                <Popover.Content>
                    <Box className={styles.rootBox} style={{ maxHeight: 200, overflowY: 'auto' }}>
                        <TextInput
                            type={'text'}
                            className={styles.rootBoxInput}
                            value={search}
                            placeholder="Search and select"
                            onChange={(e) => {
                                filterItemsFunc(e);
                            }}
                        />
                        <List className={styles.rootBoxList}>
                            {loading && <Loader />}
                            {}
                            {!loading &&
                                ((filterItems?.length ?? 0) > 0 ||
                                (selectionItems?.length ?? 0) > 0 ? (
                                    <>
                                        <ListItem
                                            className={styles.rootBoxListItem}
                                            key={''}
                                            onClick={(e) => handleSelect(e, '', '')}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            Add data
                                        </ListItem>
                                        {(filterItems ?? selectionItems)?.map((item) => (
                                            <ListItem
                                                className={styles.rootBoxListItem}
                                                key={item.id}
                                                onClick={(e) => handleSelect(e, item.id, item.name)}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                {item.name}
                                            </ListItem>
                                        ))}
                                    </>
                                ) : (
                                    <ListItem aria-disabled={true}>No results found</ListItem>
                                ))}
                        </List>
                    </Box>
                </Popover.Content>
            </Popover>
        </FormControl>
    );
}

export default CustomSearchableSelect;
