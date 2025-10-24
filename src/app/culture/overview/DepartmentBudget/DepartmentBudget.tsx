'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';

import styles from './DepartmentBudget.module.scss';
import Card from '@components/Card/Card';

import Drill from '@assets/ic-power-drill.svg';
import cx from 'classnames';
import { ChevronLeftIcon, MoreVerticalIcon, UsersIcon } from '@contentful/f36-icons';

import Star from '@assets/ic-3d-star.svg';
import CircularProgress from '@components/ui/CircularProgress/CircularProgress';
import BudgetCard from '@components/ui/CircularProgress/BudgetCard/BudgetCard';
import { Button, Modal } from '@contentful/f36-components';
import Link from 'next/link';
import { EndPoints, Pages } from '@common/enum';
import BudgetApprovalPopup from './BudgetApprovalPopup/BudgetApprovalPopup';
import { DepartmentRequest } from '@common/types/apiDataTypes';
import Badge from '@components/ui/Badge/Badge';
import { dateFormated, timeAgo } from '@common/utils';
import { makeApiRequest } from '@hooks/makeApiRequest';
import Notification from '@components/Notification';

interface DepartmentBudgetProps {
    department: DepartmentRequest;
}

const DepartmentBudget: React.FC<DepartmentBudgetProps> = ({ department }) => {
    const [open, setOpen] = React.useState(false);
    const [requestPopup, setRequestPopup] = useState(false);
    const [formData, setFormData] = React.useState<Partial<DepartmentRequest>>(department);

    const iconStyle = cx(styles.rootHeaderIcon, {
        [styles.rootHeaderIconApproved]: department.status === 'approved',
        [styles.rootHeaderIconPending]: department.status === 'pending',
        // [styles.rootHeaderIconOverdue]: props.status === 'Overdue Request',
        // [styles.rootHeaderIconAwaiting]: props.status === 'Awaiting Request',
        [styles.rootHeaderIconRejected]: department.status === 'rejected',
    });

    const badgeVariant = useMemo(() => {
        if (department.status === 'approved') {
            return 'positive';
        } else if (department.status === 'rejected') {
            return 'negative';
        } else if (department.status === 'pending') {
            return 'primary';
        } else {
            return 'warning';
        }
    }, [department.status]);

    const openRequestPopup = useCallback(() => {
        setRequestPopup(true);
    }, []);

    const handleOpenTeams = useCallback(() => {
        setOpen((prevState) => !prevState);
    }, []);

    const closeBudgetRequestPopup = useCallback(() => {
        setRequestPopup(false);
    }, []);

    const handleSubmit = useCallback(async () => {
        const payload = formData.team_request?.map((team) => {
            return {
                id: team.id,
                status: 'approved',
                request_points: team.request_points,
                received_points:
                    team.received_points > 0 ? team?.received_points : team?.request_points,
            };
        });
        const [res] = await makeApiRequest({
            method: 'POST',
            url: EndPoints.CULTURE_ALL_BUDGET_REQUEST,
            requestConfig: {
                data: payload,
                params: {
                    id: formData.id,
                },
            },
        });
        if (res) {
            Notification.success('Request approved');
        } else {
            Notification.error('Failed to approved request');
        }
        closeBudgetRequestPopup();
    }, [closeBudgetRequestPopup, formData.id, formData.team_request]);

    const handlePointsUpdate = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        const { value, id } = event.target;

        setFormData((prev) => ({
            ...prev,
            team_request: prev?.team_request?.map((item) =>
                item.id === id
                    ? {
                          ...item,
                          status: 'approved',
                          received_points: parseInt(value),
                          request_points: item.request_points,
                      }
                    : item,
            ),
        }));
    }, []);

    useEffect(() => {
        setFormData(department);
    }, [department]);

    return (
        <>
            <Card className={styles.root}>
                <div
                    className={cx(styles.rootHeader, {
                        [styles.rootHeaderApproved]: department.status === 'approved',
                    })}
                >
                    <div className={styles.rootHeaderLeft}>
                        <div className={styles.rootHeaderLeftTop}>
                            <span className={iconStyle}>
                                <Drill />
                            </span>
                            <div className={styles.rootHeaderLeftTopLeft}>
                                <span className={styles.rootHeaderTitle}>
                                    {department?.department?.name}
                                </span>
                                <div className={styles.rootHeaderLeftTopLeftBottom}>
                                    <span>
                                        {department?.team_request?.length ?? 0}{' '}
                                        {department?.team_request?.length > 1 ? 'Teams' : 'Team'}
                                    </span>
                                    <span className={styles.rootHeaderLeftTopLeftBottomHr}></span>
                                    <span className={styles.rootHeaderLeftTopLeftBottomMember}>
                                        <UsersIcon variant={'muted'} />{' '}
                                        {department?.team_request?.reduce(
                                            (total, team) => total + team.team.total_members,
                                            0,
                                        ) ?? 0}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div className={styles.rootHeaderLeftBottom}>
                            <div className={styles.rootHeaderLeftBottomItem}>
                                <span className={styles.rootHeaderLeftBottomItemTop}>
                                    Requested Budget
                                </span>
                                <span className={styles.rootHeaderLeftBottomItemBottom}>
                                    {/*{props.allocatedOn}*/}
                                    <Star />
                                    {department?.team_request?.reduce(
                                        (total, team) =>
                                            total +
                                            (team?.received_points > 0
                                                ? team?.received_points
                                                : team?.request_points),
                                        0,
                                    )}
                                </span>
                            </div>
                            <div className={styles.rootHeaderLeftBottomItem}>
                                <span className={styles.rootHeaderLeftBottomItemTop}>
                                    Days since request
                                </span>
                                <span className={styles.rootHeaderLeftBottomItemBottom}>
                                    {/*{props.renewalInDays} days*/}
                                    {/*{dateFormated(department?.created_at)}*/}
                                    {timeAgo(department?.created_at)}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className={styles.rootHeaderRight}>
                        <div className={styles.rootHeaderRightOpenMore}>
                            <MoreVerticalIcon varient={'secondary'} />
                        </div>
                        <BudgetCard
                            setRequestPopup={setRequestPopup}
                            open={open}
                            department={department}
                        />
                    </div>
                </div>
                <div onClick={handleOpenTeams} className={styles.rootHeaderBottom}>
                    <ChevronLeftIcon
                        className={cx(styles.rootHeaderBottomCheveron, {
                            [styles.rootHeaderBottomCheveronOpen]: open,
                        })}
                    />
                    <div className={styles.rootHeaderBottomStatus}>
                        <span>Quarterly Disbursal </span>
                        {department?.team_request.length > 0 && (
                            <Badge
                                variant={
                                    department?.team_request.every(
                                        (team) => team.received_points > 0,
                                    )
                                        ? 'positive'
                                        : 'primary'
                                }
                            >
                                {department?.team_request.every((team) => team.received_points > 0)
                                    ? 'Approved'
                                    : 'Pending'}
                            </Badge>
                        )}
                    </div>
                    <div>
                        <span className={styles.rootHeaderBottomPoints}>
                            {/*{props.allocatedOn}*/}
                            <Star height={20} width={20} />
                            {department?.team_request?.reduce(
                                (total, team) =>
                                    total +
                                    (team?.received_points > 0
                                        ? team?.received_points
                                        : team?.request_points),
                                0,
                            )}
                        </span>
                    </div>
                    <span className={styles.rootHeaderBottomRequest}>
                        requested on <span>{dateFormated(department?.created_at)}</span>
                    </span>
                    <Button
                        onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                            e.stopPropagation();
                            openRequestPopup();
                        }}
                        className={styles.rootApprovalBtn}
                        variant={'primary'}
                    >
                        Approve request
                    </Button>
                </div>
                <div className={cx(styles.rootBody, { [styles.rootBodyOpen]: open })}>
                    {department?.team_request?.map((team) => (
                        <div key={team?.id} className={styles.rootBodyItem}>
                            <span />
                            <div className={styles.rootBodyItemEle}>
                                <CircularProgress
                                    progress={
                                        team?.received_points > 0
                                            ? (team?.used_points / team?.received_points) * 100
                                            : 0
                                    }
                                />
                                <span>{team?.team?.name}</span>
                            </div>
                            <div className={styles.rootBodyItemEle}>
                                {team?.received_points <= 0 ? (
                                    <div className={styles.rootBodyItemElePoints}>
                                        <Star height={20} width={20} />
                                        {team?.received_points > 0
                                            ? team?.received_points
                                            : team?.request_points}
                                    </div>
                                ) : (
                                    <div className={styles.rootBodyItemElePoints}>
                                        <Star height={20} width={20} />
                                        {team?.received_points - team?.used_points} /{' '}
                                        {team?.received_points > 0
                                            ? team?.received_points
                                            : team?.request_points}
                                    </div>
                                )}
                                {team?.received_points > 0 ? ' Available' : 'requested'}
                            </div>
                        </div>
                    ))}
                </div>
            </Card>
            <Modal size={'1194px'} isShown={requestPopup} onClose={closeBudgetRequestPopup}>
                {() => (
                    <>
                        <Modal.Header title="Budget Approval" onClose={closeBudgetRequestPopup} />
                        <Modal.Content>
                            <BudgetApprovalPopup
                                handlePointsUpdate={handlePointsUpdate}
                                teamData={formData?.team_request ?? []}
                                department={department?.department}
                            />
                        </Modal.Content>
                        <Modal.Controls>
                            <Link href={Pages.REWARDS_TRANSACTIONS}>
                                <Button
                                    variant="primary"
                                    onClick={() => {
                                        void handleSubmit();
                                    }}
                                    // isDisabled={!!formData.status}
                                >
                                    Approve Budget
                                </Button>
                            </Link>
                        </Modal.Controls>
                    </>
                )}
            </Modal>
        </>
    );
};

export default DepartmentBudget;
