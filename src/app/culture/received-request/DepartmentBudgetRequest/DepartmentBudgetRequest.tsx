'use client';

import styles from './DepartmentBudgetRequest.module.scss';
import Card from '@components/Card/Card';
import Logo from '@assets/ic-analytics.svg';
import Star from '@assets/ic-3d-star.svg';
import { UsersIcon } from '@contentful/f36-icons';
import userStore from '@store/userStore';
import Image from 'next/image';
import { Select } from '@contentful/f36-components';
import React, { useCallback, useEffect, useMemo } from 'react';
import TeamAllocation from '../TeamAllocation/TeamAllocation';
import BudgetAllocationOverview from '../../overview/BudgetAllocationOverview/BudgetAllocationOverview';
import { OrganizationData } from '@common/types/apiDataTypes';
import Badge from '@components/ui/Badge/Badge';
import { QUARTER } from '@common/enum';
import { currentQuarter } from '@common/utils';

interface Props {
    data: OrganizationData;
}

const DepartmentBudgetRequest = ({ data }: Props) => {
    const user = userStore((state) => state);
    const [isOpen, setIsOpen] = React.useState({ id: '' });
    const [departmentData, setDepartmentData] = React.useState<OrganizationData>();
    const [quarter, setQuarter] = React.useState<number>(currentQuarter);

    const quarterTeams = useMemo(() => {
        return data?.requests?.find((teamReq) => teamReq.quarter === quarter)?.team_request ?? [];
    }, [data?.requests, quarter]);

    const departmentStatus = useMemo(() => {
        const allApproved = quarterTeams?.every((team) => team.status === 'approved');
        return allApproved ? 'Approved' : 'Pending';
    }, [quarterTeams]);

    const requested_budget = useMemo(() => {
        return quarterTeams?.reduce(
            (totals, team) =>
                totals +
                (team?.received_points > 0 ? team?.received_points : (team?.request_points ?? 0)),
            0,
        );
    }, [quarterTeams]);

    const badgeVariant = useMemo(() => {
        if (departmentStatus === 'Approved') {
            return 'positive';
        } else if (departmentStatus === 'Pending') {
            return 'primary';
        } else {
            return 'warning';
        }
    }, [departmentStatus]);

    const department_leads = useMemo(() => {
        const value = data?.department?.department_leads.map((de) => de.name);
        if (value?.length > 1) {
            return value.slice(0, 1).join(', ') + ` and ${value.length - 1}  more`;
        } else if (value?.length > 0) {
            return value.join(', ');
        } else {
            return 'N/A';
        }
    }, [data?.department?.department_leads]);

    const handleFilter = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
        setQuarter(parseInt(e.target.value));
    }, []);

    useEffect(() => {
        setDepartmentData(data);
    }, [data, departmentData?.requests, quarter]);

    return (
        <div className={styles.root}>
            <Card
                className={styles.rootCard}
                onClick={() => setIsOpen({ id: data?.department?.id })}
            >
                <div className={styles.rootCardDepartment}>
                    <div className={styles.rootCardDepartmentFirst}>
                        <div className={styles.rootCardDepartmentFirstLogo}>
                            <Logo height={30} width={30} />
                        </div>
                        <div className={styles.rootCardDepartmentFirstBox}>
                            <div className={styles.rootCardDepartmentFirstBoxHeading}>
                                <span>{data?.department?.name}</span>
                                <span>
                                    {quarterTeams.length > 0 && (
                                        <Badge variant={badgeVariant}>
                                            {departmentStatus.toUpperCase()}
                                        </Badge>
                                    )}
                                </span>
                            </div>
                            <div className={styles.rootCardDepartmentFirstBoxUser}>
                                <div className={styles.rootCardDepartmentFirstBoxUserNumber}>
                                    <UsersIcon size={'medium'} variant={'muted'} />
                                    <span> {data?.total_members}</span>
                                </div>
                                <div className={styles.rootCardDepartmentFirstBoxUserHr}></div>
                                <div className={styles.rootCardDepartmentFirstBoxLead}>
                                    <span>Lead by {department_leads}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className={styles.rootCardDepartmentSecond}>
                        <span>Requested Budget</span>
                        <div className={styles.rootCardDepartmentSecondPoints}>
                            <Image width={24} height={24} alt={'image'} src={Star} />
                            <span>{requested_budget}</span>
                        </div>
                    </div>
                    <div className={styles.rootCardDepartmentThird}>
                        <span>Renewal deadline in</span>
                        <p>27 Days</p>
                    </div>
                    <div className={styles.rootCardDepartmentCard}>
                        <Select
                            value={quarter.toString()}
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
                    </div>
                </div>
            </Card>
            <div className={styles.rootAllocation}>
                <BudgetAllocationOverview teamRequest={quarterTeams} title="Budget Distribution" />
            </div>
            <div className={styles.rootTeams}>
                <TeamAllocation department={data?.department} teamData={quarterTeams ?? []} />
            </div>
        </div>
    );
};

export default DepartmentBudgetRequest;
