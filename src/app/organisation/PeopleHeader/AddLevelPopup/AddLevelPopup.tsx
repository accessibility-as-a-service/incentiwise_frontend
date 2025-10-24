import React, { memo, useCallback, useState } from 'react';
import styles from './AddLevelPopup.module.scss';
import { CloseIcon } from '@contentful/f36-icons';
import { Button, Form, FormControl, TextInput } from '@contentful/f36-components';

interface AddLevelPopupProps {
    closePopup: () => void;
}

const AddLevelPopup = ({ closePopup }: AddLevelPopupProps) => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        employeeId: '',
        roles: '',
        teams: '',
    });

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

    return (
        <div className={styles.root}>
            <header className={styles.rootHeader}>
                <span>Add Member Details</span>
                <span onClick={closePopup}>
                    <CloseIcon variant={'secondary'} />
                </span>
            </header>
            <Form className={styles.rootBody} onSubmit={submitForm.bind(null)}>
                <FormControl>
                    <FormControl.Label>Name</FormControl.Label>
                    <TextInput
                        name={'name'}
                        value={formData.name}
                        onChange={handleFormDataChange}
                    />
                </FormControl>
                <FormControl>
                    <FormControl.Label>Email</FormControl.Label>
                    <TextInput
                        name={'email'}
                        value={formData.email}
                        onChange={handleFormDataChange}
                    />
                </FormControl>
                <FormControl>
                    <FormControl.Label>Phone</FormControl.Label>
                    <TextInput
                        name={'phone'}
                        value={formData.phone}
                        onChange={handleFormDataChange}
                    />
                </FormControl>
                <FormControl>
                    <FormControl.Label isRequired={false}>Employee ID (Optional)</FormControl.Label>
                    <TextInput
                        name={'employeeId'}
                        value={formData.employeeId}
                        onChange={handleFormDataChange}
                    />
                </FormControl>
                <div className={styles.rootBodyTwo}>
                    <FormControl>
                        <FormControl.Label>Role</FormControl.Label>
                        <TextInput
                            name={'roles'}
                            value={formData.roles}
                            onChange={handleFormDataChange}
                        />
                    </FormControl>
                    <FormControl>
                        <FormControl.Label>Teams</FormControl.Label>
                        <TextInput
                            name={'teams'}
                            value={formData.teams}
                            onChange={handleFormDataChange}
                        />
                    </FormControl>
                </div>
                <Button variant="primary" type="submit">
                    Send Invite
                </Button>
            </Form>
        </div>
    );
};

export default memo(AddLevelPopup);
