'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Accordion, Skeleton } from '@contentful/f36-components';
import { ChevronRightIcon, MoreHorizontalIcon, UsersIcon } from '@contentful/f36-icons';
import Card from '@components/Card/Card';
import useApi from '@hooks/makeApiRequest';
import { EndPoints, Popups } from '@common/enum';
import { ApiResponse, CultureBudget, DepartmentResponse } from '@common/types/apiDataTypes';
import styles from './Budget.module.scss';
import popupStore from '../../../stores/popupStore';
import organisationStore from '@store/organisationStore';
import OrgStats from '../../organisation/OrgStats/OrgStats';
import PercentageChange from '@components/PercentageChange/PercentageChange';
import cx from 'classnames';
import { formatDate } from '@common/utils';
import EmptyTransaction from '@components/EmptyTransaction/EmptyTransaction';
import ic_no_badge from '@assets/ic-budget.webp';

const Budget = () => {
    const setPopup = popupStore((state) => state.setPopup);
    const setTotalDepartments = organisationStore((state) => state.setTotalDepartments);

    const [budget, budgetLoading] = useApi<ApiResponse<CultureBudget>>({
        url: EndPoints.CULTURE_BUDGET,
    });

    const [departments, loading] = useApi<DepartmentResponse>({
        url: EndPoints.PEOPLE_DEPARTMENTS,
    });

    const [accordionState, setAccordionState] = useState<{ [key: string]: boolean }>({
        '0': true,
    });

    const handleExpand = useCallback(
        (itemIndex: string) => () => {
            setAccordionState((state) => ({ ...state, [itemIndex]: true }));
        },
        [],
    );

    const openDepartment = useCallback((id: string) => {
        setAccordionState((state) => ({ ...state, [id]: !state[id] }));
    }, []);
    const handleCollapse = (itemIndex: number) => () => {
        setAccordionState((state) => ({ ...state, [itemIndex]: false }));
    };

    const handleEditDepartment = useCallback(
        (e: React.MouseEvent<HTMLSpanElement>) => {
            const id = e.currentTarget.dataset.id;
            const depa = departments?.results?.find((dep) => dep.id === id);
            if (depa) setPopup({ popup: Popups.DEPARTMENT, data: depa });
        },
        [departments, setPopup],
    );

    // const teamsDesignations = useCallback((desigs: string[]) => {
    //     if (desigs.length > 2) {
    //         return desigs.slice(0, 2)?.join(', ') + ` +${desigs.length - 2} More`;
    //     } else {
    //         return desigs.join(', ');
    //     }
    // }, []);

    useEffect(() => {
        setTotalDepartments(departments?.results?.length ?? 0);
    }, [departments, setTotalDepartments]);

    return (
        <div className={styles.container}>
            <Accordion className={styles.root}>
                {loading && <Skeleton.Row rowCount={20} columnCount={5} />}
                {!loading && budget?.results?.length === 0 && (
                    <Card>
                        <EmptyTransaction
                            img={ic_no_badge}
                            text1="No budget approved yet."
                            text2="As soon as budgets are approved, you’ll see them listed here."
                        />
                    </Card>
                )}
                {budget?.results.map((qtr, idx) => (
                    <Accordion.Item
                        isExpanded={accordionState?.[idx] ?? false}
                        onExpand={handleExpand(idx.toString())}
                        onCollapse={handleCollapse(idx)}
                        key={idx}
                        className={styles.rootItemHeading}
                        title={
                            <div className={styles.rootItemHeadingRight}>
                                <div className={styles.rootItemHeadingRightTop}>
                                    <span>{qtr.quarter}</span>
                                    <span>
                                        {qtr?.departments?.length} Department
                                        {qtr?.departments?.length > 1 ? 's' : ''}
                                    </span>
                                    <span>Approved by {qtr?.approved_by[0].name}</span>
                                    <span>
                                        <UsersIcon variant={'muted'} /> <text> 8</text>
                                    </span>
                                    <span data-id={''} onClick={handleEditDepartment}>
                                        <MoreHorizontalIcon variant={'muted'} />
                                    </span>
                                </div>
                                <OrgStats stats={qtr.budget} org={'budget'} />
                            </div>
                        }
                    >
                        <Card className={styles.rootItemBody}>
                            <header className={styles.containerHeader}>
                                <span />
                                <span>Name</span>
                                <span>Department Lead</span>
                                <span>Disbursed on</span>
                                <span>Budget Allocation</span>
                            </header>
                            {qtr?.departments?.map((depa, pqr) => (
                                <React.Fragment key={pqr}>
                                    <div
                                        onClick={() => openDepartment(`${idx}_${pqr}`)}
                                        className={styles.rootItemBodyItem}
                                    >
                                        <span
                                            className={cx(styles.rootCenter, {
                                                [styles.rootCenterDown]:
                                                    accordionState?.[`${idx}_${pqr}`] === true,
                                            })}
                                        >
                                            <ChevronRightIcon varient={'muted'} />
                                        </span>
                                        <div className={styles.rootFlexColumn}>
                                            <span>{depa.department}</span>
                                            <span>Department</span>
                                        </div>
                                        <span className={styles.rootFlexColumn}>
                                            <span>{depa.department_lead.name}</span>
                                            <span>{depa.department_lead.email}</span>
                                        </span>
                                        <span className={styles.rootText14400}>
                                            {formatDate(depa?.disbursed_on)}
                                        </span>
                                        <span className={styles.rootStats}>
                                            <span>
                                                {/*<text>{depa?.budget?.allocated} </text>{' '}*/}
                                                <text>0 </text>{' '}
                                                <PercentageChange
                                                    // value={depa?.budget?.allocationChange}
                                                    value={1500}
                                                    // up={depa?.budget?.allocationChange > -1}
                                                    up={true}
                                                />
                                            </span>
                                            {/*<span>{depa?.budget?.utilisation}% Utilisation</span>*/}
                                            <span>{1500}% Utilisation</span>
                                        </span>
                                        <span className={styles.rootItemBodyItemElement}>
                                            <MoreHorizontalIcon variant={'muted'} />
                                        </span>
                                    </div>
                                    <div
                                        className={cx(styles.rootTeam, {
                                            [styles.rootTeamOpen]:
                                                accordionState?.[`${idx}_${pqr}`],
                                        })}
                                    >
                                        {depa.teams.map((team, idx) => (
                                            <div
                                                key={idx}
                                                className={cx(
                                                    styles.rootItemBodyItem,
                                                    styles.rootItemBodyItemTeam,
                                                )}
                                            >
                                                <span />
                                                <div className={styles.rootFlexColumn}>
                                                    <span>{team.team}</span>
                                                    <span>Team</span>
                                                </div>
                                                <span className={styles.rootFlexColumn}>
                                                    <span>{team.team_lead.name}</span>
                                                    <span>{team.team_lead.email}</span>
                                                </span>
                                                <div className={styles.rootText14400}>
                                                    <span>{team?.disbursed_on}</span>
                                                </div>
                                                <span className={styles.rootStats}>
                                                    <span>
                                                        <text className={styles.rootText14400}>
                                                            {/*{team?.budget?.allocated}{' '}*/}
                                                            1500
                                                        </text>{' '}
                                                        {/*<PercentageChange*/}
                                                        {/*    value={team?.budget?.allocationChange}*/}
                                                        {/*    up={team?.budget?.allocationChange > -1}*/}
                                                        {/*/>{' '}*/}
                                                        <PercentageChange
                                                            value={1500}
                                                            up={true}
                                                        />{' '}
                                                    </span>
                                                    <span>
                                                        {/*{team?.budget?.utilisation}% Utilisation*/}
                                                        15000
                                                    </span>
                                                </span>
                                                <span className={styles.rootItemBodyItemElement}>
                                                    <MoreHorizontalIcon variant={'muted'} />
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </React.Fragment>
                            ))}
                        </Card>
                    </Accordion.Item>
                ))}
            </Accordion>
        </div>
    );
};

export default Budget;
