'use client';

import React from 'react';
import styles from './BudgetAllocationOverview.module.scss';
import { Select } from '@contentful/f36-components';
import Card from '@components/Card/Card';
import Star from '@assets/ic-3d-star.svg';

interface Props {
    title?: string;
    role?: string;
}

const BudgetAllocationOverview = ({ title, role }: Props) => {
    const totalBudget = 100000;
    const totalAllocated = budget.reduce((acc, el) => acc + el.allocated, 0);

    return (
        <Card className={styles.root}>
            <header className={styles.rootHeader}>
                <span className={styles.rootHeaderTitle}>{title}</span>
                {!role && (
                    <Select>
                        <Select.Option value="optionOne">Q3 2023</Select.Option>
                        <Select.Option value="optionTwo">Q4 2023</Select.Option>
                    </Select>
                )}
            </header>
            <div className={styles.rootFirst}>
                <div className={styles.rootFirstLeft}>
                    <Star />
                    <span>10,000,00 Allocated</span>
                </div>
                {!role && (
                    <div className={styles.rootFirstRight}>
                        <Star />
                        <span>25,000 remaining in vault</span>
                    </div>
                )}
            </div>
            <div className={styles.rootSecond}>
                <div
                    style={{ width: `${(totalAllocated / totalBudget) * 100}%` }}
                    className={styles.rootSecondLeft}
                >
                    {budget.map((el) => (
                        <div
                            style={{
                                width: `${(el.allocated / totalAllocated) * 100}%`,
                                backgroundColor: el.color + '50',
                            }}
                            key={el.id}
                            className={styles.rootSecondItem}
                        >
                            <div
                                style={{
                                    width: `${((el.allocated - el.remaining) / el.allocated) * 100}%`,
                                    backgroundColor: el.color,
                                }}
                                className={styles.rootSecondItem}
                            />
                        </div>
                    ))}
                </div>
                <div
                    style={{ width: `${((totalBudget - totalAllocated) / totalBudget) * 100}%` }}
                    className={styles.rootSecondRight}
                />
            </div>
            <div className={styles.rootThird}>
                {budget.map((el) => (
                    <div key={el.id} className={styles.rootThirdItem}>
                        <div
                            style={{
                                backgroundColor: el.color + '50',
                            }}
                            className={styles.rootThirdItemCircle}
                        />
                        <span>{el.name}</span>
                    </div>
                ))}
            </div>
        </Card>
    );
};

export default BudgetAllocationOverview;

const budget = [
    {
        id: 1,
        name: 'Engineering',
        allocated: 20000,
        remaining: 12000,
        color: '#40A0FF',
    },
    {
        id: 2,
        name: 'Marketing',
        allocated: 10000,
        remaining: 3000,
        color: '#F07F23',
    },
    {
        id: 3,
        name: 'Sales',
        allocated: 15000,
        remaining: 8000,
        color: '#FF707D',
    },
    {
        id: 4,
        name: 'Human Resources',
        allocated: 12000,
        remaining: 2000,
        color: '#AE89FF',
    },
    {
        id: 5,
        name: 'Finance',
        allocated: 5000,
        remaining: 1500,
        color: '#FFD960',
    },
    {
        id: 6,
        name: 'Design',
        allocated: 25000,
        remaining: 10000,
        color: '#5DB057',
    },
];
