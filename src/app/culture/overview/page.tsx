'use client';

import React, { useCallback, useEffect, useState } from 'react';
import BudgetAllocationOverview from './BudgetAllocationOverview/BudgetAllocationOverview';

import styles from './Overview.module.scss';
import useApi from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import DepartmentBudget from './DepartmentBudget/DepartmentBudget';
import { ApiResponse, DepartmentRequest } from '@common/types/apiDataTypes';
import SkeletonCard from '@components/ui/SkeletonCard/SkeletonCard';
import { currentQuarter } from '@common/utils';
import Card from '@components/Card/Card';
import EmptyTransaction from '@components/EmptyTransaction/EmptyTransaction';
import ic_no_badge from '@assets/ic-budget.webp';

const Page = () => {
    const [quarter, setQuarter] = React.useState<number>(currentQuarter);
    const [data, setData] = useState<DepartmentRequest[]>();
    const [overviewRequest, loading] = useApi<ApiResponse<DepartmentRequest>>({
        url: EndPoints.CULTURE_ALL_BUDGET_REQUEST,
    });
    const handleFilter = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
        setQuarter(parseInt(e.target.value));
    }, []);

    const quarterDepartmentTeams = useCallback(() => {
        const array = overviewRequest?.results
            ?.map((department) => ({
                ...department,
                team_request: department.team_request.filter((team) => team?.quarter === quarter),
            }))
            .filter((dept) => dept?.team_request?.length > 0);
        setData(array);
    }, [overviewRequest?.results, quarter]);

    useEffect(() => {
        void quarterDepartmentTeams();
    }, [quarterDepartmentTeams]);

    return (
        <div className={styles.root}>
            {loading ? (
                <>
                    <SkeletonCard minHeight={'200px'} />
                    <SkeletonCard minHeight={'200px'} />
                    <SkeletonCard minHeight={'200px'} />
                </>
            ) : (
                <BudgetAllocationOverview
                    departmentRequest={data ?? []}
                    title="Allocation"
                    handleFilter={handleFilter}
                    quarter={quarter}
                />
            )}
            {!loading && data?.length === 0 && (
                <Card>
                    <EmptyTransaction
                        img={ic_no_badge}
                        text1="No requests from departments yet."
                        text2="As soon as departments start submitting, you’ll see them listed here."
                    />
                </Card>
            )}
            {data?.map((department, idx: number) => (
                <DepartmentBudget key={idx} department={department} />
            ))}
        </div>
    );
};

export default Page;
