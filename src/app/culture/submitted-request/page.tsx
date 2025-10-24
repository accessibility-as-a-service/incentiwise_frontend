'use client';

import React from 'react';

import styles from './Overview.module.scss';
import useApi from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import BudgetAllocationOverview from './BudgetAllocationOverview/BudgetAllocationOverview';
import { ApiResponse, DepartmentRequest } from '@common/types/apiDataTypes';
import DepartmentBudget from './DepartmentBudget/DepartmentBudget';
//TODO : this page is not in use remove later
const Page = () => {
    const [overviewRequest] = useApi<ApiResponse<DepartmentRequest>>({
        url: EndPoints.CULTURE_DEPARTMENT_BUDGET_REQUEST,
    });
    return (
        <div className={styles.root}>
            <BudgetAllocationOverview title="Allocation" />
            {overviewRequest?.results?.map((department, idx: number) => (
                <DepartmentBudget key={idx} department={department} />
            ))}
        </div>
    );
};

export default Page;
