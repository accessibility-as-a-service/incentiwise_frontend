import React, { useCallback } from 'react';
import Card from '@components/Card/Card';
import {
    Button,
    Checkbox,
    FormControl,
    IconButton,
    Switch,
    TextInput,
} from '@contentful/f36-components';
import { MinusIcon, PlusIcon } from '@contentful/f36-icons';
import cx from 'classnames';
import SearchBar from '@components/SearchBar/SearchBar';
import { JobTitlePayload, OrgSettingsPayload } from '@common/types/apiPayloadTypes';
import useApi from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import { ApiResponse } from '@common/types/apiDataTypes';
import styles from './Rewards.module.scss';

interface Props {
    formData: Partial<OrgSettingsPayload>;
    setFormData: React.Dispatch<React.SetStateAction<Partial<OrgSettingsPayload>>>;
}

const Rewards: React.FC<Props> = ({ formData, setFormData }) => {
    const [designations] = useApi<ApiResponse<JobTitlePayload>>({ url: EndPoints.PEOPLE_TITLE });

    const handleChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const { name, value, checked } = e.target as HTMLInputElement;
            setFormData((prev) => {
                let newValue: string[] | string | boolean = ['on', 'off'].includes(value)
                    ? checked
                    : value;
                if (name === 'restrict_reward_redemption') {
                    newValue = checked
                        ? [...(prev.restrict_reward_redemption || []), value]
                        : (prev.restrict_reward_redemption || []).filter((id) => id !== value);
                }

                return {
                    ...prev,
                    [name]: newValue,
                };
            });
        },
        [setFormData],
    );

    const onPointChange = useCallback(
        (e: React.MouseEvent<HTMLButtonElement>) => {
            const label = e.currentTarget.getAttribute('aria-label');

            setFormData((prev) => {
                return {
                    ...prev,
                    minimum_points_required:
                        label === 'plus'
                            ? (prev.minimum_points_required || 0) + 100
                            : (prev.minimum_points_required || 0) - 100,
                };
            });
        },
        [setFormData],
    );

    return (
        <Card id={'rewards'} className={styles.root}>
            <header className={styles.rootHeader}>Rewards</header>
            <div className={styles.rootItem}>
                <Switch
                    isChecked={formData?.budget_bound}
                    name={'budget_bound'}
                    onChange={handleChange}
                    className={styles.rootSwitch}
                >
                    Enable reward budget restrictions?
                </Switch>
            </div>
            <div className={styles.rootItem}>
                <Switch className={styles.rootSwitch}>Minimum Points Required</Switch>
                <FormControl>
                    <TextInput.Group>
                        <TextInput
                            typeof={'number'}
                            min={0}
                            name={'minimum_points_required'}
                            value={formData?.minimum_points_required?.toString() ?? ''}
                            onChange={handleChange}
                            placeholder={'Example: 10'}
                        />
                        <IconButton
                            variant="secondary"
                            icon={<PlusIcon />}
                            onClick={onPointChange}
                            aria-label="plus"
                        />
                        <IconButton
                            variant="secondary"
                            icon={<MinusIcon />}
                            onClick={onPointChange}
                            aria-label="minus"
                            isDisabled={(formData?.minimum_points_required ?? 0) < 1}
                        />
                    </TextInput.Group>
                    <FormControl.HelpText>
                        Set minimum points needed before members can redeem rewards.
                    </FormControl.HelpText>
                </FormControl>
            </div>
            <div className={styles.rootItem}>
                <Switch className={styles.rootSwitch}>Minimum Employment Duration</Switch>
                <FormControl>
                    <TextInput.Group>
                        <TextInput
                            typeof={'number'}
                            min={0}
                            name={'minimum_employment_duration'}
                            value={formData?.minimum_employment_duration?.toString() ?? ''}
                            onChange={handleChange}
                            placeholder={'Example: 6'}
                        />
                        <Button>Months</Button>
                    </TextInput.Group>
                    <FormControl.HelpText>
                        Specify the minimum required time to enable members to access rewards.
                    </FormControl.HelpText>
                </FormControl>
            </div>
            <div className={styles.rootItem}>
                <Switch className={styles.rootSwitch}>Redemption Period Duration</Switch>
                <FormControl>
                    <TextInput.Group>
                        <TextInput
                            typeof={'number'}
                            min={0}
                            name={'redemption_period_duration'}
                            value={formData?.redemption_period_duration?.toString() ?? ''}
                            onChange={handleChange}
                            placeholder={'Example: 6'}
                        />
                        <Button>Months</Button>
                    </TextInput.Group>
                    <FormControl.HelpText>
                        Set how long archived members can access rewards.
                    </FormControl.HelpText>
                </FormControl>
            </div>
            <div className={cx(styles.rootItem, styles.rootRewardTypes)}>
                <h4>Choose one or more reward types for your employees</h4>
                <div className={styles.rootRewardTypesBottom}>
                    <Checkbox
                        isChecked={formData?.enable_points}
                        name={'enable_points'}
                        onChange={handleChange}
                    >
                        Points
                    </Checkbox>
                    <Checkbox
                        isChecked={formData?.enable_badges}
                        name={'enable_badges'}
                        onChange={handleChange}
                    >
                        Badges
                    </Checkbox>
                    <Checkbox
                        isChecked={formData?.enable_rewards}
                        name={'enable_rewards'}
                        onChange={handleChange}
                    >
                        Rewards (Vouchers)
                    </Checkbox>
                </div>
            </div>
            <div className={styles.rootItem}>
                <h4>Restrict Rewards Redemption</h4>
                <div className={styles.rootItemRight}>
                    <Card className={cx(styles.rootItemRightInput, styles.rootThird)}>
                        <SearchBar />
                        {designations?.results?.map((designation) => (
                            <div key={designation.id} className={styles.rootThirdItem}>
                                <span className={styles.rootText}>{designation.name}</span>
                                <Switch
                                    value={designation.id}
                                    onChange={handleChange}
                                    name={'restrict_reward_redemption'}
                                    isChecked={formData?.restrict_reward_redemption?.includes(
                                        designation.id,
                                    )}
                                />
                            </div>
                        ))}
                    </Card>
                    <span className={styles.rootTextGrey}>
                        Set which roles can have access to redeeming their rewards.
                    </span>
                </div>
            </div>
        </Card>
    );
};

export default Rewards;
