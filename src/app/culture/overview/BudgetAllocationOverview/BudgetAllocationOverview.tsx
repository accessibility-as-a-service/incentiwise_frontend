'use client';

import React, { useCallback } from 'react';
import styles from './BudgetAllocationOverview.module.scss';
import Card from '@components/Card/Card';
import Star from '@assets/ic-3d-star.svg';
import { DepartmentRequest, TeamRequest } from '@common/types/apiDataTypes';
import { QUARTER } from '@common/enum';
import { Select } from '@contentful/f36-components';

interface Props {
    title?: string;
    role?: string;
    departmentRequest?: DepartmentRequest[];
    teamRequest?: TeamRequest[];
    handleFilter?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
    quarter?: number;
}

type PointKey = 'request_points' | 'received_points' | 'used_points';

const BudgetAllocationOverview = ({
    title,
    role,
    teamRequest,
    departmentRequest,
    handleFilter,
    quarter,
}: Props) => {
    const colors = ['#e0b52e', '#F07F23', '#FF707D', '#AE89FF', '#FFD960', '#5DB057'];

    let departmentArr, totalBudget, totalAllocated, totalUsed;

    if (teamRequest) {
        departmentArr = [...new Set(teamRequest?.map((team) => team.team?.name))];

        totalBudget = teamRequest?.reduce(
            (acc, el) => acc + (el.received_points > 0 ? el.received_points : el.request_points),
            0,
        );

        totalUsed = teamRequest?.reduce((acc, el) => acc + el?.used_points, 0);

        totalAllocated = teamRequest?.reduce((acc, el) => acc + el.received_points, 0);
    } else {
        departmentArr = [
            ...new Set(departmentRequest?.map((department) => department?.department?.name)),
        ];

        totalBudget = departmentRequest?.reduce((deptAcc, department) => {
            const teamSum = department?.team_request?.reduce(
                (acc, team) =>
                    acc +
                    (team?.received_points > 0 ? team?.received_points : team?.request_points),
                0,
            );
            return teamSum + deptAcc;
        }, 0);

        totalAllocated = departmentRequest?.reduce((deptAcc, department) => {
            const teamSum = department?.team_request?.reduce(
                (acc, team) => acc + team?.received_points,
                0,
            );
            return teamSum + deptAcc;
        }, 0);
    }

    const totalPoints = useCallback((name: PointKey, el: DepartmentRequest) => {
        if (el?.team_request.length <= 0) return 0;
        return (
            // departmentRequest?.[idx]?.reduce((deptAcc, department) => {
            el?.team_request?.reduce((acc, team) => acc + team?.[name], 0) ?? 0
        );
    }, []);

    return (
        <Card className={styles.root}>
            <header className={styles.rootHeader}>
                <span className={styles.rootHeaderTitle}>{title}</span>
                {departmentRequest && (
                    <Select
                        value={quarter?.toString()}
                        name="quarter"
                        onChange={handleFilter}
                        className={styles.rootFirstSelect}
                    >
                        {Object.entries(QUARTER).map(([key, value]) => (
                            <Select.Option value={value} key={value}>
                                {key}
                            </Select.Option>
                        ))}
                    </Select>
                )}
            </header>
            <div className={styles.rootFirst}>
                <div className={styles.rootFirstLeft}>
                    <Star />
                    <span>{totalAllocated} Allocated</span>
                </div>
                {!role && (
                    <div className={styles.rootFirstRight}>
                        <Star />
                        <span>{(totalAllocated ?? 0) - (totalUsed ?? 0)} remaining in vault</span>
                    </div>
                )}
            </div>
            <div className={styles.rootSecond}>
                <div
                    style={{ width: `${((totalAllocated ?? 0) / (totalBudget ?? 0)) * 100}%` }}
                    className={styles.rootSecondLeft}
                >
                    {(teamRequest && teamRequest)?.map((el, idx) => (
                        <div
                            style={{
                                width: `${(el.received_points / (totalAllocated ?? 0)) * 100}%`,
                                backgroundColor: colors[idx] + '50',
                            }}
                            key={idx}
                            className={styles.rootSecondItem}
                        >
                            <div
                                style={{
                                    width: `${((el.received_points - el.used_points) / el.received_points) * 100}%`,
                                    backgroundColor: colors[idx],
                                }}
                                className={styles.rootSecondItem}
                            />
                        </div>
                    ))}
                    {(departmentRequest && departmentRequest)?.map((el, idx) => (
                        <div
                            style={{
                                width: `${(totalPoints('received_points', el) / totalPoints('request_points', el)) * 100}%`,
                                backgroundColor: colors[idx] + '50',
                            }}
                            key={idx}
                            className={styles.rootSecondItem}
                        >
                            <div
                                style={{
                                    width: `${((totalPoints('received_points', el) - totalPoints('used_points', el)) / totalPoints('received_points', el)) * 100}%`,
                                    backgroundColor: colors[idx],
                                }}
                                className={styles.rootSecondItem}
                            />
                        </div>
                    ))}
                </div>
                <div
                    style={{
                        width: `${(((totalBudget ?? 0) - (totalAllocated ?? 0)) / (totalBudget ?? 0)) * 100}%`,
                    }}
                    className={styles.rootSecondRight}
                />
            </div>
            <div className={styles.rootThird}>
                {departmentArr.map((el, idx) => (
                    <div key={el} className={styles.rootThirdItem}>
                        <div
                            style={{
                                backgroundColor: colors[idx] + '50',
                            }}
                            className={styles.rootThirdItemCircle}
                        />
                        <span>{el}</span>
                    </div>
                ))}
            </div>
        </Card>
    );
};
export default BudgetAllocationOverview;
