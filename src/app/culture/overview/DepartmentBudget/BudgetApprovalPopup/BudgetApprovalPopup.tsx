'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import styles from './BudgetApprovalPopup.module.scss';
import Drill from '@assets/ic-power-drill.svg';
import Badge from '@components/ui/Badge/Badge';
import BudgetAllocationOverview from '../../BudgetAllocationOverview/BudgetAllocationOverview';
import { Accordion, TextInput, Tooltip } from '@contentful/f36-components';

import Star from '@assets/ic-3d-star.svg';
import { Department, DepartmentRequest, TeamLead, TeamRequest } from '@common/types/apiDataTypes';
import { debounce, jointNamesFromArray, timeAgo } from '@common/utils';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints, UserRoles } from '@common/enum';
import Notification from '@components/Notification';
import userStore from '@store/userStore';
import BlockNoteEditor from '@components/BlockNoteEditor/BlockNoteEditor';
import cx from 'classnames';
import PercentageChange from '@components/PercentageChange/PercentageChange';
import { UsersIcon } from '@contentful/f36-icons';

interface BudgetApprovalPopupProps {
    teamData: TeamRequest[] | Partial<DepartmentRequest>;
    handlePointsUpdate?: (event: React.ChangeEvent<HTMLInputElement>) => void;
    department?: TeamLead | Department;
}

const BudgetApprovalPopup: React.FC<BudgetApprovalPopupProps> = ({
    teamData,
    handlePointsUpdate,
    department,
}) => {
    const userRole = userStore((state) => state.user_role);
    const [accordionState, setAccordionState] = useState<number | null>(0);
    const [formData, setFormData] = useState<Record<string, number>>({});

    const departmentStatus = useMemo(() => {
        const allApproved = (Array.isArray(teamData) ? teamData : teamData?.team_request)?.every(
            (team) => team.status === 'approved',
        );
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

    const teamStatus = useMemo(() => {
        if ('status' in teamData) {
            return teamData.status;
        } else {
            return 'pending';
        }
    }, [teamData]);

    const iconStyle = cx(styles.rootHeaderIcon, {
        [styles.rootHeaderIconApproved]: teamStatus === 'approved',
        [styles.rootHeaderIconPending]: teamStatus === 'pending',
        // [styles.rootHeaderIconOverdue]: props.status === 'Overdue Request',
        // [styles.rootHeaderIconAwaiting]: props.status === 'Awaiting Request',
        [styles.rootHeaderIconRejected]: teamStatus === 'rejected',
    });

    const handleSubmit = useCallback(
        async (data: Record<string, number>, id: string) => {
            if (userRole === UserRoles.ADMIN) return;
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
        },
        [userRole],
    );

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
                const name = target.name;
                if (name === 'approved') {
                    return;
                }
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
                const name = target.id;
                if (name === 'approved') {
                    return;
                }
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
        setAccordionState(itemIndex);
    };

    const handleCollapse = () => {
        setAccordionState(null);
    };

    const pointsDifference = useCallback((received_points: number, requested_points: number) => {
        return received_points - requested_points;
    }, []);

    useEffect(() => {
        if (((Array.isArray(teamData) ? teamData : teamData?.team_request)?.length ?? 0) > 0) {
            (Array.isArray(teamData) ? teamData : teamData?.team_request)?.map((team) => {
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
                <span className={iconStyle}>
                    <Drill />
                </span>
                <div className={styles.rootHeaderLeft}>
                    <span className={styles.rootText20600}>
                        {Array.isArray(teamData) ? department?.name : teamData?.department?.name}
                    </span>
                    <Badge variant={badgeVariant}>{departmentStatus}</Badge>
                </div>
                <span className={styles.rootText14400grey600}>
                    {'created_at' in teamData ? timeAgo(teamData?.created_at) : ''}
                </span>
            </header>
            <BudgetAllocationOverview
                teamRequest={(!Array.isArray(teamData) ? teamData?.team_request : teamData) ?? []}
                title="Allocation"
            />
            <Accordion className={styles.rootTeams}>
                {(Array.isArray(teamData) ? teamData : teamData?.team_request)?.map((team, idx) => (
                    <Accordion.Item
                        key={team?.id}
                        testId={team?.id}
                        isExpanded={accordionState === idx}
                        onCollapse={handleCollapse}
                        onExpand={handleExpand(idx)}
                        title={
                            <div className={styles.rootTeamsHeadingItems}>
                                <span className={styles.rootText16600}>{team?.team?.name}</span>
                                <Badge
                                    variant={team?.status === 'approved' ? 'positive' : 'primary'}
                                >
                                    {team?.status}
                                </Badge>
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
                                    <UsersIcon variant={'muted'} />
                                    <span>{team?.team?.total_members}</span>
                                </div>
                                <div className={styles.rootTeamsHeadingItemsPlusMinus}>
                                    <button
                                        name="negative"
                                        onClick={handlePoints}
                                        disabled={!!formData?.received_points}
                                        id={team?.status}
                                    >
                                        -
                                    </button>
                                    <TextInput
                                        name={team?.status}
                                        min={0}
                                        type={'number'}
                                        id={team.id}
                                        onClick={(e) => e.stopPropagation()}
                                        className={styles.rootTeamsHeadingItemsPlusMinusInput}
                                        icon={<Star />}
                                        placeholder="500"
                                        isDisabled={!!formData?.received_points}
                                        value={
                                            team.received_points > 0
                                                ? team.received_points.toString()
                                                : formData[team.id] > 0
                                                  ? formData[team.id].toString()
                                                  : team.request_points.toString()
                                        }
                                        onInput={
                                            userRole === UserRoles.ADMIN
                                                ? handlePointsUpdate
                                                : handlePoints
                                        }
                                    />
                                    <button
                                        disabled={!!formData?.received_points}
                                        name="positive"
                                        onClick={handlePoints}
                                        id={team?.status}
                                    >
                                        +
                                    </button>
                                </div>
                                <div className={styles.rootTeamsHeadingItemsDifference}>
                                    {pointsDifference(
                                        team?.received_points,
                                        team?.request_points,
                                    ) !== 0 &&
                                        team?.received_points !== 0 && (
                                            <PercentageChange
                                                value={pointsDifference(
                                                    team?.received_points,
                                                    team?.request_points,
                                                )}
                                                up={
                                                    pointsDifference(
                                                        team?.received_points,
                                                        team?.request_points,
                                                    ) > -1
                                                }
                                                percentageIcon={false}
                                            />
                                        )}
                                </div>
                            </div>
                        }
                        className={styles.rootTeamsHeading}
                    >
                        <BlockNoteEditor
                            key={`${team?.team}-${team?.quarter}`}
                            isReadOnly={true}
                            data={team?.details ?? ''}
                        />
                    </Accordion.Item>
                ))}
            </Accordion>
        </div>
    );
};
export default BudgetApprovalPopup;
