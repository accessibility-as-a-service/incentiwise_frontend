'use client';

import React, { useEffect } from 'react';
import styles from './Imports.module.scss';
import Card from '@components/Card/Card';
import useApi from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import organisationStore from '@store/organisationStore';
import { ApiResponse, ImportResponse } from '@common/types/apiDataTypes';
import { Skeleton } from '@contentful/f36-components';
import EmptyTransaction from '@components/EmptyTransaction/EmptyTransaction';
import { dateFormated } from '@common/utils';
import UserName from '@components/UserName/UserName';

const Page = () => {
    const setTotalImports = organisationStore((state) => state.setTotalImports);

    const [popOver, setPopOver] = React.useState(-1);

    const [bulk, bulkLoading] = useApi<ApiResponse<ImportResponse>>({
        url: EndPoints.BULK_IMPORTS_LOGS,
    });

    useEffect(() => {
        setTotalImports(bulk?.count ?? 0);
    }, [bulk, setTotalImports]);

    return (
        <Card className={styles.root}>
            <header className={styles.rootHeader}>
                <span>Name</span>
                <span>Imported On</span>
                <span>Imported By</span>
                <span>Entries Created</span>
                <span>Entries Updated</span>
                {/*<span>Errors</span>*/}
                {/*<span>Action</span>*/}
            </header>
            {bulkLoading ? (
                <Skeleton.Row rowCount={20} columnCount={5} />
            ) : !bulk?.results?.length ? (
                <EmptyTransaction
                    text1={'No import logs recorded yet'}
                    text2={'As you import files, this space will fill with \n valuable insights!'}
                />
            ) : (
                bulk?.results?.map((imp, idx) => (
                    <div key={idx} className={styles.rootItem}>
                        <div className={styles.rootItemElement}>
                            <span className={styles.rootItemElementName}>{imp?.name}</span>
                        </div>
                        <div className={styles.rootItemElement}>
                            <span>{dateFormated(imp?.created_at)}</span>
                        </div>
                        <UserName name={imp?.imported_by?.name} id={imp?.imported_by?.id} />

                        <span className={styles.rootItemElement}>
                            <span>{imp?.entries_count}</span>
                        </span>
                        <span className={styles.rootItemElement}>{imp?.entries_updated}</span>
                        {/*<span className={styles.rootItemElement}>{imp?.errors}</span>*/}
                        {/*<span className={styles.rootBodyItemElement}>*/}
                        {/*    <Popover isOpen={popOver === idx} onClose={handlePopOverOpen}>*/}
                        {/*        <Popover.Trigger>*/}
                        {/*            <Button*/}
                        {/*                variant={'transparent'}*/}
                        {/*                onClick={() => handlePopOverOpen(idx)}*/}
                        {/*            >*/}
                        {/*                <MoreVerticalIcon variant={'secondary'} />*/}
                        {/*            </Button>*/}
                        {/*        </Popover.Trigger>*/}
                        {/*        <Popover.Content className={styles.rootBodyItemElementPop}>*/}
                        {/*            <p>View more info</p>*/}
                        {/*        </Popover.Content>*/}
                        {/*    </Popover>*/}
                        {/*</span>*/}
                    </div>
                ))
            )}
        </Card>
    );
};

export default Page;
