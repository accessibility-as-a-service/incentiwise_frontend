import React, { useCallback, useMemo, useState } from 'react';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import { RewardPayload } from '@common/types/apiPayloadTypes';
import { Button, Select, Textarea, TextInput } from '@contentful/f36-components';
import styles from '@components/CreatePopups/CreateBadgePopup/CreateBadgePopup.module.scss';
import UploadFile from '@components/ui/UploadFile/UploadFile';
import Star from '@assets/ic-3d-star.svg';
import cx from 'classnames';
import { CreateRewardCurveLine } from '@components/ui/CurveLine/CurveLine';
import { appreciationThemes } from '@common/constant';
import { CheckCircleIcon } from '@contentful/f36-icons';
import Notification from '@components/Notification';

interface CreateRewardsPopupProps {
    closePopup: () => void;
}

const CreateRewardsPopup: React.FC<CreateRewardsPopupProps> = ({ closePopup }) => {
    const [formData, setFormData] = useState<Partial<RewardPayload>>({ theme: '#8553E7' });
    const [templateType, setTemplateType] = useState(0);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        setFormData((prev) => ({ ...prev, file }));
    };

    const handleCreateBadge = useCallback(async () => {
        const formPayload = new FormData();

        if (formData.name) formPayload.append('name', formData.name);
        if (formData.description) formPayload.append('description', formData.description);
        if (formData.points) formPayload.append('points', String(formData.points));
        if (formData.file) formPayload.append('file', formData.file);

        const [res, err] = await makeApiRequest({
            url: EndPoints.BADGES,
            method: 'POST',
            requestConfig: {
                data: formPayload,
            },
        });

        if (!res || err) {
            Notification.error('Failed to create badge');
        } else {
            Notification.success('Badge created successfully!');
            closePopup();
        }
    }, [closePopup, formData.description, formData.file, formData.name, formData.points]);

    const theme = useMemo(() => {
        const color = formData?.theme || (`#6C3ECF` as string);
        return { dark: color, light: `${color}50`, superLite: `${color}25` };
    }, [formData?.theme]);

    const selectTheme = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
        const theme = e.currentTarget.id;
        setFormData((prev) => ({
            ...prev,
            theme,
        }));
    }, []);

    return (
        <div className={styles.root}>
            <div className={styles.rootTop}>
                <header className={styles.rootTopHeader}>
                    <button
                        onClick={() => setTemplateType(0)}
                        className={cx(styles.rootTopHeaderBtn, {
                            [styles.rootTopHeaderBtnActive]: templateType === 0,
                        })}
                    >
                        Upload File
                    </button>
                    <button
                        onClick={() => setTemplateType(1)}
                        className={cx(styles.rootTopHeaderBtn, {
                            [styles.rootTopHeaderBtnActive]: templateType === 1,
                        })}
                    >
                        Select Template
                    </button>
                </header>
                {templateType === 0 ? (
                    <UploadFile
                        classNames={styles.rootTopFile}
                        inputProps={{
                            onChange: handleFileChange,
                            name: 'file',
                            value: formData.file?.name ?? '',
                        }}
                        text1={'Click here to upload or select a file from your computer'}
                        text2={'.JPEG or .PNG files up to 5MB are allowed'}
                        text3={'Supported aspect ratio: 1:1 (Square)'}
                    />
                ) : (
                    <div style={{ background: theme.light }} className={styles.rootTopTemplates}>
                        <CreateRewardCurveLine
                            color={theme.superLite}
                            className={styles.rootTopTemplatesCurve}
                        />
                        <div className={styles.rootTopTemplatesThemes}>
                            {appreciationThemes.map((el) => (
                                <button
                                    onClick={selectTheme}
                                    style={{
                                        background: `${el}50`,
                                        ...(formData?.theme === el
                                            ? { outline: `4px solid ${el}` }
                                            : {}),
                                    }}
                                    key={el}
                                    id={el}
                                >
                                    {formData?.theme === el && (
                                        <CheckCircleIcon variant={'white'} />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
            <div className={styles.rootFirst}>
                <div className={styles.rootInputBox}>
                    <label htmlFor="reward-title">Reward Title</label>
                    <TextInput
                        id="reward-title"
                        placeholder={'Name the badge to reflect the achievement'}
                        value={formData.name || ''}
                        name={'name'}
                        onChange={handleInputChange}
                    />
                </div>
            </div>
            <div className={styles.rootInputBox}>
                <label htmlFor="reward-description">Reward Description</label>
                <Textarea
                    id="reward-description"
                    placeholder="Example: Enjoy 25% Discount on Product X"
                    value={formData.description || ''}
                    name={'description'}
                    onChange={handleInputChange}
                />
            </div>
            <div className={styles.rootThird}>
                <div className={styles.rootInputBox}>
                    <label htmlFor="reward-points">Reward Points</label>
                    <TextInput
                        id="reward-points"
                        placeholder={'500'}
                        icon={
                            <h3>
                                <Star />
                            </h3>
                        }
                        value={formData.points?.toString() || ''}
                        name={'points'}
                        onChange={handleInputChange}
                    />
                </div>
                <div className={styles.rootInputBox}>
                    <label htmlFor="reward-type">Reward Type</label>
                    <Select id="reward-type">
                        <Select.Option value="optionOne">Select Reward Type</Select.Option>
                        <Select.Option value="optionTwo">Developer Team</Select.Option>
                    </Select>
                </div>
            </div>
            <footer className={styles.rootFooter}>
                <Button variant="primary" onClick={handleCreateBadge}>
                    Create Reward
                </Button>
            </footer>
        </div>
    );
};

export default CreateRewardsPopup;
