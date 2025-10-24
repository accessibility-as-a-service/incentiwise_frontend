import Card from '@components/Card/Card';
import styles from './TeamReportCard.module.scss';
import {
    ArrowForwardIcon,
    ChevronRightIcon,
    MoreVerticalIcon,
    UsersIcon,
} from '@contentful/f36-icons';
import React, { useCallback, useMemo } from 'react';
import Image from 'next/image';
import Star from '@assets/ic-3d-star.svg';
import { Button } from '@contentful/f36-components';
import { formatDate } from '@common/utils';
import { TeamRequest } from '@common/types/apiDataTypes';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import Notification from '@components/Notification';
import Badge from '@components/ui/Badge/Badge';
import BlockNoteEditor from '@components/BlockNoteEditor/BlockNoteEditor';
import cx from 'classnames';
import PercentageChange from '@components/PercentageChange/PercentageChange';

interface Props {
    teamData: TeamRequest;
}

const TeamReportCard = ({ teamData }: Props) => {
    const [expandedCardId, setExpandedCardId] = React.useState<string | null>(null);

    const team_leads = useMemo(() => {
        const value = teamData?.team?.team_leads?.map((de) => de.name);
        if (value?.length > 1) {
            return value.slice(0, 1).join(', ') + ` and ${value.length - 1}  more`;
        } else if (value?.length > 0) {
            return value.join(', ');
        } else {
            return 'N/A';
        }
    }, [teamData?.team?.team_leads]);

    const handleSubmit = useCallback(async () => {
        const [res] = await makeApiRequest({
            url: EndPoints.CULTURE_TEAM_BUDGET_APPROVE,
            method: 'PATCH',
            requestConfig: {
                data: { id: teamData?.id, status: 'approved' },
            },
        });
        if (res) {
            Notification.success('Team request accepted');
        } else {
            Notification.error('Failed to accept Team request');
        }
    }, [teamData?.id]);

    const handleToggle = (id: string) => {
        setExpandedCardId((prevId) => (prevId === id ? null : id)); // Close previous, open new
    };

    return (
        <Card className={styles.root}>
            <div className={styles.rootTop}>
                <div className={styles.rootTopFirst}>
                    <div className={styles.rootTopFirstName}>
                        <span>{teamData?.team?.name}</span>
                        <Badge
                            variant={
                                teamData?.status === 'pending'
                                    ? 'warning'
                                    : teamData?.status === 'approved'
                                      ? 'positive'
                                      : 'negative'
                            }
                        >
                            {teamData?.status}
                        </Badge>
                    </div>
                    <div className={styles.rootTopFirstBottom}>
                        <div className={styles.rootTopFirstBottomUser}>
                            <UsersIcon size={'medium'} variant={'muted'} />
                            <span> {teamData?.total_members}</span>
                        </div>
                        <div className={styles.rootTopFirstBottomHr}></div>
                        <div className={styles.rootTopFirstBottomLead}>
                            <span>Lead by {team_leads}</span>
                        </div>
                    </div>
                </div>
                <div className={styles.rootTopSecond}>
                    <span>
                        Allowance {teamData?.received_points > 0 ? 'Received' : 'Requested'}
                    </span>
                    <div className={styles.rootTopSecondPoints}>
                        <Image width={24} height={24} alt={'image'} src={Star} />
                        <span>
                            {teamData?.received_points > 0
                                ? teamData?.received_points
                                : (teamData?.request_points ?? 0)}
                        </span>
                    </div>
                </div>
                <div>
                    <MoreVerticalIcon variant={'secondary'} />
                </div>
            </div>
            <Card className={styles.rootDescription} onClick={() => handleToggle(teamData?.id)}>
                <div className={styles.rootDescriptionArrow}>
                    <ChevronRightIcon
                        className={`${styles.rootDescriptionArrowIcon} ${
                            expandedCardId === teamData?.id
                                ? styles.rootDescriptionArrowRotated
                                : ''
                        }`}
                        variant={'secondary'}
                    />
                    <span>Quarterly Allowance</span>
                </div>
                <div className={styles.rootDescriptionPoints}>
                    <div className={styles.rootDescriptionPointsBody}>
                        <Image width={20} height={20} src={Star} alt={'Star'} />
                        <span>
                            {teamData?.received_points > 0
                                ? teamData?.received_points
                                : teamData?.request_points}
                        </span>
                    </div>
                    <div className={styles.rootDescriptionPointsPercantage}>
                        {teamData?.received_points > 0 && (
                            <PercentageChange
                                value={Number(
                                    (
                                        ((teamData?.received_points - teamData?.request_points) /
                                            teamData?.request_points) *
                                        100
                                    ).toFixed(2),
                                )}
                                up={teamData?.request_points < teamData?.received_points}
                            />
                        )}
                    </div>
                </div>
                <div className={styles.rootDescriptionRequested}>
                    <p>
                        requested on <span>{formatDate(teamData?.created_at)}</span>
                    </p>
                </div>
                <div className={styles.rootDescriptionButton}>
                    {teamData?.status === 'pending' && (
                        <Button
                            onClick={(e) => {
                                e.stopPropagation();
                                void handleSubmit();
                            }}
                            variant={'secondary'}
                        >
                            <ArrowForwardIcon variant={'secondary'} />
                            <span>Approve request</span>
                        </Button>
                    )}
                </div>
            </Card>
            <div
                className={cx(styles.rootDetails, {
                    [styles.rootDetailsExpanded]: expandedCardId === teamData?.id,
                })}
            >
                <BlockNoteEditor isReadOnly={true} data={teamData?.details} />
            </div>
        </Card>
    );
};

export default TeamReportCard;
