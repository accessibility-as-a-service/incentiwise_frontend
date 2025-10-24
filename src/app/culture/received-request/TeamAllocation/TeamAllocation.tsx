import Card from '@components/Card/Card';
import styles from './TeamAllocation.module.scss';
import SearchBar from '@components/SearchBar/SearchBar';
import { Button, Modal, Tooltip } from '@contentful/f36-components';
import { ArrowForwardIcon } from '@contentful/f36-icons';
import TeamReportCard from './TeamReportCard/TeamReportCard';
import { Department, TeamRequest } from '@common/types/apiDataTypes';
import React, { useCallback, useEffect, useState } from 'react';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints, Pages } from '@common/enum';
import Notification from '@components/Notification';
import BudgetApprovalPopup from '../../overview/DepartmentBudget/BudgetApprovalPopup/BudgetApprovalPopup';
import Link from 'next/link';

interface Props {
    teamData: TeamRequest[];
    department: Department;
}

const TeamAllocation = ({ teamData, department }: Props) => {
    const [requestPopup, setRequestPopup] = useState(false);
    const [data, setData] = useState<TeamRequest[]>();
    const [searchValue, setSearchValue] = useState('');

    // const departmentStatus = useMemo(() => {
    //     const allApproved = data?.every((team) => team.status === 'approved');
    //     return allApproved ? 'Approved' : 'Pending';
    // }, [data]);

    const handleSubmit = useCallback(async () => {
        const [res] = await makeApiRequest({
            url: EndPoints.CULTURE_TEAM_BUDGET_APPROVE,
            method: 'POST',
            requestConfig: {
                data: {},
            },
        });
        if (res) {
            Notification.success('Approved all requested');
        } else {
            Notification.error('Failed to approve all requests');
        }
        closeBudgetRequestPopup();
    }, []);

    const handleSearch = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const newData = teamData?.filter((team) =>
                team?.team.name.toLowerCase().includes(e.target.value.toLowerCase()),
            );
            setData((prv) => {
                if (!prv) {
                    return prv;
                }
                return [...(newData ?? [])];
            });
            setSearchValue(e.target.value);
        },
        [teamData],
    );

    const closeBudgetRequestPopup = useCallback(() => {
        setRequestPopup(false);
    }, []);

    useEffect(() => {
        setData(teamData);
    }, [teamData]);

    return (
        <>
            <Card className={styles.root}>
                <div className={styles.rootHeading}>
                    <p>Allocation</p>
                    <div className={styles.rootHeadingRight}>
                        <div className={styles.rootHeadingRightSearch}>
                            <SearchBar value={searchValue} onChange={handleSearch} />
                        </div>
                        <div className={styles.rootHeadingRightButton}>
                            <Tooltip placement={'bottom'} content={'All teams submitted'}>
                                <Button
                                    onClick={() => setRequestPopup(true)}
                                    className={styles.rootHeadingRightButtonBtn}
                                    variant={'primary'}
                                    // isDisabled={departmentStatus === 'Approved'}
                                >
                                    <ArrowForwardIcon
                                        className={styles.rootIcon}
                                        variant={'white'}
                                    />
                                    <span>Submit All</span>
                                </Button>
                            </Tooltip>
                        </div>
                    </div>
                </div>
                {data && data?.length <= 0 && (
                    <div className={styles.rootNoteam}>
                        <span>No Request for this quarter</span>
                    </div>
                )}
                <div className={styles.rootTeams}>
                    {data?.map((team, index) => (
                        <TeamReportCard teamData={team} key={index} />
                    ))}
                </div>
            </Card>

            <Modal size={'1194px'} isShown={requestPopup} onClose={closeBudgetRequestPopup}>
                {() => (
                    <>
                        <Modal.Header title="Budget Approval" onClose={closeBudgetRequestPopup} />
                        <Modal.Content>
                            <BudgetApprovalPopup department={department} teamData={teamData} />
                        </Modal.Content>
                        <Modal.Controls>
                            <Link href={Pages.REWARDS_TRANSACTIONS}>
                                <Button
                                    variant="primary"
                                    onClick={() => {
                                        void handleSubmit();
                                    }}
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

export default TeamAllocation;
