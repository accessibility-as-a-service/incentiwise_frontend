'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import styles from './BudgetApprovalPopup.module.scss';
import Drill from '@assets/ic-power-drill.svg';
import Badge from '@components/ui/Badge/Badge';
import BudgetAllocationOverview from '../../BudgetAllocationOverview/BudgetAllocationOverview';
import { Accordion, TextInput, Tooltip } from '@contentful/f36-components';
import Card from '@components/Card/Card';
import { MoreVerticalIcon, UsersIcon } from '@contentful/f36-icons';

import Star from '@assets/ic-3d-star.svg';
import { DepartmentRequest, OrganizationData } from '@common/types/apiDataTypes';
import { debounce, jointNamesFromArray } from '@common/utils';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import Notification from '@components/Notification';
import BlockNoteEditor from '@components/BlockNoteEditor/BlockNoteEditor';

interface BudgetApprovalPopupProps {
    teamData: OrganizationData | DepartmentRequest;
}

const BudgetApprovalPopup: React.FC<BudgetApprovalPopupProps> = ({ teamData }) => {
    const [accordionState, setAccordionState] = useState({
        1: true,
        2: false,
    });
    const [formData, setFormData] = useState<Record<string, number>>({});

    const departmentStatus = useMemo(() => {
        const allApproved = teamData?.team_request?.every((team) => team.status === 'approved');
        return allApproved ? 'Approved' : 'Pending';
    }, [teamData]);

    const badgeVariant = useMemo(() => {
        if (departmentStatus === 'Approved') {
            return 'positive';
        } else if (departmentStatus === 'Pending') {
            return 'primary';
        } else {
            return 'warning';
        }
    }, [departmentStatus]);

    const handleSubmit = useCallback(async (data: Record<string, number>, id: string) => {
        const payload = { request_points: data[id], id: id };
        const [res] = await makeApiRequest({
            url: EndPoints.CULTURE_TEAM_BUDGET_APPROVE,
            method: 'PATCH',
            requestConfig: {
                data: payload,
            },
        });
        if (res) {
            Notification.success(`Points successfully updated`);
        } else {
            Notification.error(`Failed to updated points`);
        }
    }, []);

    const debouncedSubmit = useCallback(
        debounce((updatedFormData: Record<string, number>, id: string) => {
            void handleSubmit(updatedFormData, id);
        }, 1000),
        [],
    );

    const handlePoints = useCallback(
        (e: React.SyntheticEvent) => {
            e.stopPropagation();
            const target = e.currentTarget;
            if (target instanceof HTMLInputElement) {
                const value = parseInt(target.value);
                if (value < 0) {
                    Notification.error('Please enter a valid number!');
                    return;
                }
                setFormData((prev) => {
                    const updated = { ...prev, [target.id]: value };
                    debouncedSubmit(updated, target.id);
                    return updated;
                });
            }
            if (target instanceof HTMLButtonElement) {
                const type = target.name;
                if (Number(target.value) < 0) {
                    Notification.error('Please enter a valid number!');
                    return;
                }
                setFormData((prev) => {
                    const current = Number(prev[target.id] || 0);
                    const newPoints = type === 'positive' ? current + 100 : current - 100;
                    const updated = { ...prev, [target.id]: newPoints };
                    debouncedSubmit(updated, target.id);
                    return updated;
                });
            }
        },
        [debouncedSubmit],
    );

    const handleExpand = (itemIndex: number) => () => {
        setAccordionState((state) => ({ ...state, [itemIndex]: true }));
    };

    const handleCollapse = (itemIndex: number) => () => {
        setAccordionState((state) => ({ ...state, [itemIndex]: false }));
    };

    useEffect(() => {
        if (teamData?.team_request && teamData?.team_request?.length > 0) {
            teamData?.team_request?.map((team) => {
                setFormData((prv) => {
                    return {
                        ...prv,
                        [team.id]: team?.request_points,
                    };
                });
            });
        }
    }, [teamData]);

    return (
        <div className={styles.root}>
            <header className={styles.rootHeader}>
                <span className={styles.rootHeaderIconApproved}>
                    <Drill />
                </span>
                <div className={styles.rootHeaderLeft}>
                    {/*<span className={styles.rootText20600}>{props.name}</span>*/}
                    <Badge variant={badgeVariant}>{departmentStatus}</Badge>
                </div>
                <span className={styles.rootText14400grey600}>Requested 4 days ago</span>
            </header>
            <BudgetAllocationOverview title="Allocation" />

            <Accordion className={styles.rootTeams}>
                {teamData?.team_request?.map((team, idx) => (
                    <Accordion.Item
                        key={idx}
                        isExpanded={accordionState[1]}
                        onExpand={handleExpand(1)}
                        onCollapse={handleCollapse(1)}
                        title={
                            <div className={styles.rootTeamsHeadingItems}>
                                <span className={styles.rootText16600}>{team?.team?.name}</span>
                                <Tooltip
                                    placement={'bottom'}
                                    content={team?.team?.team_leads
                                        ?.map((tl) => tl.name)
                                        .join(', ')}
                                >
                                    <span className={styles.rootText14400}>
                                        Lead by Mr.
                                        {jointNamesFromArray(
                                            team?.team?.team_leads?.map((tl) => tl.name),
                                        )}
                                    </span>
                                </Tooltip>

                                <div className={styles.rootAlign}>
                                    <UsersIcon varient={'muted'} />
                                    <span>{team?.total_members}</span>
                                </div>
                                <div className={styles.rootTeamsHeadingItemsPlusMinus}>
                                    <button name="negative" onClick={handlePoints}>
                                        -
                                    </button>
                                    <TextInput
                                        min={0}
                                        type={'number'}
                                        id={team.id}
                                        onClick={(e) => e.stopPropagation()}
                                        className={styles.rootTeamsHeadingItemsPlusMinusInput}
                                        icon={<Star />}
                                        placeholder="500"
                                        value={
                                            formData[team.id].toString() ??
                                            team.request_points.toString()
                                        }
                                        onInput={handlePoints}
                                    />
                                    <button name="positive" onClick={handlePoints}>
                                        +
                                    </button>
                                </div>
                                <MoreVerticalIcon varient={'secondary'} />
                            </div>
                        }
                        className={styles.rootTeamsHeading}
                    >
                        <Card className={styles.rootTeamsBody}>
                            {/*<Card className={styles.rootTeamsBodyItem}>*/}
                            {/*    <header>*/}
                            {/*        <Ai />*/}
                            {/*        <span className={styles.rootText12600uppercase}>*/}
                            {/*            AI SUMMARY*/}
                            {/*        </span>*/}
                            {/*    </header>*/}
                            {/*    <p className={styles.rootText14400}>*/}
                            {/*        The 30,000-point budget will be strategically allocated to*/}
                            {/*        reward team members meaningfully, fostering a positive and*/}
                            {/*        high-performing team culture. We believe this investment will*/}
                            {/*        contribute significantly to sustaining our team’s motivation and*/}
                            {/*        productivity.*/}
                            {/*    </p>*/}
                            {/*</Card>*/}
                            {/*<div className={styles.rootTeamsBodyItem}>*/}
                            {/*    <h3 className={styles.rootText20600}>*/}
                            {/*        CricStats Budget Allocation*/}
                            {/*    </h3>*/}
                            {/*    <span className={styles.rootText14400}>*/}
                            {/*        Team Name: Innovators Squad*/}
                            {/*    </span>*/}
                            {/*    <span className={styles.rootText14400}>*/}
                            {/*        Requested Budget: 30,000 Points*/}
                            {/*    </span>*/}
                            {/*</div>*/}
                            {/*<div className={styles.rootTeamsBodyItem}>*/}
                            {/*    <h4 className={styles.rootText16600}>*/}
                            {/*        Reason for Budget Allocation*/}
                            {/*    </h4>*/}
                            {/*    <p className={styles.rootText14400}>*/}
                            {/*        As a high-performing team with 24 active members, we aim to*/}
                            {/*        foster motivation, collaboration, and excellence by effectively*/}
                            {/*        utilizing the requested budget. The 30,000 points will enable us*/}
                            {/*        to recognize achievements, encourage participation, and*/}
                            {/*        celebrate contributions across various divisions.*/}
                            {/*    </p>*/}
                            {/*</div>*/}
                            {/*<div className={styles.rootTeamsBodyItem}>*/}
                            {/*    <h4 className={styles.rootText16600}>*/}
                            {/*        Division of Budget Allocation*/}
                            {/*    </h4>*/}
                            {/*    <ul>*/}
                            {/*        {[...Array(3)].map((_, idx) => (*/}
                            {/*            <li key={idx}>*/}
                            {/*                <span className={styles.rootText14600}>*/}
                            {/*                    Rewards for Milestones:*/}
                            {/*                </span>*/}
                            {/*                <ul>*/}
                            {/*                    <li>*/}
                            {/*                        <span className={styles.rootText14600}>*/}
                            {/*                            Allocation:{' '}*/}
                            {/*                        </span>*/}
                            {/*                        <span className={styles.rootText14400}>*/}
                            {/*                            12,000 Points*/}
                            {/*                        </span>*/}
                            {/*                    </li>*/}
                            {/*                    <li>*/}
                            {/*                        <span className={styles.rootText14600}>*/}
                            {/*                            Purpose:{' '}*/}
                            {/*                        </span>*/}
                            {/*                        <span className={styles.rootText14400}>*/}
                            {/*                            To acknowledge key accomplishments such as*/}
                            {/*                            completing major projects, meeting KPIs, and*/}
                            {/*                            achieving exceptional results in specific*/}
                            {/*                            tasks.*/}
                            {/*                        </span>*/}
                            {/*                    </li>*/}
                            {/*                    <li>*/}
                            {/*                        <span className={styles.rootText14600}>*/}
                            {/*                            Impact:{' '}*/}
                            {/*                        </span>*/}
                            {/*                        <span className={styles.rootText14400}>*/}
                            {/*                            Boosts morale and encourages members to*/}
                            {/*                            reach new milestones.*/}
                            {/*                        </span>*/}
                            {/*                        x``*/}
                            {/*                    </li>*/}
                            {/*                </ul>*/}
                            {/*            </li>*/}
                            {/*        ))}*/}
                            {/*    </ul>*/}
                            {/*</div>*/}
                            {/*<div className={styles.rootTeamsBodyItem}>*/}
                            {/*    <h2 className={styles.rootText20600}>*/}
                            {/*        Why This Allocation Matters*/}
                            {/*    </h2>*/}
                            {/*    <h3 className={styles.rootText16600}>*/}
                            {/*        Division of Budget Allocation*/}
                            {/*    </h3>*/}
                            {/*    <ul>*/}
                            {/*        <li>*/}
                            {/*            <span className={styles.rootText14600}>Engagement: </span>*/}
                            {/*            <span className={styles.rootText14400}>*/}
                            {/*                Regular rewards and recognitions maintain high team*/}
                            {/*                morale and engagement.*/}
                            {/*            </span>*/}
                            {/*        </li>*/}
                            {/*        <li>*/}
                            {/*            <span className={styles.rootText14600}>Engagement: </span>*/}
                            {/*            <span className={styles.rootText14400}>*/}
                            {/*                Regular rewards and recognitions maintain high team*/}
                            {/*                morale and engagement.*/}
                            {/*            </span>*/}
                            {/*        </li>*/}
                            {/*        <li>*/}
                            {/*            <span className={styles.rootText14600}>Engagement: </span>*/}
                            {/*            <span className={styles.rootText14400}>*/}
                            {/*                Regular rewards and recognitions maintain high team*/}
                            {/*                morale and engagement.*/}
                            {/*            </span>*/}
                            {/*        </li>*/}
                            {/*    </ul>*/}
                            {/*</div>*/}
                            {/*<div className={styles.rootTeamsBodyItem}>*/}
                            {/*    <h3 className={styles.rootText16600}>Conclusion</h3>*/}
                            {/*    <p className={styles.rootText14400}>*/}
                            {/*        The 30,000-point budget will be strategically allocated to*/}
                            {/*        reward team members meaningfully, fostering a positive and*/}
                            {/*        high-performing team culture. We believe this investment will*/}
                            {/*        contribute significantly to sustaining our team’s motivation and*/}
                            {/*        productivity.*/}
                            {/*    </p>*/}
                            {/*</div>*/}
                            <BlockNoteEditor data={team?.details} isReadOnly />
                        </Card>
                    </Accordion.Item>
                ))}
            </Accordion>
        </div>
    );
};
export default BudgetApprovalPopup;
