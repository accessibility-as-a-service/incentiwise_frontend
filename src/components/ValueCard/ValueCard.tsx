import React, { useCallback, useMemo } from 'react';
import styles from './ValueCard.module.scss';
import Card from '@components/Card/Card';
import Badge from '@components/ui/Badge/Badge';
import { MoreVerticalIcon } from '@contentful/f36-icons';
import { Paragraph, Popover } from '@contentful/f36-components';
import { ValuePayload } from '@common/types/apiPayloadTypes';
import { badgeVariant } from '@common/constant';
import { BadgeChipTypes } from '@common/types';

interface ValueCardProps {
    value: ValuePayload;
    type?: string;
    editClick: (id: string) => void;
    deleteClick: (id: string) => void;
}

const ValueCard: React.FC<ValueCardProps> = ({ value, type, deleteClick, editClick }) => {
    const [popOver, setPopOver] = React.useState(false);

    const handlePopOverOpen = useCallback(() => {
        setPopOver((prevState) => !prevState);
    }, []);

    const badgeType = useMemo(() => {
        return badgeVariant.find((color) => color.value === value.color)?.name as BadgeChipTypes;
    }, [value.color]);

    return (
        <Card className={styles.root}>
            <header className={styles.rootHeader}>
                <Badge variant={badgeType}>{value.name}</Badge>
                <Popover isOpen={popOver} onClose={handlePopOverOpen}>
                    <Popover.Trigger>
                        <span onClick={handlePopOverOpen}>
                            <MoreVerticalIcon variant={'secondary'} />
                        </span>
                    </Popover.Trigger>
                    <Popover.Content className={styles.rootPopup}>
                        <Paragraph onClick={() => editClick(value.id)}>Edit Value</Paragraph>
                        <Paragraph onClick={() => deleteClick(value.id)}>Delete Value</Paragraph>
                    </Popover.Content>
                </Popover>
            </header>
            {value.description && <p>{value.description}</p>}
        </Card>
    );
};

export default ValueCard;
