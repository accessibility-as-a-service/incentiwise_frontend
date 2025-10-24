'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import UserAside from './UserAside/UserAside';
import cx from 'classnames';
import { Button, Modal, Tabs } from '@contentful/f36-components';
import { ChevronLeftIcon } from '@contentful/f36-icons';
import { useParams, usePathname, useRouter } from 'next/navigation';
import PageTitle from '@components/PageTitle/PageTitle';
import styles from './Layout.module.scss';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import { Employee, EmployeeProfileResponse } from '@common/types/apiDataTypes';
import { EndPoints, Pages } from '@common/enum';
import employeeStore from '@store/employeeStore';
import Notification from '@components/Notification';
import AddMemberPopup from '../../PeopleHeader/AddMemberPopup/AddMemberPopup';
import useInfinityScrolling from '@hooks/infiniteScrolling';
import organisationStore from '@store/organisationStore';

interface LayoutProps {
    children: React.ReactElement<{ employee: EmployeeProfileResponse }>;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const router = useRouter();
    const pathName = usePathname();
    const { user } = useParams();

    const fetchNext = organisationStore((state) => state.fetchNext);
    const setFetchNext = organisationStore((state) => state.setFetchNext);

    useInfinityScrolling({ scrollContainerRef, fetchNext, setFetchNext });

    const [isEditEmp, setIsEditEmp] = React.useState(false);
    const closePopup = useCallback(() => {
        setIsEditEmp(false);
    }, []);

    const [employee, loading] = useApi<Employee>({
        url: EndPoints.PEOPLE_EMPLOYEES,
        requestConfig: { params: { id: user } },
    });
    const empStore = employeeStore((state) => state);

    const [deactivateLoading, setDeactivateLoading] = useState(false);

    const handleDetailPageChange = useCallback(
        (e: React.MouseEvent<HTMLButtonElement>) => {
            const id = e.currentTarget.id;
            const path = pathName.split('/');
            path.pop();
            path.push(id);
            const newPath = path.join('/');
            router.push(newPath);
        },
        [pathName, router],
    );

    const deleteEmployee = useCallback(async () => {
        setDeactivateLoading(true);
        const id = employee?.id;
        const [_, err] = await makeApiRequest<Employee>({
            method: 'DELETE',
            url: EndPoints.PEOPLE_EMPLOYEES,
            requestConfig: { params: { id } },
        });

        if (!err) {
            router.push(Pages.ORGANISATION_PEOPLE);
        } else {
            Notification.error(err?.message ?? 'Something went wrong');
        }
        setDeactivateLoading(false);
    }, [employee?.id, router]);

    useEffect(() => {
        empStore.setLoading(loading);
        empStore.setEmployee(employee || null);
    }, [loading]);

    return (
        <>
            <div ref={scrollContainerRef} className={styles.root}>
                <PageTitle
                    className={styles.rootPageHeader}
                    header={(employee?.first_name ?? '') + ' ' + (employee?.last_name ?? '')}
                    subHeader={'View your coworker’s details and activity.'}
                />
                <header className={cx(styles.rootHeader)}>
                    <Tabs currentTab={pathName.split('/').pop()} className={styles.rootHeaderLeft}>
                        <Button className={styles.rootHeaderBtn} onClick={router.back}>
                            <ChevronLeftIcon variant={'secondary'} />
                        </Button>
                        <Tabs.List>
                            <button id={'user-overview'} onClick={handleDetailPageChange}>
                                <Tabs.Tab panelId={'user-overview'}>Overview</Tabs.Tab>
                            </button>
                            <button id={'user-transactions'} onClick={handleDetailPageChange}>
                                <Tabs.Tab panelId={'user-transactions'}>Transaction</Tabs.Tab>
                            </button>
                        </Tabs.List>
                    </Tabs>
                    <div className={styles.rootHeaderRight}>
                        <Button isLoading={deactivateLoading} onClick={deleteEmployee}>
                            Deactivate Member
                        </Button>
                        <Button
                            onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                                e.stopPropagation();
                                setIsEditEmp(true);
                            }}
                        >
                            Edit Member
                        </Button>
                    </div>
                </header>
                <UserAside employee={employee} />
                {children}
            </div>
            <Modal size={'636px'} isShown={isEditEmp} onClose={closePopup}>
                <AddMemberPopup isEditEmp={true} data={employee} closePopup={closePopup} />
            </Modal>
        </>
    );
};

export default Layout;
