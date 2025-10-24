'use client';

import React, { useCallback, useState } from 'react';

import styles from './DepartmentBudget.module.scss';
import Card from '@components/Card/Card';

import Drill from '@assets/ic-power-drill.svg';
import cx from 'classnames';
import Badge from '@components/ui/Badge/Badge';
import { ChevronLeftIcon, MoreVerticalIcon, UsersIcon } from '@contentful/f36-icons';

import Star from '@assets/ic-3d-star.svg';
import CircularProgress from '@components/ui/CircularProgress/CircularProgress';
import BudgetCard from '@components/ui/CircularProgress/BudgetCard/BudgetCard';
import { Button, Modal } from '@contentful/f36-components';
import Link from 'next/link';
import { Pages } from '@common/enum';
import BudgetApprovalPopup from './BudgetApprovalPopup/BudgetApprovalPopup';
import { DepartmentRequest } from '@common/types/apiDataTypes';
import { dateFormated } from '@common/utils';

interface DepartmentBudgetProps {
    department: DepartmentRequest;
}

const DepartmentBudget: React.FC<DepartmentBudgetProps> = ({ department }) => {
    const [open, setOpen] = React.useState(false);
    const [requestPopup, setRequestPopup] = useState(false);
    // const iconStyle = cx(styles.rootHeaderIcon, {
    //     [styles.rootHeaderIconApproved]: props.status === 'approved',
    //     [styles.rootHeaderIconPending]: props.status === 'pending',
    //     // [styles.rootHeaderIconOverdue]: props.status === 'Overdue Request',
    //     // [styles.rootHeaderIconAwaiting]: props.status === 'Awaiting Request',
    //     [styles.rootHeaderIconRejected]: props.status === 'rejected',
    // });
    //
    // const badgeVariant = useMemo(() => {
    //     if (props.status === 'approved') {
    //         return 'positive';
    //     } else if (props.status === 'rejected') {
    //         return 'negative';
    //     } else if (props.status === 'pending') {
    //         return 'primary';
    //     } else {
    //         return 'warning';
    //     }
    // }, [props.status]);

    const handleOpenTeams = useCallback(() => {
        setOpen((prevState) => !prevState);
    }, []);

    const closeBudgetRequestPopup = useCallback(() => {
        setRequestPopup(false);
    }, []);

    return (
        <>
            <Card className={styles.root}>
                <div
                    className={cx(styles.rootHeader, {
                        [styles.rootHeaderApproved]: department?.status === 'approved',
                    })}
                >
                    <div className={styles.rootHeaderLeft}>
                        <div className={styles.rootHeaderLeftTop}>
                            <span>
                                <Drill />
                            </span>
                            <div className={styles.rootHeaderLeftTopLeft}>
                                {/*<span className={styles.rootHeaderTitle}>{props.name}</span>*/}
                                <Badge>{department?.status}</Badge>
                            </div>
                            {!open && <MoreVerticalIcon varient={'secondary'} />}
                        </div>
                        <div className={styles.rootHeaderLeftBottom}>
                            <div className={styles.rootHeaderLeftBottomItem}>
                                <span className={styles.rootHeaderLeftBottomItemTop}>
                                    Allocated on
                                </span>
                                <span className={styles.rootHeaderLeftBottomItemBottom}>
                                    {dateFormated(department?.created_at ?? '')}
                                </span>
                            </div>
                            <div className={styles.rootHeaderLeftBottomItem}>
                                <span className={styles.rootHeaderLeftBottomItemTop}>
                                    Renewal in
                                </span>
                                <span className={styles.rootHeaderLeftBottomItemBottom}>
                                    {/*{props.renewalInDays} days*/}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div
                        className={cx(styles.rootHeaderRight, {
                            [styles.rootHeaderRightOpen]: open,
                        })}
                    >
                        {open && (
                            <div className={styles.rootHeaderRightOpenMore}>
                                <MoreVerticalIcon varient={'secondary'} />
                            </div>
                        )}
                        <BudgetCard
                            setRequestPopup={setRequestPopup}
                            open={open}
                            department={department}
                        />
                    </div>
                </div>
                <div
                    onClick={handleOpenTeams}
                    className={cx(styles.rootHeaderBottom, { [styles.rootHeaderBottomOpen]: open })}
                >
                    <ChevronLeftIcon
                        className={cx(styles.rootHeaderBottomCheveron, {
                            [styles.rootHeaderBottomCheveronOpen]: open,
                        })}
                    />
                    {!open && <span>Led by Mr. Abhishek Srivatsav</span>}
                    <span>{department?.team_request?.length}</span>
                    <span>
                        <UsersIcon varient={'muted'} /> 59
                    </span>
                </div>
                <div className={cx(styles.rootBody, { [styles.rootBodyOpen]: open })}>
                    {department?.team_request.map((team, idx) => (
                        <div key={idx} className={styles.rootBodyItem}>
                            <span />
                            <div className={styles.rootBodyItemEle}>
                                <CircularProgress progress={65} />
                                <span>{team?.team?.name}</span>
                            </div>
                            <div className={styles.rootBodyItemEle}>
                                <Star />
                                <span>3,000 / 5,000</span>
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
                            <BudgetApprovalPopup teamData={department} />
                        </Modal.Content>
                        <Modal.Controls>
                            <Link href={Pages.REWARDS_TRANSACTIONS}>
                                <Button variant="primary" onClick={closeBudgetRequestPopup}>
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
