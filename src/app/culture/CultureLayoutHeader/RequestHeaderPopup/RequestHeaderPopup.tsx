import styles from './RequestHeaderPopup.module.scss';
import { Button, FormControl, Select, TextInput } from '@contentful/f36-components';
import Star from '@assets/ic-3d-star.svg';
import React, { useCallback, useEffect } from 'react';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints, QUARTER } from '@common/enum';
import {
    ApiResponse,
    Team,
    TeamBudgetRequest,
    TeamRequestDataType,
} from '@common/types/apiDataTypes';
import Notification from '@components/Notification';
import userStore from '@store/userStore';
import BlockNoteEditor from '@components/BlockNoteEditor/BlockNoteEditor';

interface IProps {
    onClose: () => void;
    teamId?: string;
    quarter?: number;
}

const RequestHeaderPopup = ({ onClose, teamId, quarter }: IProps) => {
    const user = userStore((state) => state);
    const [formData, setFormData] = React.useState<Partial<TeamBudgetRequest>>();
    const [teams, setTeams] = React.useState<Team[]>([]);
    const [teamsRes] = useApi<ApiResponse<Team>>({ url: EndPoints.PEOPLE_TEAMS });
    const [loading, setLoading] = React.useState(false);

    const [teamsRequest] = useApi<ApiResponse<TeamRequestDataType>>({
        url: EndPoints.CULTURE_TEAM_BUDGET_REQUEST,
    });

    const handleSearch = useCallback(
        (e: React.ChangeEvent<HTMLSelectElement>) => {
            const { name, value } = e.target;
            if (name === 'team') {
                const data = teamsRequest?.results?.find((r) => r.id === value);
                setFormData({
                    ...data,
                    id: data?.id ?? value,
                    request_points: 0,
                    quarter: 0,
                });
                return;
            } else if (name === 'quarter' && formData?.id) {
                if (!teamsRequest) {
                    Notification.error('Failed to fetch data from server');
                    return;
                }
                const dataFilter = teamsRequest?.results?.find((r) => r.id === formData?.id);
                const data = dataFilter?.requests?.find((r) => r.quarter === parseInt(value));
                setFormData((prv) => {
                    return {
                        ...data,
                        id: prv?.id,
                        quarter: parseInt(value),
                        request_points: data?.request_points ?? '',
                    };
                });
                return;
            }
            const val = name === 'quarter' ? parseInt(value) : value;
            setFormData({ ...formData, [name]: val });
        },
        [formData, teamsRequest],
    );
    const handleInput = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            setFormData({ ...formData, request_points: parseInt(e.target.value) });
        },
        [formData],
    );

    const handleMarkDown = useCallback(
        (md: string) => {
            setFormData({ ...formData, details: md });
        },
        [formData],
    );

    const handleSubmit = useCallback(async () => {
        setLoading(true);
        const payload = {
            details: formData?.details,
            team: formData?.id,
            quarter: formData?.quarter,
            request_points: Number(formData?.request_points) ?? 0,
        };
        const [res] = await makeApiRequest({
            url: EndPoints.CULTURE_TEAM_BUDGET_REQUEST,
            method: 'POST',
            requestConfig: {
                data: payload,
            },
        });
        if (res) {
            Notification.success('Request created successful');
        } else {
            Notification.error('Error in request creation');
        }
        setLoading(false);
        if (onClose) onClose();
    }, [formData, onClose]);

    useEffect(() => {
        const filterTeams = user?.teams?.filter((team) =>
            team?.leads.includes(user?.user?.id ?? ''),
        );

        setTeams(filterTeams ?? []);
    }, [teamsRes, user?.teams, user?.user?.id]);

    useEffect(() => {
        setFormData({ id: teamId, quarter: quarter });
    }, [quarter, teamId]);

    return (
        <div className={styles.root}>
            <div className={styles.rootFirst}>
                <div className={styles.rootFirstTeams}>
                    <FormControl.Label>Select Team</FormControl.Label>
                    <Select
                        value={formData?.id ?? teamId}
                        name="team"
                        onChange={handleSearch}
                        className={styles.rootFirstSelect}
                    >
                        <Select.Option hidden>Select Team</Select.Option>
                        {teams?.map((team) => (
                            <Select.Option key={team?.id} value={team?.id}>
                                {team?.name}
                            </Select.Option>
                        ))}
                    </Select>
                </div>
                <div className={styles.rootFirstQuater}>
                    <FormControl.Label>Select Quarter</FormControl.Label>
                    <Select
                        value={formData?.quarter?.toString()}
                        name="quarter"
                        onChange={handleSearch}
                        className={styles.rootFirstSelect}
                    >
                        <Select.Option value={0} hidden>
                            Select Quarter
                        </Select.Option>
                        {Object.entries(QUARTER).map(([key, value]) => (
                            <Select.Option value={value} key={value}>
                                {key}
                            </Select.Option>
                        ))}
                        z
                    </Select>
                </div>
                <div>
                    <FormControl.Label>Points</FormControl.Label>
                    <TextInput
                        type="number"
                        value={formData?.request_points?.toString()}
                        name="request_points"
                        onInput={handleInput}
                        placeholder={'500'}
                        icon={
                            <h3>
                                <Star />
                            </h3>
                        }
                    />
                </div>
            </div>
            <div className={styles.rootSecond}>
                <FormControl.Label>Justify your points</FormControl.Label>
                <div className={styles.rootSecondEditor}>
                    <BlockNoteEditor
                        key={`${formData?.team}-${formData?.quarter}`}
                        setData={handleMarkDown}
                        data={formData?.details ?? ''}
                        isReadOnly={!!formData?.status}
                    />
                </div>
                <div className={styles.rootSecondButton}>
                    <Button
                        isDisabled={!!formData?.status}
                        isLoading={loading}
                        variant={'primary'}
                        onClick={handleSubmit}
                    >
                        Submit Request
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default RequestHeaderPopup;
