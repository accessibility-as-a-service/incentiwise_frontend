'use client';
import Card from '@components/Card/Card';
import Badge from '@components/ui/Badge/Badge';
import { ArrowForwardIcon } from '@contentful/f36-icons';
import styles from './CreateTeamRequest.module.scss';
import Star from '@assets/ic-3d-star.svg';
import ProgressSlider from '@components/ProgressSlider/ProgressSlider';
import React, { useCallback, useEffect, useState } from 'react';
import { Accordion, Button, Modal, Select } from '@contentful/f36-components';
import BlockNoteEditor from '@components/BlockNoteEditor/BlockNoteEditor';
import useApi from '@hooks/makeApiRequest';
import { EndPoints, QUARTER } from '@common/enum';
import { ApiResponse, TeamRequest, TeamRequestDataType } from '@common/types/apiDataTypes';
import { currentQuarter, dateFormated } from '@common/utils';
import RequestHeaderPopup from '../CultureLayoutHeader/RequestHeaderPopup/RequestHeaderPopup';
import { BadgeChipTypes } from '@common/types';
import SkeletonCard from '@components/ui/SkeletonCard/SkeletonCard';

const Page = () => {
    const [teamId, setTeamId] = React.useState('');
    const [reqeustPopup, setRequestPopup] = useState(false);
    const [filteredTeam, setFilteredTeam] = useState<Record<string, TeamRequest[]>>({});
    const [teamQuarters, setTeamQuarters] = useState<Record<string, string | number>>({});
    const [teamsRes, loading] = useApi<ApiResponse<TeamRequestDataType>>({
        url: EndPoints.CULTURE_TEAM_BUDGET_REQUEST,
    });

    const closePopup = useCallback(() => {
        setRequestPopup(false);
    }, []);

    const badgeVariant = useCallback(
        (request: TeamRequest[] | string): [BadgeChipTypes, string] => {
            let value, status;
            if (Array.isArray(request)) {
                value = request.every((req) => req?.status === 'approved');
                status = value ? 'approved' : 'pending';
            }
            if ((status ?? request) === 'approved') {
                return ['positive', 'Approved'];
            } else if ((status ?? request) === 'pending') {
                return ['primary', 'Pending'];
            } else {
                return ['warning', 'Rejected'];
            }
        },
        [],
    );

    const handleQurterFilter = useCallback(
        (event: React.ChangeEvent<HTMLSelectElement>) => {
            const { id, value } = event.target;
            setTeamQuarters((prev) => ({
                ...prev,
                [id]: value,
            }));
            const filterData = teamsRes?.results
                ?.find((team) => team.id === id)
                ?.requests.filter((req) => req?.quarter === Number(value));
            if (!filterData) return;
            setFilteredTeam((prv) => ({
                ...prv,
                [id]: filterData,
            }));
        },
        [teamsRes?.results],
    );

    const createAllowance = useCallback((request: TeamRequest[], quarterValue: string | number) => {
        const requestBody = request?.find(
            (team) => team.status === 'approved' && team?.quarter === Number(quarterValue),
        );

        return {
            used_points: requestBody?.used_points,
            received_points: requestBody?.received_points ?? 0,
            available_points: (requestBody?.received_points || 0) - (requestBody?.used_points ?? 0),
            percentage:
                ((requestBody?.used_points || 0) / (requestBody?.received_points || 0) || 0) * 100,
        };
    }, []);

    useEffect(() => {
        teamsRes?.results.map((team) => {
            setTeamQuarters((prev) => ({
                ...prev,
                [team?.id]: currentQuarter(),
            }));

            const filterData = team?.requests.filter((req) => req?.quarter === currentQuarter());
            // if (!filterData) return;
            setFilteredTeam((prv) => ({
                ...prv,
                [team?.id]: filterData ?? [],
            }));
        });
    }, [teamsRes?.results]);
    return (
        <>
            {loading ? (
                <div className={styles.skeleton}>
                    <SkeletonCard maxHeight={'185px'} />
                    <SkeletonCard maxHeight={'185px'} />
                    <SkeletonCard maxHeight={'185px'} />
                    <SkeletonCard maxHeight={'185px'} />
                </div>
            ) : (
                <Accordion className={styles.root}>
                    <div className={styles.rootButton}>
                        <Button
                            variant={'primary'}
                            onClick={() => {
                                setRequestPopup(true);
                                setTeamId(teamsRes?.results?.[0]?.id ?? '');
                            }}
                        >
                            <ArrowForwardIcon variant={'white'} />
                            Reqeust New Allowance
                        </Button>
                    </div>
                    {/*<Card className={styles.rootCard} onClick={() => setOperTeam({ id: '1' })}>*/}
                    {teamsRes?.results.map((team, idx) => (
                        <Accordion.Item
                            key={team.id}
                            className={styles.rootAccordion}
                            title={
                                <div className={styles.rootAccordionHead}>
                                    <div className={styles.rootAccordionHeadHeading}>
                                        <div className={styles.rootAccordionHeadHeadingTop}>
                                            <span
                                                className={styles.rootAccordionHeadHeadingTopName}
                                            >
                                                {team?.name}
                                            </span>
                                            {filteredTeam[team?.id]?.length > 0 ? (
                                                <Badge variant={badgeVariant(team?.requests)[0]}>
                                                    {badgeVariant(team?.requests)[1]}
                                                </Badge>
                                            ) : null}
                                        </div>
                                        <span className={styles.rootAccordionHeadHeadingSubheading}>
                                            The deadline to submit your disbursal request is 01
                                            September 2024.
                                        </span>
                                    </div>
                                    <div className={styles.rootAccordionHeadQurter}>
                                        <Select
                                            id={team.id}
                                            onClick={(e) => e.stopPropagation()}
                                            onChange={handleQurterFilter}
                                            value={(
                                                teamQuarters?.[team.id] ?? currentQuarter()
                                            ).toString()}
                                        >
                                            <Select.Option value="" hidden>
                                                Select Quarter
                                            </Select.Option>
                                            {Object.entries(QUARTER).map(([key, value]) => (
                                                <Select.Option value={value} key={value}>
                                                    {key}
                                                </Select.Option>
                                            ))}
                                        </Select>
                                    </div>
                                </div>
                            }
                        >
                            <Card className={styles.rootAllocation}>
                                <header className={styles.rootAllocationHeader}>
                                    <span>ALLOWANCE</span>
                                </header>
                                <div className={styles.rootAllocationTop}>
                                    <Star />
                                    <span className={styles.rootAllocationTopPoints}>
                                        {
                                            createAllowance(
                                                team?.requests,
                                                teamQuarters[team.id] ?? currentQuarter,
                                            ).available_points
                                        }
                                    </span>

                                    <span className={styles.rootAllocationTopSpan}>Available</span>
                                </div>
                                <ProgressSlider
                                    progress={
                                        createAllowance(
                                            team?.requests,
                                            teamQuarters[team.id] ?? currentQuarter,
                                        ).percentage
                                    }
                                />
                                <div className={styles.rootAllocationBottom}>
                                    <span>
                                        {createAllowance(
                                            team?.requests,
                                            teamQuarters[team.id] ?? currentQuarter,
                                        ).percentage.toFixed(2)}
                                        % used{' '}
                                    </span>
                                    <span>
                                        {
                                            createAllowance(
                                                team?.requests,
                                                teamQuarters[team.id] ?? currentQuarter,
                                            ).received_points
                                        }{' '}
                                        total budget
                                    </span>
                                </div>
                            </Card>
                            <Card key={idx} className={styles.rootAccordionTeams}>
                                <div className={styles.rootAccordionTeamsHeader}>
                                    <span>ALLOWANCE REQUESTS</span>
                                </div>
                                {(filteredTeam?.[team?.id]?.length === 0 ||
                                    team?.requests?.length === 0) && (
                                    <div className={styles.rootAccordionTeamsNoteams}>
                                        <div>
                                            <span>Request Allowance</span>
                                            <span>Request new budget Allowance for your team.</span>
                                        </div>
                                        <Button
                                            className={styles.rootAllocationHeaderButton}
                                            variant={'primary'}
                                            onClick={() => {
                                                setRequestPopup(true);
                                                setTeamId(team?.id);
                                            }}
                                        >
                                            <ArrowForwardIcon variant={'white'} />
                                            Reqeust New Allowance
                                        </Button>
                                    </div>
                                )}
                                {(
                                    filteredTeam?.[team?.id] ??
                                    team?.requests.filter(
                                        (team) => team.quarter === teamQuarters[team.id],
                                    )
                                )?.map((item, idx) => (
                                    <Accordion
                                        key={item.id}
                                        className={styles.rootAccordionTeamsAcc}
                                    >
                                        <Accordion.Item
                                            title={
                                                <div className={styles.rootAccordionTeamsAccTitle}>
                                                    <div
                                                        className={
                                                            styles.rootAccordionTeamsAccTitleBadge
                                                        }
                                                    >
                                                        <span>Allowance Request {idx + 1}</span>
                                                        <Badge
                                                            variant={badgeVariant(item?.status)[0]}
                                                        >
                                                            {badgeVariant(item?.status)[1]}
                                                        </Badge>
                                                    </div>
                                                    <span>{dateFormated(item?.created_at)}</span>
                                                </div>
                                            }
                                        >
                                            <BlockNoteEditor
                                                data={item?.details}
                                                isReadOnly={true}
                                            />
                                        </Accordion.Item>
                                    </Accordion>
                                ))}
                            </Card>
                        </Accordion.Item>
                    ))}

                    {/*</Card>*/}
                </Accordion>
            )}

            <Modal
                size={'636px'}
                className={styles.rootModal}
                isShown={reqeustPopup}
                onClose={closePopup}
            >
                {() => (
                    <>
                        <Modal.Header title="Request Budget" onClose={closePopup} />
                        <Modal.Content>
                            <RequestHeaderPopup
                                quarter={Number(teamQuarters[teamId] ?? currentQuarter)}
                                teamId={teamId}
                                onClose={closePopup}
                            />
                        </Modal.Content>
                    </>
                )}
            </Modal>
        </>
    );
};
export default Page;
