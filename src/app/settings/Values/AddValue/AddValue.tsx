import React, { memo, useMemo } from 'react';

import styles from './AddValue.module.scss';
import { Form, FormControl, IconButton, TextInput } from '@contentful/f36-components';
import { ValuePayload } from '@common/types/apiPayloadTypes';
import Badge from '@components/ui/Badge/Badge';
import Star from '@assets/ic-3d-star.svg';
import { MinusIcon, PlusIcon } from '@contentful/f36-icons';
import cx from 'classnames';
import { BadgeChipTypes } from '@common/types';
import { badgeVariant } from '@common/constant';

interface AddValueProps {
    handleFormDataChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    formData: Partial<ValuePayload>;
    error: Partial<ValuePayload>;
    onPointChange: (e: React.MouseEvent<HTMLButtonElement>) => void;
    handleSelectColor: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

const AddValue: React.FC<AddValueProps> = ({
    formData,
    error,
    handleFormDataChange,
    onPointChange,
    handleSelectColor,
}) => {
    const badgeType = useMemo(() => {
        return badgeVariant.find((color) => color.value === formData.color)?.name as BadgeChipTypes;
    }, [formData.color]);

    return (
        <div className={styles.root}>
            <Form className={styles.rootBody}>
                <FormControl>
                    <FormControl.Label>Preview</FormControl.Label>
                    <div className={styles.rootPreview}>
                        {formData?.name ? (
                            <Badge variant={(badgeType ?? 'primary') as BadgeChipTypes}>
                                {formData?.name}
                            </Badge>
                        ) : (
                            <span>Add title to see preview</span>
                        )}
                    </div>
                </FormControl>
                <FormControl>
                    <FormControl.Label>Value Title</FormControl.Label>
                    <TextInput
                        isInvalid={!!error?.name}
                        name={'name'}
                        value={formData?.name ?? ''}
                        onChange={handleFormDataChange}
                        placeholder={'Enter title here'}
                    />
                    {!!error?.name && (
                        <FormControl.ValidationMessage>{error?.name}</FormControl.ValidationMessage>
                    )}
                </FormControl>
                <FormControl>
                    <FormControl.Label>Value Description</FormControl.Label>
                    <TextInput
                        isInvalid={!!error?.description}
                        name={'description'}
                        value={formData?.description ?? ''}
                        onChange={handleFormDataChange}
                        placeholder={'Example: Acting with honesty and strong ethical values'}
                    />
                    {!!error?.description && (
                        <FormControl.ValidationMessage>
                            {error?.description}
                        </FormControl.ValidationMessage>
                    )}
                </FormControl>
                <FormControl>
                    <FormControl.Label>Value Points</FormControl.Label>
                    <TextInput.Group>
                        <TextInput
                            icon={
                                <h3>
                                    <Star />
                                </h3>
                            }
                            isInvalid={!!error?.points}
                            typeof={'number'}
                            min={0}
                            name={'points'}
                            value={formData?.points?.toString() ?? ''}
                            onChange={handleFormDataChange}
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
                            isDisabled={(formData?.points ?? 0) < 1}
                        />
                    </TextInput.Group>
                    {!!error?.points && (
                        <FormControl.ValidationMessage>
                            {error?.points}
                        </FormControl.ValidationMessage>
                    )}
                </FormControl>
                <FormControl>
                    <FormControl.Label>Value Tag Color</FormControl.Label>
                    <div className={styles.rootClrs}>
                        {badgeVariant.map((color) => (
                            <button
                                key={color.name}
                                style={{ background: color.value }}
                                className={cx(styles.rootColors, {
                                    [styles.rootColorsSelected]: formData.color === color.value,
                                })}
                                data-value={color.value}
                                onClick={handleSelectColor}
                                tabIndex={0}
                            />
                        ))}
                    </div>
                    <FormControl.HelpText>Please enter your first name</FormControl.HelpText>

                    {!!error?.color && (
                        <FormControl.ValidationMessage>
                            {error?.color}
                        </FormControl.ValidationMessage>
                    )}
                </FormControl>
            </Form>
        </div>
    );
};

export default memo(AddValue);
