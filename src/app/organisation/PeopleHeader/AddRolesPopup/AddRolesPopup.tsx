import React, { memo, useCallback, useState } from 'react';
import { CloseIcon } from '@contentful/f36-icons';
import { Button, Form, FormControl, TextInput } from '@contentful/f36-components';
import styles from './AddRolesPopup.module.scss';
import { useEffectOnce } from '@hooks/useEffectOnce';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import SearchBar from '@components/SearchBar/SearchBar';
import { JobTitlePayload } from '@common/types/apiPayloadTypes';
import { RoleResponse } from '@common/types/apiDataTypes';
import Notification from '@components/Notification';

interface AddRolesPopupProps {
    closePopup: () => void;
}

const AddRolesPopup = ({ closePopup }: AddRolesPopupProps) => {
    const [formData, setFormData] = useState({ name: '' });
    const [roles, setRoles] = useState<JobTitlePayload[]>([]);

    const submitForm = () => {
        setTimeout(() => {}, 1000);
    };

    const handleFormDataChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.currentTarget;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    }, []);

    useEffectOnce(() => {
        const fetchRoles = async () => {
            const [res, err] = await makeApiRequest<RoleResponse>({
                method: 'GET',
                url: EndPoints.PEOPLE_TITLE,
            });
            if (res) {
                setRoles(res?.results);
            } else {
                Notification.error(err?.message ?? 'Failed to fetch roles');
            }
        };
        fetchRoles();
    });

    return (
        <div className={styles.root}>
            <header className={styles.rootHeader}>
                <span>Add New Role</span>
                <span onClick={closePopup}>
                    <CloseIcon variant={'secondary'} />
                </span>
            </header>
            <Form className={styles.rootForm} onSubmit={submitForm.bind(null)}>
                <FormControl className={styles.rootFormItem}>
                    <FormControl.Label>Add New Role</FormControl.Label>
                    <TextInput
                        placeholder={'SDE'}
                        name={'name'}
                        value={formData.name}
                        onChange={handleFormDataChange}
                    />
                </FormControl>
                <Button variant="primary" type="submit">
                    Add New Role
                </Button>
            </Form>
            <div className={styles.rootBody}>
                <SearchBar />
                {roles?.map((el) => (
                    <div className={styles.rootBodyItem} key={el?.id}>
                        <span>{el?.name}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default memo(AddRolesPopup);
