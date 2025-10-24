import React, { SetStateAction, useMemo } from 'react';
import styles from './BudgetCard.module.scss';
import Card from '@components/Card/Card';
import Star from '@assets/ic-3d-star.svg';
import BordereStar from '@assets/ic-star-bordered.webp';
import ProgressSlider from '@components/ProgressSlider/ProgressSlider';
import Image from 'next/image';
import cx from 'classnames';
import { DepartmentRequest } from '@common/types/apiDataTypes';

interface BudgetCardProps {
    open: boolean;
    setRequestPopup: React.Dispatch<SetStateAction<boolean>>;
    department: DepartmentRequest | undefined;
}

const BudgetCard: React.FC<BudgetCardProps> = (props) => {
    const totalReceviedPoints = props.department?.team_request.reduce(
        (acc, team) => acc + team.received_points,
        0,
    );
    const totalUsedPoints = props.department?.team_request.reduce(
        (acc, team) => acc + team.used_points,
        0,
    );
    const departmentStatus = useMemo(() => {
        const status = props.department?.team_request?.every((team) => team.received_points > 0);
        return status ? 'approved' : 'pending';
    }, [props.department?.team_request]);
    return (
        <Card className={styles.root}>
            {departmentStatus === 'approved' ? (
                <>
                    <header className={styles.rootHeader}>
                        <span>Activity</span>
                    </header>
                    <div className={styles.rootTop}>
                        <Star />
                        <span className={styles.rootTopPoints}>
                            {(totalReceviedPoints ?? 0) - (totalUsedPoints ?? 0)}
                        </span>
                        <span className={styles.rootTopSpan}>Available</span>
                    </div>
                    <ProgressSlider
                        progress={((totalUsedPoints ?? 0) / (totalReceviedPoints ?? 0)) * 100}
                    />
                    <div className={styles.rootBottom}>
                        <span>
                            {(
                                ((totalUsedPoints ?? 0) / (totalReceviedPoints ?? 0)) * 100 || 0
                            ).toFixed(2)}
                            % used{' '}
                        </span>
                        <span>{totalReceviedPoints} total budget</span>
                    </div>
                </>
            ) : departmentStatus === 'pending' ? (
                <div className={styles.rootApproval}>
                    <span className={styles.rootText1}>Pending approval</span>
                    <span className={styles.rootText2}>
                        The usage will be tracked once the department budget is approved.
                    </span>
                </div>
            ) : (
                <div
                    className={cx(styles.rootApproval, {
                        [styles.rootApprovalOpen]: props.open,
                        [styles.rootApprovalOpenTwo]: props.open,
                    })}
                >
                    <Image src={BordereStar} alt={'BorderStar'} />
                    <span className={styles.rootText1}>Pending Submission</span>
                    <span className={styles.rootText2}>
                        The usage will be tracked once the department budget is approved.
                    </span>
                </div>
            )}
        </Card>
    );
};

export default BudgetCard;
