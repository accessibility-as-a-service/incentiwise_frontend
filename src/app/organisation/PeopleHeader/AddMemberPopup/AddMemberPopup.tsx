'use client';

import React, { memo, useCallback, useState } from 'react';
import { CloseIcon } from '@contentful/f36-icons';
import { Button, Form, FormControl, Spinner, TextInput } from '@contentful/f36-components';
import { EmployeePayload } from '@common/types/apiPayloadTypes';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import {
    Department,
    DepartmentResponse,
    Employee,
    Role,
    RoleResponse,
    Team,
    TeamResponse,
} from '@common/types/apiDataTypes';
import { EndPoints } from '@common/enum';
import styles from './AddMemberPopup.module.scss';
import { Multiselect } from '@contentful/f36-multiselect';
import { getErrorMessage, selectedOptions } from '@common/utils';
import { UUIDType } from '@common/types';
import Notification from '@components/Notification';
import Loader from '@components/Loader/Loader';
import organisationStore from '@store/organisationStore';
import { useDebounce } from '@hooks/useDebounce';

interface AddMemberPopupProps {
    closePopup: () => void;
    data?: Employee;
    isEditEmp?: boolean;
}

const AddMemberPopup = ({ closePopup, data, isEditEmp }: AddMemberPopupProps) => {
    const [roles, rolesLoading, roleErr, setRoles, reFetchRoles] = useApi<RoleResponse>({
        method: 'GET',
        url: EndPoints.PEOPLE_TITLE,
    });
    const [teams, teamsLoading, teamsErr, setTeams, reFetchTeams] = useApi<TeamResponse>({
        method: 'GET',
        url: EndPoints.PEOPLE_TEAMS,
    });
    const [departments, departmentsLoading, departmentsErr, setDepartments, reFetchDepartments] =
        useApi<DepartmentResponse>({
            method: 'GET',
            url: EndPoints.PEOPLE_DEPARTMENTS,
        });

    const setAddNew = organisationStore((state) => state.setAddNew);
    const [editFormData, setEditFormData] = useState<Partial<EmployeePayload>>({});
    const [formData, setFormData] = useState<Partial<EmployeePayload>>({
        ...data,
        job_titles: data?.job_titles_list.map((job) => job.id),
        teams_list: data?.teams_list.map((job) => job.id),
        departments_list: data?.departments_list.map((job) => job.id),
    });
    const [error, setError] = useState<
        Partial<Record<keyof EmployeePayload, string> & { phone_number: string }>
    >({});

    const [loading, setLoading] = useState(false);

    const submitForm = async () => {
        setLoading(true);
        const method = isEditEmp ? 'PATCH' : 'POST';

        const rawPayload = data ? { ...editFormData, id: data.id } : formData;
        // const payload = Object.fromEntries(
        //     Object.entries(rawPayload).filter(
        //         ([_, value]) => value !== null && value !== undefined,
        //     ),
        // );

        const [res, err] = await makeApiRequest({
            method: method,
            url: EndPoints.PEOPLE_EMPLOYEES,
            requestConfig: { data: rawPayload, params: { id: data?.id } },
        });

        if (res) {
            setFormData({});
            Notification.success(
                `${isEditEmp ? 'Employee edited successfully.' : 'Employee created successfully.'} `,
            );
            if (method === 'PATCH') {
                setAddNew(res as Employee);
            }
            closePopup();
        } else {
            Notification.error(`${isEditEmp ? 'Employee not edited.' : 'Employee not created.'} `);
            setError(getErrorMessage(err) as Partial<Record<keyof EmployeePayload, string>>);
        }
        setLoading(false);
    };

    const handleFormDataChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.currentTarget;
        if (name === 'phone_number') {
            setEditFormData((prv) => ({
                ...prv,
                profile: {
                    [name]: value,
                },
            }));
            setFormData((prev) => ({
                ...prev,
                profile: {
                    [name]: value,
                },
            }));
            setError((prev) => {
                if (typeof prev === 'object' && prev !== null && name in prev) {
                    const newError = { ...prev };
                    delete newError[name as keyof EmployeePayload];
                    return newError;
                }
                return prev;
            });

            return;
        }
        setEditFormData((prv) => ({
            ...prv,
            [name]: value,
        }));
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
        setError((prev) => {
            if (typeof prev === 'object' && prev !== null && name in prev) {
                const newError = { ...prev };
                delete newError[name as keyof EmployeePayload];
                return newError;
            }
            return prev;
        });
    }, []);

    const handleSelectItem = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { checked, value } = event.target;

        const name = event.target.id.split('-')[0];
        setEditFormData((prev) => {
            const oldOptions = (prev?.[name as keyof typeof prev] as UUIDType[]) || [];
            const updatedOptions = checked
                ? [...oldOptions, value]
                : oldOptions.filter((space) => space !== value);
            return {
                ...prev,
                [name]: updatedOptions,
            };
        });
        setFormData((prev) => {
            const oldOptions = (prev?.[name as keyof typeof prev] as UUIDType[]) || [];
            const updatedOptions = checked
                ? [...oldOptions, value]
                : oldOptions.filter((space) => space !== value);
            return {
                ...prev,
                [name]: updatedOptions,
            };
        });

        setError((prev) => {
            if (name in prev) {
                delete prev[name as keyof EmployeePayload];
            }
            return prev;
        });
    };

    const fetchData = useCallback(
        async (url: string, value: string, name: string) => {
            const [res] = await makeApiRequest({
                url: url,
                requestConfig: {
                    params: {
                        search: value,
                    },
                },
            });
            if (res) {
                if (name === 'job_title') {
                    setRoles(res as RoleResponse);
                } else if (name === 'teams') {
                    setTeams(res as TeamResponse);
                } else if (name === 'departments') {
                    setDepartments(res as DepartmentResponse);
                }
            }
        },
        [setDepartments, setRoles, setTeams],
    );
    const debounce = useDebounce(fetchData, 1000);

    const handleSearch = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const name = e.target.name;
            const value = e.target.value;

            if (name === 'job_title') {
                if (value) {
                    void debounce(EndPoints.PEOPLE_TITLE, value, name);
                } else {
                    reFetchRoles();
                }
            } else if (name === 'teams') {
                if (value) {
                    void debounce(EndPoints.PEOPLE_TEAMS, value, name);
                } else {
                    reFetchTeams();
                }
            } else if (name === 'departments') {
                if (value) {
                    void debounce(EndPoints.PEOPLE_DEPARTMENTS, value, name);
                } else {
                    reFetchDepartments();
                }
            }
        },
        [debounce, reFetchDepartments, reFetchRoles, reFetchTeams],
    );

    return (
        <div className={styles.root}>
            <header className={styles.rootHeader}>
                <span>{isEditEmp ? 'Edit Employee' : 'Create Employee'}</span>
                <span onClick={closePopup}>
                    <CloseIcon variant={'secondary'} />
                </span>
            </header>
            <Form className={styles.rootBody} onSubmit={submitForm.bind(null)}>
                <div className={styles.rootTwo}>
                    <FormControl>
                        <FormControl.Label>Fist Name</FormControl.Label>
                        <TextInput
                            isInvalid={Boolean(error.first_name)}
                            name={'first_name'}
                            value={formData.first_name ?? ''}
                            onChange={handleFormDataChange}
                            placeholder={'Enter your first name'}
                        />
                        {Boolean(error.first_name) && (
                            <FormControl.ValidationMessage>
                                {error.first_name}
                            </FormControl.ValidationMessage>
                        )}
                    </FormControl>
                    <FormControl>
                        <FormControl.Label>Last Name</FormControl.Label>
                        <TextInput
                            isInvalid={Boolean(error.last_name)}
                            name={'last_name'}
                            value={formData.last_name ?? ''}
                            onChange={handleFormDataChange}
                            placeholder={'Enter your last name'}
                        />
                        {Boolean(error.last_name) && (
                            <FormControl.ValidationMessage>
                                {error.last_name}
                            </FormControl.ValidationMessage>
                        )}
                    </FormControl>
                </div>
                <div className={styles.rootTwo}>
                    <FormControl>
                        <FormControl.Label isRequired={false}>
                            Employee ID (Optional)
                        </FormControl.Label>
                        <TextInput
                            isInvalid={Boolean(error.emp_id)}
                            name={'emp_id'}
                            value={formData.emp_id ?? ''}
                            onChange={handleFormDataChange}
                            placeholder={'Enter employee id here...'}
                        />
                        {Boolean(error.emp_id) && (
                            <FormControl.ValidationMessage>
                                {error.emp_id}
                            </FormControl.ValidationMessage>
                        )}
                    </FormControl>
                    <FormControl>
                        <FormControl.Label>Phone</FormControl.Label>
                        <TextInput
                            isInvalid={Boolean(error?.phone_number)}
                            name={'phone_number'}
                            value={formData.profile?.phone_number ?? ''}
                            onChange={handleFormDataChange}
                            placeholder={'+91 98765 43210'}
                        />
                        {Boolean(error?.phone_number) && (
                            <FormControl.ValidationMessage>
                                {error?.phone_number}
                            </FormControl.ValidationMessage>
                        )}
                    </FormControl>
                </div>
                <div className={styles.rootTwo}>
                    <FormControl>
                        <FormControl.Label>Email</FormControl.Label>
                        <TextInput
                            isInvalid={Boolean(error.email)}
                            name={'email'}
                            value={formData.email ?? ''}
                            onChange={handleFormDataChange}
                            placeholder={'modiji@chinesedirectory.biz'}
                        />
                        {Boolean(error.email) && (
                            <FormControl.ValidationMessage>
                                {error.email}
                            </FormControl.ValidationMessage>
                        )}
                    </FormControl>
                    <FormControl>
                        <FormControl.Label>Role</FormControl.Label>
                        <Multiselect
                            currentSelection={selectedOptions<Role>(
                                roles?.results ?? [],
                                formData.job_titles ?? [],
                            )}
                            searchProps={{
                                searchPlaceholder: 'search job title',
                                onSearchValueChange: handleSearch,
                                searchInputName: 'job_title',
                            }}
                            popoverProps={{ isFullWidth: true }}
                            isLoading={rolesLoading}
                        >
                            {roles?.results?.map((space) => (
                                <Multiselect.Option
                                    key={`key-${space.id}`}
                                    itemId={`job_titles-${space.name}`}
                                    value={space.id}
                                    label={space.name}
                                    onSelectItem={handleSelectItem}
                                    isChecked={formData?.job_titles?.includes(space.id)}
                                />
                            ))}
                        </Multiselect>
                        {Boolean(error.job_titles) && (
                            <FormControl.ValidationMessage>
                                {error.job_titles}
                            </FormControl.ValidationMessage>
                        )}
                    </FormControl>
                </div>
                <div className={styles.rootTwo}>
                    <FormControl>
                        <FormControl.Label>Teams</FormControl.Label>
                        <Multiselect
                            currentSelection={selectedOptions<Team>(
                                teams?.results ?? [],
                                formData.teams_list ?? [],
                            )}
                            searchProps={{
                                searchPlaceholder: 'search teams',
                                onSearchValueChange: handleSearch,
                                searchInputName: 'teams',
                            }}
                            popoverProps={{ isFullWidth: true }}
                            isLoading={teamsLoading}
                        >
                            {teams?.results?.map((team) => (
                                <Multiselect.Option
                                    key={`key-${team.id}`}
                                    itemId={`teams_list-${team.name}`}
                                    value={team.id}
                                    label={team.name}
                                    onSelectItem={handleSelectItem}
                                    isChecked={formData?.teams_list?.includes(team.id)}
                                />
                            ))}
                        </Multiselect>
                        {Boolean(error.teams_list) && (
                            <FormControl.ValidationMessage>
                                {error.teams_list}
                            </FormControl.ValidationMessage>
                        )}
                    </FormControl>

                    <FormControl>
                        <FormControl.Label>Departments</FormControl.Label>
                        <Multiselect
                            currentSelection={selectedOptions<Department>(
                                departments?.results ?? [],
                                formData?.departments_list ?? [],
                            )}
                            searchProps={{
                                searchPlaceholder: 'search departments',
                                onSearchValueChange: handleSearch,
                                searchInputName: 'departments',
                            }}
                            popoverProps={{ isFullWidth: true }}
                            isLoading={departmentsLoading}
                        >
                            {departments?.results?.map((space) => (
                                <Multiselect.Option
                                    key={`key-${space.id}`}
                                    itemId={`departments_list-${space.name}`}
                                    value={space.id}
                                    label={space.name}
                                    onSelectItem={handleSelectItem}
                                    isChecked={formData?.departments_list?.includes(space.id)}
                                />
                            ))}
                        </Multiselect>
                        {Boolean(error.departments_list) && (
                            <FormControl.ValidationMessage>
                                {error.departments_list}
                            </FormControl.ValidationMessage>
                        )}
                    </FormControl>
                </div>
                <Button
                    endIcon={loading ? <Spinner variant="white" /> : <> </>}
                    variant="primary"
                    type="submit"
                >
                    {isEditEmp ? 'Edit Employee' : 'Create Employee'}
                </Button>
            </Form>
            {rolesLoading && teamsLoading && departmentsLoading && (
                <div className={styles.rootLoading}>
                    <Loader />
                </div>
            )}
        </div>
    );
};

export default memo(AddMemberPopup);
