import React, { useCallback, useEffect, useRef, useState } from 'react';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import { Button, Checkbox, Select, Spinner } from '@contentful/f36-components';
import { ChevronLeftIcon, CloseIcon, WarningIcon } from '@contentful/f36-icons';
import styles from './ConfirmImport.module.scss';
import SearchBar from '@components/SearchBar/SearchBar';
import cx from 'classnames';
import { ApiResponse, User } from '@common/types/apiDataTypes';
import Notification from '@components/Notification';
import Loader from '@components/Loader/Loader';
import useInfinityScrolling from '@hooks/infiniteScrolling';
import miscStore from '@store/miscStore';

interface ConfirmImportProps {
    closePopup: () => void;
    data: File | undefined;
}

const ConfirmImport = ({ closePopup, data }: ConfirmImportProps) => {
    const fetchNext = miscStore((state) => state.fetchNext);
    const setFetchNext = miscStore((state) => state.setFetchNext);
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);

    const [peoples, peopleLoading, _, setPeoples] = useApi<ApiResponse<User>>({
        method: 'GET',
        url: EndPoints.PEOPLE_BULK_IMPORT,
    });
    useInfinityScrolling({ scrollContainerRef, fetchNext, setFetchNext });

    const [formData, setFormData] = useState<{ user_ids: string[] }>();
    const [loading, setLoading] = useState(false);
    const [checkedAll, setCheckedAll] = useState(false);

    const submitForm = async () => {
        setLoading(true);
        const url = checkedAll ? EndPoints.APPROVE_ALL_BULK_USER : EndPoints.APPROVE_BULK_USER;
        const [res] = await makeApiRequest({
            method: 'POST',
            url: url,
            requestConfig: { data: !checkedAll && formData },
        });
        if (res) {
            Notification.success('Member invited successfully');
            setFormData(undefined);
        } else {
            Notification.error('Failed to invited member');
        }
        setLoading(false);
    };

    const handleCheckAll = useCallback(
        (events: React.ChangeEvent<HTMLInputElement>) => {
            setCheckedAll(events.target.checked);
            if (events.target.checked) {
                setFormData({
                    user_ids: peoples?.results?.map((el) => el.id) ?? [],
                });
            } else {
                setFormData({ user_ids: [] });
            }
        },
        [peoples?.results],
    );

    const handleChecked = useCallback((events: React.ChangeEvent<HTMLInputElement>, id: string) => {
        setFormData((prv) => {
            if (events.target.checked) {
                return {
                    user_ids: [...(prv?.user_ids ?? ''), id],
                };
            } else {
                return {
                    user_ids: prv?.user_ids.filter((el) => el !== id) ?? [],
                };
            }
        });
    }, []);

    const fetchImports = useCallback(async () => {
        // let pageNo;

        const pageParam = peoples?.next?.split('page=')[1];
        const pp = pageParam?.split('&')[0];
        const pageNo = Number(pp);
        if (!pageNo) return;

        const [res] = await makeApiRequest<ApiResponse<User>>({
            url: EndPoints.PEOPLE_BULK_IMPORT,
            requestConfig: {
                params: {
                    page: pageNo,
                },
            },
        });
        if (res) {
            if (pageNo > 1) {
                setPeoples((prv) => {
                    if (!prv) return prv;
                    return {
                        ...prv,
                        ...res,
                        results: [...prv?.results, ...res?.results],
                    };
                });
            }
        }
        setFetchNext(false);
    }, [peoples?.next, setFetchNext, setPeoples]);

    useEffect(() => {
        if (fetchNext) {
            void fetchImports();
        }
    }, [fetchNext]);

    return (
        <div className={styles.root}>
            <header className={styles.rootHeader}>
                <div className={styles.rootHeaderLeft}>
                    <Button onClick={closePopup}>
                        <ChevronLeftIcon variant="secondary" />
                    </Button>
                    <span>Bulk Import </span>
                </div>
                <span onClick={closePopup}>
                    <CloseIcon variant={'secondary'} />
                </span>
            </header>

            <div className={styles.rootTop}>
                <SearchBar />
                <Select>
                    <Select.Option isDisabled={!formData} id={''} value="optionOne">
                        All Departments
                    </Select.Option>
                </Select>
                <Select>
                    <Select.Option isDisabled={!formData} id={''} value="optionOne">
                        All Teams
                    </Select.Option>
                </Select>
            </div>

            <div className={styles.rootBody}>
                <header className={cx(styles.rootBodyGrid, styles.rootBodyHeader)}>
                    <Checkbox
                        isChecked={
                            peoples?.results?.length === formData?.user_ids?.length &&
                            formData?.user_ids?.length !== 0
                        }
                        onChange={handleCheckAll}
                    />
                    <span>Name</span>
                    <span>Department</span>
                    <span>Team(s)</span>
                    <span>Role(s)</span>
                </header>
                <div ref={scrollContainerRef} className={styles.rootBodyEmps}>
                    {peoples?.results.map((el) => (
                        <div key={el?.id} className={cx(styles.rootBodyGrid, styles.rootBodyItem)}>
                            <Checkbox
                                isChecked={formData?.user_ids.includes(el.id)}
                                onChange={(event) => handleChecked(event, el.id)}
                            />
                            <div className={styles.rootBodyName}>
                                <span>
                                    {el?.first_name} {el?.last_name}
                                </span>
                                <span>{el?.email}</span>
                            </div>
                            <span className={styles.rootBodyTitle}>
                                {el.departments.map((depa) => (
                                    <span key={depa}>{depa}</span>
                                ))}
                            </span>
                            {el?.status === 'existing' ? (
                                <div className={styles.rootBodyErrorBlock}>
                                    <WarningIcon variant={'warning'} />
                                    <div className={styles.rootBodyErrorBlockText}>
                                        <span>Unable to import</span>
                                        <span>Employee already exists in the database</span>
                                    </div>
                                    {/*<Button>*/}
                                    {/*    <DownloadIcon variant={'secondary'} />*/}
                                    {/*</Button>*/}
                                </div>
                            ) : (
                                <>
                                    <div>
                                        {el.teams.map((depa) => (
                                            <span key={depa}>{depa}</span>
                                        ))}
                                    </div>
                                    <div>
                                        {el.job_titles.map((depa, idx) => (
                                            <span key={depa}>{depa}</span>
                                        ))}
                                    </div>
                                    {/*<Multiselect*/}
                                    {/*    // currentSelection={selectedOptions<Team>(teams ?? [], formData.teams ?? [])}*/}
                                    {/*    popoverProps={{ isFullWidth: true }}*/}
                                    {/*>*/}
                                    {/*    {teams?.results?.map((space) => (*/}
                                    {/*        <Multiselect.Option*/}
                                    {/*            key={`key-${space.id}`}*/}
                                    {/*            itemId={`teams-${space.name}`}*/}
                                    {/*            value={space.id}*/}
                                    {/*            label={space.name}*/}
                                    {/*            onSelectItem={() => {}}*/}
                                    {/*        />*/}
                                    {/*    ))}*/}
                                    {/*</Multiselect>*/}
                                    {/*<Multiselect*/}
                                    {/*    // currentSelection={selectedOptions<Role>(roles ?? [], formData.job_titles ?? [])}*/}
                                    {/*    popoverProps={{ isFullWidth: true }}*/}
                                    {/*>*/}
                                    {/*    {roles?.results?.map((space) => (*/}
                                    {/*        <Multiselect.Option*/}
                                    {/*            key={`key-${space.id}`}*/}
                                    {/*            itemId={`job_titles-${space.name}`}*/}
                                    {/*            value={space.id}*/}
                                    {/*            label={space.name}*/}
                                    {/*            onSelectItem={() => {}}*/}
                                    {/*            isChecked={formData?.job_titles?.includes(space.id)}*/}
                                    {/*        />*/}
                                    {/*    ))}*/}
                                    {/*</Multiselect>*/}
                                </>
                            )}
                        </div>
                    ))}
                </div>
                {peopleLoading && <Loader />}
            </div>
            <div className={styles.rootFooter}>
                <Button
                    endIcon={loading ? <Spinner variant="white" /> : <> </>}
                    variant="primary"
                    type="submit"
                    onClick={submitForm}
                >
                    Confirm Import
                </Button>
                {/*<Button>Export all errors</Button>*/}
            </div>
        </div>
    );
};

export default ConfirmImport;
