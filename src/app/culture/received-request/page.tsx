'use client';

import DepartmentBudgetRequest from './DepartmentBudgetRequest/DepartmentBudgetRequest';
import styles from './ReceivedRequest.module.scss';
import useApi from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import { ApiResponse, OrganizationData } from '@common/types/apiDataTypes';
import SkeletonCard from '@components/ui/SkeletonCard/SkeletonCard';
import React from 'react';
import EmptyTransaction from '@components/EmptyTransaction/EmptyTransaction';
import ic_no_badge from '@assets/ic-budget.webp';
import Card from '@components/Card/Card';

const Page = () => {
    const [departmentBudgetRequests, loading] = useApi<ApiResponse<OrganizationData>>({
        url: EndPoints.CULTURE_TEAM_BUDGET_APPROVE,
    });
    return (
        <div className={styles.root}>
            {loading && (
                <>
                    <SkeletonCard minHeight={'90px'} />
                    <SkeletonCard minHeight={'169px'} />
                    <SkeletonCard minHeight={'350px'} />
                </>
            )}
            {!loading && departmentBudgetRequests?.results?.length === 0 && (
                <Card>
                    <EmptyTransaction
                        img={ic_no_badge}
                        text1={'No request created yet from teams.'}
                        text2={'When teams are sending requests you will see'}
                    />
                </Card>
            )}
            {departmentBudgetRequests?.results.map((departmentBudgetRequest, index: number) => (
                <DepartmentBudgetRequest data={departmentBudgetRequest} key={index} />
            ))}
        </div>
    );
};

export default Page;
