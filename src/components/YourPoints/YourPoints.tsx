import React, { useCallback, useMemo, useRef } from 'react';
import Card from '@components/Card/Card';
import cx from 'classnames';
import { Button, Modal } from '@contentful/f36-components';
import Star from '@assets/ic-3d-star.svg';
import styles from './YourPoints.module.scss';
import userStore from '../../stores/userStore';
import PercentageChangeBadge from '@components/ui/PercentageChangeBadge/PercentageChangeBadge';
import TransactionActivityPopup from '@components/YourPoints/TransactionActivityPopup/TransactionActivityPopup';
import { Employee } from '@common/types/apiDataTypes';
import { addOrdinalSuffix } from '@common/utils';
import useInfinityScrolling from '@hooks/infiniteScrolling';
import rewardStore from '@store/rewardStore';
import { usePathname } from 'next/navigation';
import { Pages } from '@common/enum';

interface YourPointsProps {
    employee?: Employee | null;
}

const YourPoints: React.FC<YourPointsProps> = ({ employee }) => {
    const path = usePathname();
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const fetchNext = rewardStore((state) => state.fetchNext);
    const setFetchNext = rewardStore((state) => state.setFetchNext);
    const userData = userStore((state) => state);
    const user = employee || userData;
    const percent_change =
        employee?.points?.percentage_change ?? userData?.points?.percentage_change;
    const [popup, setPopup] = React.useState(false);
    const openClosePopup = useCallback(() => {
        setPopup((prev) => !prev);
    }, []);

    useInfinityScrolling({ scrollContainerRef, fetchNext, setFetchNext });
    const userTeam = useMemo(() => {
        if (employee) {
            return employee?.teams_list?.[0];
        } else {
            return userData?.teams?.[0];
        }
    }, [employee, userData?.teams]);

    return (
        <>
            <Card className={cx(styles.root)}>
                <header className={styles.rootHeader}>
                    <span className={styles.rootHeaderTitle}>Your Points</span>
                    {!employee && <Button onClick={openClosePopup}>View Activity</Button>}
                </header>
                <div className={cx(styles.rootBody)}>
                    <div className={styles.rootBodyItem}>
                        <div className={styles.rootBodyPoints}>
                            <Star />
                            <span>
                                {path === Pages.REWARDS_OVERVIEW
                                    ? (user?.points?.points ?? 0)
                                    : (user?.total_points ?? 0)}
                            </span>
                            <small>points available</small>
                        </div>
                    </div>
                    <div className={styles.rootBodyItem}>
                        <div className={styles.rootBodyFooterLeft}>
                            {(percent_change ?? 0) === 0 ? (
                                <small>No data available for last week.</small>
                            ) : (
                                <>
                                    <PercentageChangeBadge
                                        value={percent_change ?? 0}
                                        up={(percent_change ?? 0) > -1}
                                    />
                                    <small>compared to last week</small>
                                </>
                            )}
                        </div>
                    </div>
                    <div className={styles.rootYourPoint}>
                        <div>
                            <span>{user?.points?.points_earned_last_week ?? 0}</span>
                            <small>points earned last week</small>
                        </div>
                        <div>
                            {Boolean(user?.points?.current_position_in_dept) && (
                                <>
                                    <span>
                                        {addOrdinalSuffix(
                                            user?.points?.current_position_in_dept ?? 0,
                                        )}
                                    </span>
                                    <small>
                                        in{' '}
                                        {userData?.department
                                            ? userData?.department[0]?.name
                                            : userTeam?.department}
                                    </small>
                                    {/*<Badge className={styles.rootBadge} variant={"positive"}>*/}
                                    {/*    +2*/}
                                    {/*</Badge>*/}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </Card>
            <Modal size={'1194px'} isShown={popup} onClose={openClosePopup}>
                {() => (
                    <>
                        <Modal.Header title="Your Activity" onClose={openClosePopup} />
                        <Modal.Content>
                            <TransactionActivityPopup />
                        </Modal.Content>
                        <Modal.Controls>
                            {/*<Link href={Pages.REWARDS_TRANSACTIONS}>*/}
                            <Button variant="primary" onClick={openClosePopup}>
                                Close popup
                            </Button>
                            {/*</Link>*/}
                        </Modal.Controls>
                    </>
                )}
            </Modal>
        </>
    );
};

export default YourPoints;
